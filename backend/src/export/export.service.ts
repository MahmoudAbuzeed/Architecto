import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService, ChatMessage } from '../ai/ai.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import {
  DOCKER_COMPOSE_PROMPT,
  TERRAFORM_PROMPT,
  KUBERNETES_PROMPT,
  GITHUB_ACTIONS_PROMPT,
} from './export-prompts';

export type ExportFormat =
  | 'docker-compose'
  | 'terraform'
  | 'kubernetes'
  | 'github-actions';

const VALID_FORMATS: ExportFormat[] = [
  'docker-compose',
  'terraform',
  'kubernetes',
  'github-actions',
];

const PROMPT_MAP: Record<ExportFormat, string> = {
  'docker-compose': DOCKER_COMPOSE_PROMPT,
  terraform: TERRAFORM_PROMPT,
  kubernetes: KUBERNETES_PROMPT,
  'github-actions': GITHUB_ACTIONS_PROMPT,
};

const FILENAME_MAP: Record<ExportFormat, string> = {
  'docker-compose': 'docker-compose.yml',
  terraform: 'main.tf',
  kubernetes: 'k8s-manifests.yaml',
  'github-actions': 'ci-cd.yml',
};

@Injectable()
export class ExportService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private planLimitService: PlanLimitService,
  ) {}

  async exportDesign(
    sessionId: string,
    userId: string,
    format: string,
  ) {
    await this.planLimitService.checkFeatureAccess(userId, 'iacExport');

    // Validate format
    if (!VALID_FORMATS.includes(format as ExportFormat)) {
      throw new BadRequestException(
        `Invalid export format. Must be one of: ${VALID_FORMATS.join(', ')}`,
      );
    }

    const validFormat = format as ExportFormat;

    // Fetch session and verify ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: { design: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!session.design) {
      throw new NotFoundException('Design not yet generated for this session');
    }

    const design = session.design;

    // Return cached IAC if we have one and the design hasn't changed since
    const cached = await this.prisma.designExport.findUnique({
      where: {
        designId_format: { designId: design.id, format: validFormat },
      },
    });
    if (
      cached &&
      cached.createdAt >= design.updatedAt
    ) {
      return {
        format: validFormat,
        code: cached.code,
        filename: FILENAME_MAP[validFormat],
      };
    }

    const designData = {
      summary: design.summary,
      components: design.components,
      diagrams: design.diagrams,
      databaseDesign: design.databaseDesign,
      apiContracts: design.apiContracts,
      scalingNotes: design.scalingNotes,
      tradeoffs: design.tradeoffs,
      techStack: design.techStack,
    };

    const systemPrompt = PROMPT_MAP[validFormat];
    const messages: ChatMessage[] = [
      {
        role: 'user',
        content:
          'Generate infrastructure code for this architecture:\n\n' +
          JSON.stringify(designData),
      },
    ];

    const { text: code } = await this.aiService.chatWithCustomPrompt(
      systemPrompt,
      messages,
    );

    await this.prisma.designExport.upsert({
      where: {
        designId_format: { designId: design.id, format: validFormat },
      },
      create: { designId: design.id, format: validFormat, code },
      update: { code },
    });

    return {
      format: validFormat,
      code,
      filename: FILENAME_MAP[validFormat],
    };
  }
}
