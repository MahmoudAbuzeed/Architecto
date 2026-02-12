import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService, ChatMessage, TokenUsage, StreamEvent } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SessionStatus } from '@prisma/client';
import {
  checkPromptInjection,
  PROMPT_GUARD_REFUSAL,
} from '../common/guards/prompt-guard';

export interface StreamResponseEvent {
  type: 'chunk' | 'done';
  content?: string;
  usage?: TokenUsage;
  creditsRemaining?: number;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
  ) {}

  async createSession(userId: string, dto: CreateSessionDto) {
    // Guard: check the initial message for prompt injection
    const guardResult = checkPromptInjection(dto.initialMessage);
    if (guardResult.blocked) {
      this.logger.warn(
        `Prompt injection blocked in session creation: ${guardResult.reason}`,
      );
      throw new BadRequestException(
        'Your message could not be processed. Please describe the system you want to design.',
      );
    }

    const session = await this.prisma.designSession.create({
      data: {
        title: dto.title,
        description: dto.description,
        userId,
      },
    });

    // Save the initial user message
    await this.prisma.message.create({
      data: {
        role: 'USER',
        content: dto.initialMessage,
        sessionId: session.id,
      },
    });

    return session;
  }

  async getUserSessions(userId: string) {
    return this.prisma.designSession.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true } },
        design: { select: { id: true } },
      },
    });
  }

  async getSession(sessionId: string, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        design: true,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return session;
  }

  async deleteSession(sessionId: string, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.designSession.delete({
      where: { id: sessionId },
    });

    return { message: 'Session deleted' };
  }

  async *streamResponse(
    sessionId: string,
    userId: string,
    userMessage?: string,
  ): AsyncGenerator<StreamResponseEvent> {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Check credits before proceeding
    await this.creditsService.checkBalance(userId);

    // --- PROMPT INJECTION GUARD ---
    if (userMessage) {
      const guardResult = checkPromptInjection(userMessage);
      if (guardResult.blocked) {
        this.logger.warn(
          `Prompt injection blocked in session ${sessionId}: ${guardResult.reason}`,
        );

        await this.prisma.message.create({
          data: { role: 'USER', content: userMessage, sessionId },
        });
        await this.prisma.message.create({
          data: { role: 'ASSISTANT', content: PROMPT_GUARD_REFUSAL, sessionId },
        });

        yield { type: 'chunk', content: PROMPT_GUARD_REFUSAL };
        yield { type: 'done' };
        return;
      }

      await this.prisma.message.create({
        data: { role: 'USER', content: userMessage, sessionId },
      });
    }

    // Get all messages for context
    const allMessages = await this.prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });

    const chatMessages: ChatMessage[] = allMessages
      .filter((m) => m.role !== 'SYSTEM')
      .map((m) => ({
        role: m.role.toLowerCase() as 'user' | 'assistant',
        content: m.content,
      }));

    // Decide which model to use:
    // Use Opus (streamDesign) when session is in GENERATING status
    // Use Sonnet (streamChat) for everything else (conversation, Q&A)
    const useDesignModel = session.status === SessionStatus.GENERATING;
    const stream = useDesignModel
      ? this.aiService.streamDesign(chatMessages)
      : this.aiService.streamChat(chatMessages);

    // Stream AI response
    let fullResponse = '';
    let tokenUsage: TokenUsage | undefined;

    for await (const event of stream) {
      if (event.type === 'chunk') {
        fullResponse += event.text;
        yield { type: 'chunk', content: event.text };
      } else if (event.type === 'usage') {
        tokenUsage = event.usage;
      }
    }

    // Save the assistant's response
    await this.prisma.message.create({
      data: {
        role: 'ASSISTANT',
        content: fullResponse,
        sessionId,
      },
    });

    // Deduct credits based on token usage
    let creditsRemaining = 0;
    if (tokenUsage) {
      creditsRemaining = await this.creditsService.deductCredits(
        userId,
        tokenUsage.creditsUsed,
        {
          sessionId,
          inputTokens: tokenUsage.inputTokens,
          outputTokens: tokenUsage.outputTokens,
          model: tokenUsage.model,
          creditMultiplier: tokenUsage.creditMultiplier,
        },
      );
    }

    // Check if the response contains a JSON architecture block
    if (this.containsDesignJson(fullResponse)) {
      await this.parseAndSaveDesign(sessionId, fullResponse);
    }

    // Send done event with usage info
    yield {
      type: 'done',
      usage: tokenUsage,
      creditsRemaining,
    };
  }

  private containsDesignJson(response: string): boolean {
    return (
      response.includes('"summary"') &&
      response.includes('"components"') &&
      response.includes('"diagrams"')
    );
  }

  private async parseAndSaveDesign(sessionId: string, response: string) {
    try {
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (!jsonMatch) return;

      const designData = JSON.parse(jsonMatch[1]);

      const designFields = {
        summary: designData.summary || '',
        components: designData.components || [],
        diagrams: designData.diagrams || {},
        databaseDesign: designData.databaseDesign || {},
        apiContracts: designData.apiContracts || [],
        scalingNotes: designData.scalingNotes || {},
        tradeoffs: designData.tradeoffs || [],
        techStack: designData.techStack || {},
      };

      const design = await this.prisma.design.upsert({
        where: { sessionId },
        create: { sessionId, ...designFields },
        update: designFields,
      });

      const lastVersion = await this.prisma.designVersion.findFirst({
        where: { designId: design.id },
        orderBy: { version: 'desc' },
      });
      const nextVersion = (lastVersion?.version ?? 0) + 1;

      await this.prisma.designVersion.create({
        data: {
          designId: design.id,
          version: nextVersion,
          label: nextVersion === 1 ? 'Initial design' : `Revision ${nextVersion}`,
          designJson: designFields as object,
          changeNote:
            nextVersion === 1
              ? 'Initial architecture generated'
              : 'Architecture updated based on conversation',
        },
      });

      await this.prisma.designSession.update({
        where: { id: sessionId },
        data: { status: SessionStatus.COMPLETED },
      });

      this.logger.log(`Design v${nextVersion} saved for session ${sessionId}`);
    } catch (error) {
      this.logger.warn(
        `Failed to parse design JSON for session ${sessionId}`,
        error,
      );
    }
  }
}
