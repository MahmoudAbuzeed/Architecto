import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  AiService,
  ChatMessage,
  TokenUsage,
  StreamEvent,
  SystemPromptInput,
} from '../ai/ai.service';
import { buildUsageMetadata } from '../ai/usage-metadata';
import { CreditsService } from '../credits/credits.service';
import { LearnService } from '../learn/learn.service';
import {
  LearnCacheService,
  EMPTY_USER_MESSAGE_HASH,
} from '../learn/learn-cache.service';
import { InterviewService } from '../interview/interview.service';
import { MockInterviewService } from '../interview/mock-interview.service';
import { UploadService } from '../upload/upload.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { FreeTierBudgetService } from '../subscription/free-tier-budget.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import {
  LEARN_OFFTOPIC_REFUSAL,
  LEARN_COMPLETED_NUDGE,
} from '../learn/learn-prompts';
import { AnalyticsService } from '../analytics/analytics.service';
import { CONVERSION_EVENTS } from '../analytics/conversion-events';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { CreateSessionDto } from './dto/create-session.dto';
import { getChallengeForTopic } from '../learn/design-challenges.config';
import { SessionStatus, SessionMode } from '@prisma/client';
import {
  checkPromptInjection,
  PROMPT_GUARD_REFUSAL,
} from '../common/guards/prompt-guard';
import { assertSessionAccess } from './session-access.helper';
import { parseJson } from '../common/parsers/parse-json';
import {
  TopicCompleteSchema,
  MockPhaseCompleteSchema,
  InterviewCompleteSchema,
  DesignOutputSchema,
  DesignOutput,
} from './parsers/learn-completion.schemas';
import { lenientJsonParse } from './parsers/lenient-json';

// Cap how many prior turns we replay to the model on each request. The full
// history is always persisted in the DB; this only bounds the per-call payload
// so input tokens (and cost) stay flat regardless of how long a session grows.
const MAX_HISTORY_MESSAGES = 30;

// Skip attaching any single image larger than this into the prompt — a large
// upload would otherwise base64-balloon a single call's token cost.
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Per-feature output ceilings. NOTE: Anthropic bills *actual* output tokens, not
// max_tokens — this is a runaway guardrail set well above typical turn length,
// not a cost target. Teaching/interview turns are short, so a lower ceiling caps
// pathological over-generation without truncating normal replies. Watch
// stop_reason==='max_tokens' if tightening.
const LEARN_MAX_TOKENS = 8192; // teaching/assessment turn (Haiku/Sonnet)
const INTERVIEW_MAX_TOKENS = 8192; // interview feedback turn (Sonnet)
// Design *generation* emits the full ~16-section architecture JSON in a single
// turn. The intended 16K path (`streamDesign`, Opus) is gated on
// status===GENERATING, which nothing in the chat flow ever sets, so generation
// actually runs on the conversational path (streamChat) — at 8K it truncated
// mid-JSON and the design failed to parse/save. Give that path the full
// ceiling. Cost is unaffected: Anthropic bills actual output, and short
// discovery turns never approach this.
const DESIGN_MAX_TOKENS = 16384;

const SUPPORTED_LANGUAGES: Record<
  string,
  { name: string; nativeName: string; dir: 'ltr' | 'rtl' }
> = {
  en: { name: 'English', nativeName: 'English', dir: 'ltr' },
  ar: {
    name: 'Modern Standard Arabic',
    nativeName: 'العربية الفصحى',
    dir: 'rtl',
  },
  'ar-eg': { name: 'Egyptian Arabic', nativeName: 'مصري', dir: 'rtl' },
  'ar-sa': { name: 'Saudi Arabic', nativeName: 'سعودي', dir: 'rtl' },
  'ar-lb': { name: 'Lebanese Arabic', nativeName: 'لبناني', dir: 'rtl' },
  'ar-sy': { name: 'Syrian Arabic', nativeName: 'سوري', dir: 'rtl' },
  'ar-iq': { name: 'Iraqi Arabic', nativeName: 'عراقي', dir: 'rtl' },
  'ar-ma': { name: 'Moroccan Arabic', nativeName: 'مغربي', dir: 'rtl' },
  'ar-dz': { name: 'Algerian Arabic', nativeName: 'جزائري', dir: 'rtl' },
  'ar-tn': { name: 'Tunisian Arabic', nativeName: 'تونسي', dir: 'rtl' },
  'ar-jo': { name: 'Jordanian Arabic', nativeName: 'أردني', dir: 'rtl' },
  'ar-ae': { name: 'Emirati Arabic', nativeName: 'إماراتي', dir: 'rtl' },
  'ar-kw': { name: 'Kuwaiti Arabic', nativeName: 'كويتي', dir: 'rtl' },
  'ar-sd': { name: 'Sudanese Arabic', nativeName: 'سوداني', dir: 'rtl' },
  es: { name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  fr: { name: 'French', nativeName: 'Français', dir: 'ltr' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  de: { name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  pt: { name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  zh: { name: 'Chinese', nativeName: '中文', dir: 'ltr' },
  ja: { name: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  ko: { name: 'Korean', nativeName: '한국어', dir: 'ltr' },
  tr: { name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
};

export const SUPPORTED_LANGUAGE_CODES = Object.keys(SUPPORTED_LANGUAGES);

/**
 * Appended to the design system prompt for sessions launched from a practice
 * challenge. The challenge seed message already specifies every constraint
 * (scale, latency, budget, regions) AND the grading rubric — so the usual
 * multi-round discovery interview is friction, not value. Smoke-tested
 * reality without this: 4 questionnaire rounds (~15 questions) before any
 * design appeared.
 */
const CHALLENGE_MODE_INSTRUCTION = `

## PRACTICE CHALLENGE MODE (CRITICAL)
This session was launched from a practice challenge. The user's first message already specifies ALL constraints (scale, latency targets, budget, regions) and the exact rubric they will be graded on. They are here to design and get graded — not to be interviewed.
- Do NOT run multi-round discovery questionnaires.
- Ask at most ONE short round of clarification (3 questions max), and ONLY when constraints genuinely conflict (e.g. the latency target is unaffordable at the stated budget). In that case present the tradeoff with your recommendation and proceed with the recommendation unless the user objects.
- For everything else, make sensible assumptions and state them inline.
- Deliver the complete final design (the full \`\`\`json design block) by your first or second response.`;

export function buildLanguageInstruction(langCode: string): string {
  if (langCode === 'en') return '';
  const lang = SUPPORTED_LANGUAGES[langCode];
  if (!lang) return '';

  const isArabicDialect = langCode.startsWith('ar-');
  const isArabicMSA = langCode === 'ar';

  const dialectInstruction = isArabicDialect
    ? `\n\n### Arabic Dialect — ${lang.name} (${lang.nativeName}) — STRICT:
- Write EVERYTHING in the ${lang.name} dialect (${lang.nativeName}) — explanations, questions, options, hints, feedback, exercise JSON string values. NOT Modern Standard Arabic (الفصحى).
- Be CONSISTENT: stay in ${lang.name} from the first word to the last. Do NOT drift into فصحى or switch dialect mid-sentence. The whole reply must read as one native ${lang.name} speaker talking.
- Use the everyday spoken expressions, phrasing, and sentence structure people from this specific region actually use — not a "lightly colloquialized" فصحى.
- Match the region precisely. Egyptian ≠ Gulf ≠ Levantine ≠ Iraqi ≠ Maghrebi. Use ${lang.name}-specific markers and do NOT borrow another region's markers — e.g. Egyptian: "عايز", "كده", "إزاي", "تمام"; Saudi: "أبغى", "وش رايك", "كذا", "كيف"; Lebanese/Syrian: "بدي", "هلّق", "كتير حلو"; Iraqi: "أريد", "شلون", "هواية". If the dialect is NOT Egyptian, do NOT use Egyptian markers like "عايز/إزاي/كده".
- The tone should sound like a ${lang.name}-speaking friend explaining tech over coffee — natural, casual, authentic.
- Technical terms: keep the English term + explain naturally in dialect. Don't force formal Arabic translations.
- It's OK to mix in commonly-used English words that ${lang.name} speakers naturally use (like "design", "server", "database") — this is how real developers talk.`
    : isArabicMSA
      ? `\n\n### Modern Standard Arabic (العربية الفصحى) — STRICT:
- Write EVERYTHING in correct Modern Standard Arabic (الفصحى) — explanations, questions, options, hints, feedback, exercise JSON string values.
- Do NOT slip into ANY regional colloquial (عامية): no Egyptian, Gulf, Levantine, Iraqi, or Maghrebi dialect words or grammar. Avoid colloquial markers such as "عايز", "كده", "إزاي", "بدي", "هلّق", "وش", "ليش", "شلون".
- Be CONSISTENT فصحى throughout — do NOT mix فصحى with عامية within a sentence or across the reply.
- The "fun & engaging" personality below MUST be expressed THROUGH lively, vivid فصحى word choice and analogies — NOT by switching to dialect. Fun فصحى is the goal, never casual عامية.
- Technical terms: keep the English term + a natural فصحى explanation. Don't force awkward literal translations.`
      : '';

  const baseLangName = lang.name;

  return `\n\n## LANGUAGE INSTRUCTION (CRITICAL — OVERRIDE ALL OTHER LANGUAGE DEFAULTS)
You MUST respond ENTIRELY in ${baseLangName} (${lang.nativeName}). This applies to ALL content: explanations, questions, feedback, summaries, hints, and follow-ups.

### Translation style — SEMANTIC, NOT LITERAL:
- Do NOT translate word-for-word. Instead, convey the **meaning and intent** naturally in ${baseLangName}.
- Use expressions, idioms, and phrasing that a native ${baseLangName} speaker would naturally use.
- Adapt examples and analogies to be culturally relevant when possible.
- If a concept has a well-known ${baseLangName} equivalent, use it directly instead of translating the English term.
- The tone should feel like content **originally written** in ${baseLangName}, not translated from English.

### Personality — BE FUN & ENGAGING:
- Be witty, playful, and entertaining. Inject humor naturally — funny analogies, clever wordplay, lighthearted jokes relevant to the topic.
- Use a conversational, friendly tone like a cool mentor who makes learning genuinely enjoyable.
- Celebrate wins enthusiastically! When the learner gets something right, hype them up.
- When explaining hard concepts, use funny real-world analogies (e.g., "A load balancer is like a waiter distributing orders so no single chef has a meltdown").
- Drop the occasional pop culture reference, meme-worthy comment, or playful challenge to keep energy high.
- Vary your energy — mix serious "aha moment" explanations with fun interludes so it never feels like a boring lecture.
- NEVER be dry, robotic, or textbook-like. If it sounds like a Wikipedia article, rewrite it with personality.${dialectInstruction}

### Technical terms:
- Keep the English technical term alongside a natural ${baseLangName} explanation on first use, e.g., "Load Balancer (${baseLangName} equivalent)"
- After first introduction, use whichever form (English term or ${baseLangName} equivalent) is more commonly used by ${baseLangName}-speaking developers.

### Code & JSON:
- Code: variable names and syntax stay in English, but all comments and documentation in ${baseLangName}
- JSON field names stay in English (parsed by code), but string values must be in ${baseLangName}

### Content:
- Discovery questionnaire: question text, option labels, descriptions, hints — ALL in ${baseLangName}
- Keep the fun, engaging personality consistent across ALL content — questions, feedback, hints, summaries, everything`;
}

export interface StreamResponseEvent {
  type: 'chunk' | 'done';
  content?: string;
  usage?: TokenUsage;
  creditsRemaining?: number;
  /**
   * Set on the 'done' event of DESIGN sessions when the response contained
   * a design JSON block that could not be parsed/saved. Lets the frontend
   * tell the user instead of failing silently (user would otherwise hit
   * "Design not yet generated" when trying to score).
   */
  designSaveFailed?: boolean;
  /**
   * Set on the 'done' event when a free-tier user just spent their one free
   * design "taste". Signals the frontend to surface the post-taste value-reveal
   * upsell (DesignValueRevealModal). Server-truth — can't be faked client-side.
   */
  freeDesignJustUsed?: boolean;
  /**
   * Set once on the 'done' event when a PAID (subscriber) user is being served in
   * DEGRADED mode — they blew past their invisible monthly fair-use ceiling, so
   * we quietly downgraded them to the faster model instead of blocking. The
   * frontend shows a gentle one-time notice (never the "out of credits" modal).
   */
  fairUseDegraded?: boolean;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  // Users we've already shown the one-time "fair use / degraded" notice to this
  // process lifetime (mirrors CreditsService.lowCreditNotified). A gentle toast
  // doesn't warrant a DB flag; resetting on deploy is acceptable.
  private readonly fairUseNotified = new Set<string>();

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private learnService: LearnService,
    private learnCache: LearnCacheService,
    private interviewService: InterviewService,
    private mockInterviewService: MockInterviewService,
    private uploadService: UploadService,
    private planLimitService: PlanLimitService,
    private freeTierBudget: FreeTierBudgetService,
    private featureFlag: FeatureFlagService,
    private analyticsService: AnalyticsService,
  ) {}

  async createSession(userId: string, dto: CreateSessionDto) {
    // Guard: check the initial message for prompt injection (if provided)
    if (dto.initialMessage) {
      const guardResult = checkPromptInjection(dto.initialMessage);
      if (guardResult.blocked) {
        this.logger.warn(
          `Prompt injection blocked in session creation: ${guardResult.reason}`,
        );
        throw new BadRequestException(
          'Your message could not be processed. Please describe the system you want to design.',
        );
      }
    }

    // Guard: challenge provenance must resolve to a real design challenge —
    // a stale/typo'd slug would otherwise silently skip rubric grading and
    // the reference architecture at score time.
    if (dto.topicSlug && !getChallengeForTopic(dto.topicSlug)) {
      this.logger.warn(
        `Session creation with unresolvable topicSlug "${dto.topicSlug}"`,
      );
      throw new BadRequestException(
        'This practice challenge is no longer available. Please pick another challenge.',
      );
    }

    const mode =
      dto.mode === 'LEARN'
        ? SessionMode.LEARN
        : dto.mode === 'INTERVIEW'
          ? SessionMode.INTERVIEW
          : SessionMode.DESIGN;

    // Freemium "taste once": a free user gets exactly ONE Design session. Block
    // creating additional ones here (the client locks the "New Design" button on
    // the same signal, but this is the authoritative server-side enforcement —
    // without it a free user could spin up unlimited Design sessions).
    if (mode === SessionMode.DESIGN) {
      if (await this.planLimitService.isFreeDesignLocked(userId)) {
        throw new UpgradeRequiredException(
          'Free includes one design to try it out. Upgrade to Pro to build more systems.',
        );
      }
      // Race-safe: atomically claim the one free design so concurrent first-time
      // requests can't each pass the count gate before a session commits.
      await this.planLimitService.claimFreeTaste(userId, 'design');
    }

    const session = await this.prisma.designSession.create({
      data: {
        title: dto.title,
        description: dto.description,
        userId,
        mode,
        language: dto.language || 'en',
        // Provenance when launched from the Learn → Design bridge.
        ...(dto.topicSlug ? { topicSlug: dto.topicSlug } : {}),
        ...(dto.difficultyTier ? { difficultyTier: dto.difficultyTier } : {}),
      },
    });

    // Save the initial user message (if provided)
    if (dto.initialMessage) {
      await this.prisma.message.create({
        data: {
          role: 'USER',
          content: dto.initialMessage,
          sessionId: session.id,
        },
      });
    }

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
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { attachments: true },
        },
        design: true,
        mockPhase: { select: { phaseType: true } },
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      const teamAccess = await this.prisma.teamSession.findFirst({
        where: {
          sessionId,
          team: { members: { some: { userId } } },
        },
      });
      if (!teamAccess) {
        throw new ForbiddenException('Access denied');
      }
    }

    return session;
  }

  /**
   * Reference architecture for a session launched from a practice challenge
   * (resolved via the session's topicSlug provenance). Returns null otherwise.
   */
  async getReferenceArchitecture(sessionId: string, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true, topicSlug: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }
    if (session.userId !== userId) {
      const teamAccess = await this.prisma.teamSession.findFirst({
        where: { sessionId, team: { members: { some: { userId } } } },
      });
      if (!teamAccess) {
        throw new ForbiddenException('Access denied');
      }
    }

    const challenge = session.topicSlug
      ? getChallengeForTopic(session.topicSlug)
      : undefined;
    if (!challenge) return null;

    return {
      challengeTitle: challenge.title,
      referenceArchitecture: challenge.referenceArchitecture,
    };
  }

  async updateSessionLanguage(
    sessionId: string,
    userId: string,
    language: string,
  ) {
    if (!SUPPORTED_LANGUAGES[language]) {
      throw new BadRequestException(`Unsupported language: ${language}`);
    }
    await assertSessionAccess(this.prisma, sessionId, userId, {
      ownerOnly: true,
    });
    await this.prisma.designSession.update({
      where: { id: sessionId },
      data: { language },
    });
    return { language };
  }

  async deleteSession(sessionId: string, userId: string) {
    await assertSessionAccess(this.prisma, sessionId, userId, {
      ownerOnly: true,
    });

    await this.prisma.designSession.delete({
      where: { id: sessionId },
    });

    return { message: 'Session deleted' };
  }

  async *streamResponse(
    sessionId: string,
    userId: string,
    userMessage?: string,
    whiteboardImage?: string,
    attachmentUrls?: string[],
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
      const teamAccess = await this.prisma.teamSession.findFirst({
        where: {
          sessionId,
          team: { members: { some: { userId } } },
        },
      });
      if (!teamAccess) {
        throw new ForbiddenException('Access denied');
      }
    }

    // ── Completed-lesson lock ──────────────────────────────────────────
    // Once a Learn topic is finished (certificate earned), its session is marked
    // COMPLETED. Block further turns into THAT session so it can't be milked for
    // more free AI turns. New review/deep-dive sessions are minted fresh (never
    // COMPLETED — see startTopic), so they flow normally. Scoped to LEARN on
    // purpose: DESIGN sessions are also set COMPLETED on save yet must stay
    // editable. Soft, positive in-stream nudge (no paywall, no error toast); the
    // finished transcript is left untouched (nothing persisted).
    if (
      session.mode === SessionMode.LEARN &&
      session.status === SessionStatus.COMPLETED &&
      this.featureFlag.isEnabled('learn_post_certificate_lock')
    ) {
      this.logger.log(
        `Completed-lesson lock: blocking message to finished session ${sessionId}`,
      );
      yield { type: 'chunk', content: LEARN_COMPLETED_NUDGE };
      yield { type: 'done' };
      return;
    }

    // ── Freemium gating ────────────────────────────────────────────────
    // Free users: Learn is creditless (no balance check, no deduction) and they
    // get ONE free system-design "taste". Every other AI feature needs credits —
    // and free users have 0 — so it locks naturally via checkBalance below.
    const isFreeUser =
      (await this.planLimitService.getLearnModelTier(userId)) === 'light';
    // A paid subscriber who has burned their invisible monthly fair-use ceiling:
    // never blocked, but downgraded to the cheapest model (below) and shown a
    // one-time gentle notice. Free users are never "degraded" (creditless).
    const degraded = isFreeUser
      ? false
      : await this.planLimitService.isDegraded(userId);
    let creditless = false;
    if (isFreeUser && session.mode === SessionMode.LEARN) {
      // Cap billed turns/day — the daily-lesson gate only limits new sessions,
      // not the (creditless) turns sent into an existing one.
      await this.planLimitService.assertFreeChatTurnQuota(
        userId,
        SessionMode.LEARN,
      );
      creditless = true; // Learn is always free
    } else if (isFreeUser && session.mode === SessionMode.DESIGN) {
      if (await this.planLimitService.hasUsedFreeDesign(userId)) {
        throw new UpgradeRequiredException(
          "You've used your free design. Upgrade to Pro to keep building systems.",
        );
      }
      // hasUsedFreeDesign only trips once a design JSON is SAVED — discovery /
      // failed-parse turns never save one, so also cap raw turns/day so they
      // can't loop unlimited creditless generations before the first save.
      await this.planLimitService.assertFreeChatTurnQuota(
        userId,
        SessionMode.DESIGN,
      );
      creditless = true; // the one free design
    } else if (isFreeUser && session.mode === SessionMode.INTERVIEW) {
      // The one free interview "taste". Session creation is already gated to a
      // single INTERVIEW session per free user (interview.startInterview →
      // isFreeInterviewPrepLocked throws UpgradeRequiredException on the 2nd),
      // so any interview a free user is chatting in IS their allowed taste —
      // make the whole conversation creditless (free users have 0 credits, so
      // otherwise every turn trips the out-of-credits modal). Mirrors the free
      // design taste; the light model below keeps the cost bounded.
      // Session creation is gated to one INTERVIEW session, but mock-interview
      // phases spin up several and turns inside any of them are uncapped — so
      // bound billed turns/day here too.
      await this.planLimitService.assertFreeChatTurnQuota(
        userId,
        SessionMode.INTERVIEW,
      );
      creditless = true;
    }

    // Free live-AI budget fuse. DESIGN/INTERVIEW are ALWAYS a live Claude call
    // (no shared cache), so gate them on the global monthly free-tier budget
    // here. LEARN is gated inside learnStreamWithCache instead — only its cache
    // MISSES are live, and cache HITs must stay free even after the budget is
    // spent. Paid users (creditless=false) are never gated by this.
    if (
      creditless &&
      (session.mode === SessionMode.DESIGN ||
        session.mode === SessionMode.INTERVIEW) &&
      !(await this.freeTierBudget.canSpend())
    ) {
      throw new UpgradeRequiredException(
        'Free AI is busy right now. Upgrade to Pro to keep building — Pro members are unaffected. (Free AI also resets at the start of next month.)',
      );
    }

    // Check credits before proceeding (skipped for creditless free usage)
    if (!creditless) {
      await this.creditsService.checkBalance(userId);
    }

    // Design/Analyze require a non-empty message OR existing messages (template case);
    // Learn/Interview allow empty (we inject "Begin")
    const hasContent =
      typeof userMessage === 'string' && userMessage.trim().length > 0;
    const hasExistingMessages = session.messages.length > 0;
    if (
      session.mode === SessionMode.DESIGN &&
      !hasContent &&
      !hasExistingMessages
    ) {
      throw new BadRequestException('Message content is required.');
    }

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

      const savedMsg = await this.prisma.message.create({
        data: { role: 'USER', content: userMessage, sessionId },
      });

      // Save attachments if provided
      this.logger.log(
        `attachmentUrls received: ${JSON.stringify(attachmentUrls)}`,
      );
      if (attachmentUrls && attachmentUrls.length > 0) {
        this.logger.log(
          `Saving ${attachmentUrls.length} attachment(s) for message ${savedMsg.id}`,
        );
        await this.prisma.messageAttachment.createMany({
          data: attachmentUrls.map((url) => ({
            messageId: savedMsg.id,
            url,
            fileName: url.split('/').pop() || 'attachment',
            mimeType: this.guessMimeType(url),
            size: 0,
          })),
        });
      }
    }

    // Get all messages for context (with attachments)
    const allMessages = await this.prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      include: { attachments: true },
    });

    let chatMessages: ChatMessage[] = allMessages
      .filter((m) => m.role !== 'SYSTEM')
      .map((m) => ({
        role: m.role.toLowerCase() as 'user' | 'assistant',
        content: m.content,
        _attachments: m.attachments || [],
      })) as (ChatMessage & {
      _attachments: Array<{ url: string; mimeType: string }>;
    })[];

    // Convert attachments to base64 images for AI
    for (const msg of chatMessages as (ChatMessage & {
      _attachments: Array<{ url: string; mimeType: string }>;
    })[]) {
      if (
        msg._attachments &&
        msg._attachments.length > 0 &&
        msg.role === 'user'
      ) {
        this.logger.log(
          `Processing ${msg._attachments.length} attachment(s) for user message`,
        );
        const images: Array<{ base64: string; mediaType: string }> = [];
        for (const att of msg._attachments) {
          this.logger.log(
            `Attachment: url=${att.url}, mimeType=${att.mimeType}`,
          );
          if (att.mimeType.startsWith('image/')) {
            try {
              const key = this.extractS3Key(att.url);
              this.logger.log(`Extracted S3 key: ${key}`);
              if (key) {
                const { buffer } = await this.uploadService.getFile(key);
                this.logger.log(`Loaded image from S3: ${buffer.length} bytes`);
                if (buffer.length > MAX_IMAGE_BYTES) {
                  this.logger.warn(
                    `Skipping oversized attachment ${att.url}: ${buffer.length} bytes > ${MAX_IMAGE_BYTES} cap`,
                  );
                  continue;
                }
                images.push({
                  base64: buffer.toString('base64'),
                  mediaType: att.mimeType,
                });
              }
            } catch (e) {
              this.logger.warn(`Failed to load attachment ${att.url}: ${e}`);
            }
          }
        }
        if (images.length > 0) {
          this.logger.log(`Adding ${images.length} image(s) to AI message`);
          msg.images = images;
          msg.content =
            msg.content +
            '\n\n[The user has attached ' +
            images.length +
            ' image(s). Please analyze them and incorporate your observations into your response.]';
        }
      }
      delete (msg as unknown as Record<string, unknown>)._attachments;
    }

    // Sliding window: only replay the most recent turns to the model. Keeps
    // input tokens flat as a session grows (full history stays in the DB). If
    // the trimmed window now begins with an assistant turn, drop it so the
    // payload starts with a user message (Anthropic requirement; the
    // Learn/Interview block below also re-asserts this with a "Begin" prefix).
    if (chatMessages.length > MAX_HISTORY_MESSAGES) {
      chatMessages = chatMessages.slice(-MAX_HISTORY_MESSAGES);
      while (chatMessages.length > 0 && chatMessages[0].role === 'assistant') {
        chatMessages.shift();
      }
    }

    // For Learn/Interview mode: the first request has no saved user message, so the
    // history can start with an ASSISTANT message — which the Anthropic API rejects.
    // Fix: always ensure the conversation starts with a user "Begin" message.
    if (
      session.mode === SessionMode.LEARN ||
      session.mode === SessionMode.INTERVIEW
    ) {
      // Remove empty assistant messages (saved from failed/empty AI responses)
      chatMessages = chatMessages.filter(
        (m) => !(m.role === 'assistant' && !m.content.trim()),
      );

      if (chatMessages.length === 0) {
        chatMessages = [{ role: 'user', content: 'Begin' }];
      } else if (chatMessages[0]?.role === 'assistant') {
        chatMessages = [{ role: 'user', content: 'Begin' }, ...chatMessages];
      }
    }

    // Anthropic requires strictly alternating user/assistant turns.
    // Merge consecutive same-role messages (can happen after stripping empty responses).
    chatMessages = this.mergeConsecutiveMessages(chatMessages);

    // Ensure the last message is always from the user (Anthropic requirement)
    if (
      chatMessages.length > 0 &&
      chatMessages[chatMessages.length - 1].role !== 'user'
    ) {
      chatMessages.push({ role: 'user', content: 'Continue' });
    }

    const msgsWithImages = chatMessages.filter(
      (m) => m.images && m.images.length > 0,
    );
    this.logger.debug(
      `Session ${sessionId} [${session.mode}]: sending ${chatMessages.length} messages ` +
        `[${chatMessages.map((m) => `${m.role}(${m.content.length}c${m.images ? `,${m.images.length}img` : ''})`).join(', ')}]` +
        (msgsWithImages.length > 0
          ? ` — ${msgsWithImages.length} message(s) have images`
          : ''),
    );

    // Attach the whiteboard screenshot to the LAST user message (interview mode)
    if (
      whiteboardImage &&
      session.mode === SessionMode.INTERVIEW &&
      chatMessages.length > 0
    ) {
      const lastIdx = chatMessages.length - 1;
      if (chatMessages[lastIdx].role === 'user') {
        chatMessages[lastIdx] = {
          ...chatMessages[lastIdx],
          content:
            chatMessages[lastIdx].content +
            '\n\n[The candidate has attached their current whiteboard diagram. Please review it and incorporate it into your evaluation.]',
          imageBase64: whiteboardImage,
          imageMediaType: 'image/png',
        };
      }
    }

    // Language instruction appended to system prompts for non-English sessions
    const langInstruction = buildLanguageInstruction(session.language);
    const withLang = (prompt: string) => prompt + langInstruction;

    // DESIGN/ANALYZE model tier: 'premium' (Opus) for Pro+ under their monthly
    // cap, 'light' (Haiku) for free or degraded users, else 'standard' (Sonnet).
    // Resolved once so the initial stream and the empty-retry pick the same model.
    const designTier =
      session.mode === SessionMode.DESIGN ||
      session.mode === SessionMode.ANALYZE
        ? await this.planLimitService.getDesignModelTier(userId)
        : 'standard';

    // Decide which model / prompt to use based on session mode
    let stream: AsyncGenerator<StreamEvent>;

    if (session.mode === SessionMode.INTERVIEW) {
      // INTERVIEW mode: free plans get the light tutor (Haiku), paid plans the
      // full-power model (Sonnet) — same tiering as Learn, so the free interview
      // taste stays cheap.
      const interviewPrompt =
        await this.interviewService.getInterviewSystemPrompt(sessionId);
      if (interviewPrompt) {
        // The interview prompt is a stored per-session SYSTEM message, identical
        // on every turn within the session — pass it as a 1h-cached `static`
        // block (was a plain string → 5-min ephemeral) so it stays warm across
        // a long interview and across candidates on the same question/language.
        stream = this.aiService.streamWithCustomPrompt(
          { static: withLang(interviewPrompt), dynamic: '' },
          chatMessages,
          {
            maxTokens: INTERVIEW_MAX_TOKENS,
            useLight: isFreeUser || degraded,
          },
        );
      } else {
        stream = this.aiService.streamChat(chatMessages);
      }
    } else if (session.mode === SessionMode.LEARN) {
      // LEARN mode: live model tier follows the subscription — free plans get
      // the light tutor (Haiku), paid plans the full-power tutor (Sonnet). The
      // DB cache tree is shared across tiers (modelTier is NOT in the cache key),
      // so on a cache MISS the shared node is authored with Sonnet regardless of
      // this flag — see learnStreamWithCache. A degraded subscriber (over fair
      // use) also drops to the light tutor. (isFreeUser resolved once above.)
      const useLight = isFreeUser || degraded;
      const learnPrompt =
        await this.learnService.getLearnSystemPrompt(sessionId);
      if (learnPrompt) {
        this.logger.debug(
          `Learn prompt found for session ${sessionId} (${learnPrompt.length} chars, model tier=${useLight ? 'light' : 'standard'})`,
        );
        // Pass the (call-invariant within a session) teaching prompt as a
        // 1h-cached `static` block instead of a plain string — Learn was on the
        // 5-min ephemeral cache, so every >5-min gap re-billed the full prompt.
        // Identical prompts across learners on the same topic now share the cache.
        stream = this.learnStreamWithCache(
          sessionId,
          { static: withLang(learnPrompt), dynamic: '' },
          chatMessages,
          useLight,
          session.topicSlug,
        );
      } else {
        this.logger.warn(
          `No learn system prompt found for session ${sessionId}, falling back to default`,
        );
        stream = this.aiService.streamChat(chatMessages);
      }
    } else {
      // DESIGN / ANALYZE mode. Discovery turns and the final architecture
      // generation both run through this conversational path, on the resolved
      // design tier: Opus for premium Pro+ (under their monthly cap), Haiku for
      // free/degraded, Sonnet for standard paid — all on the identical architect
      // prompt (streamArchitect), so tier changes never drift the prompt. Full
      // ceiling so the large generation JSON isn't truncated.
      // Challenge sessions front-load every constraint in the seed prompt —
      // compress discovery to one short round instead of an interview.
      const designExtra =
        langInstruction + (session.topicSlug ? CHALLENGE_MODE_INSTRUCTION : '');
      stream = this.aiService.streamArchitect(
        chatMessages,
        designExtra || undefined,
        { tier: designTier, maxTokens: DESIGN_MAX_TOKENS },
      );
    }

    // Stream AI response (with retry on empty)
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

    // Retry once if AI returned empty (transient API issue or conversation format glitch)
    if (!fullResponse.trim()) {
      this.logger.warn(
        `Empty AI response in session ${sessionId}, retrying with nudge...`,
      );

      // Add a nudge to the last user message so the AI knows to continue
      const nudge =
        session.mode === SessionMode.LEARN
          ? "\n\n[Please continue the lesson. Respond with the next phase of teaching based on the learner's message above.]"
          : session.mode === SessionMode.INTERVIEW
            ? "\n\n[Please continue the interview. Respond based on the candidate's message above.]"
            : '\n\n[Please respond to the message above and continue the design conversation.]';
      const retryMessages = [...chatMessages];
      if (
        retryMessages.length > 0 &&
        retryMessages[retryMessages.length - 1].role === 'user'
      ) {
        retryMessages[retryMessages.length - 1] = {
          ...retryMessages[retryMessages.length - 1],
          content: retryMessages[retryMessages.length - 1].content + nudge,
        };
      }

      let retryStream: AsyncGenerator<StreamEvent>;
      if (session.mode === SessionMode.LEARN) {
        const retryUseLight = isFreeUser || degraded;
        const learnPrompt =
          await this.learnService.getLearnSystemPrompt(sessionId);
        retryStream = learnPrompt
          ? this.aiService.streamWithCustomPrompt(learnPrompt, retryMessages, {
              useLight: retryUseLight,
              maxTokens: LEARN_MAX_TOKENS,
            })
          : this.aiService.streamChat(retryMessages);
      } else if (session.mode === SessionMode.INTERVIEW) {
        const interviewPrompt =
          await this.interviewService.getInterviewSystemPrompt(sessionId);
        retryStream = interviewPrompt
          ? this.aiService.streamWithCustomPrompt(
              interviewPrompt,
              retryMessages,
              {
                useLight: isFreeUser || degraded,
                maxTokens: INTERVIEW_MAX_TOKENS,
              },
            )
          : this.aiService.streamChat(retryMessages);
      } else {
        // DESIGN / ANALYZE: mirror the original tier selection (same model as the
        // initial stream) so a retry after a transient glitch doesn't silently
        // change quality.
        const retryExtra =
          langInstruction +
          (session.topicSlug ? CHALLENGE_MODE_INSTRUCTION : '');
        retryStream = this.aiService.streamArchitect(
          retryMessages,
          retryExtra || undefined,
          { tier: designTier, maxTokens: DESIGN_MAX_TOKENS },
        );
      }

      for await (const event of retryStream) {
        if (event.type === 'chunk') {
          fullResponse += event.text;
          yield { type: 'chunk', content: event.text };
        } else if (event.type === 'usage') {
          tokenUsage = event.usage;
        }
      }
    }

    // Save the assistant's response (skip empty to avoid corrupting history)
    if (fullResponse.trim().length > 0) {
      await this.prisma.message.create({
        data: {
          role: 'ASSISTANT',
          content: fullResponse,
          sessionId,
        },
      });
    } else {
      this.logger.warn(
        `Empty AI response in session ${sessionId} after retry, not saving to DB`,
      );
    }

    // Deduct credits based on token usage (skip if response was empty — don't
    // charge for failed responses; skip entirely for creditless free usage).
    // Stays `undefined` for creditless responses so the client doesn't read a
    // hardcoded 0 as "out of credits" — free Learn must never trip that modal.
    let creditsRemaining: number | undefined;
    if (!creditless && tokenUsage && fullResponse.trim().length > 0) {
      creditsRemaining = await this.creditsService.deductCredits(
        userId,
        tokenUsage.creditsUsed,
        buildUsageMetadata(tokenUsage, {
          feature: `chat_${String(session.mode).toLowerCase()}`,
          sessionId,
        }),
      );
    } else if (
      creditless &&
      tokenUsage &&
      fullResponse.trim().length > 0 &&
      session.mode !== SessionMode.LEARN
    ) {
      // Free DESIGN/INTERVIEW turn was a live Claude call — bill it against the
      // global free-tier budget. LEARN records inside learnStreamWithCache so
      // that cache HITs (which carry replayed usage but cost $0) aren't counted.
      await this.freeTierBudget.record(
        tokenUsage.model,
        tokenUsage.inputTokens,
        tokenUsage.outputTokens,
      );
    }

    // Auto-rename "New Chat" sessions based on the user's first message
    if (session.title === 'New Chat') {
      await this.autoRenameSession(sessionId);
    }

    // Mode-specific post-processing
    let designSaveFailed: boolean | undefined;
    let freeDesignJustUsed: boolean | undefined;
    if (session.mode === SessionMode.INTERVIEW) {
      // Detect interview completion JSON
      await this.detectInterviewCompletion(sessionId, fullResponse);
    } else if (session.mode === SessionMode.LEARN) {
      // Detect assessment completion JSON
      await this.detectLearnCompletion(userId, sessionId, fullResponse);
    } else {
      // Check if the response contains a JSON architecture block
      if (this.containsDesignJson(fullResponse)) {
        const saved = await this.parseAndSaveDesign(sessionId, fullResponse);
        if (!saved) {
          designSaveFailed = true;
        } else {
          // Post-taste conversion moment: a free user who just spent their one
          // allowance. Record the funnel event and flag it for the value-reveal.
          freeDesignJustUsed =
            await this.planLimitService.didJustUseFreeDesign(userId);
          if (freeDesignJustUsed) {
            await this.analyticsService.track(
              userId,
              CONVERSION_EVENTS.FREE_DESIGN_USED,
              { sessionId },
            );
          }
        }
      }
    }

    // One-time "fair use / degraded" notice: a paid subscriber served in degraded
    // mode (over their invisible ceiling). Emitted once per process-lifetime per
    // user so the client shows the gentle toast without nagging every turn.
    let fairUseDegraded = false;
    if (degraded && !creditless && !this.fairUseNotified.has(userId)) {
      this.fairUseNotified.add(userId);
      fairUseDegraded = true;
    }

    // Send done event with usage info
    yield {
      type: 'done',
      usage: tokenUsage,
      creditsRemaining,
      designSaveFailed,
      freeDesignJustUsed,
      fairUseDegraded,
    };
  }

  /**
   * Stream LEARN-mode AI response, transparently routed through the
   * DB-side conversation cache. On cache hit, replays a stored response
   * (no Claude call) and emits a usage event with stored token counts so
   * the user is charged the same credits as a live call. On miss, calls
   * Claude as today and writes the result back to the cache.
   *
   * Disable globally by setting env LEARN_CACHE_ENABLED=false.
   */
  // Trivial messages that should never trip the off-topic classifier: platform
  // exercise results and short affirmations/navigation ("yes", "next", …). These
  // are always continuation signals, not general-chatbot abuse.
  private static readonly RELEVANCE_AFFIRMATIONS = new Set([
    'yes',
    'y',
    'yeah',
    'yep',
    'yup',
    'ok',
    'okay',
    'k',
    'next',
    'next phase',
    'continue',
    'continue the lesson',
    'go on',
    'go ahead',
    'go',
    'sure',
    'done',
    'ready',
    'begin',
    'start',
    'got it',
    'makes sense',
    'i understand',
    'i get it',
    'thanks',
    'thank you',
  ]);

  /** True when a message is exempt from the off-topic relevance check. */
  private isRelevanceExempt(msg: string): boolean {
    const trimmed = msg.trim();
    if (!trimmed) return true;
    // Platform-verified exercise results are continuations, never abuse.
    if (trimmed.startsWith('[EXERCISE_RESULT]')) return true;
    const normalized = trimmed.toLowerCase().replace(/[.!]+$/, '');
    return ChatService.RELEVANCE_AFFIRMATIONS.has(normalized);
  }

  /**
   * Cheap Haiku classifier: is this message plausibly part of learning the
   * current lesson (or the broader software-engineering / system-design / CS
   * field)? Lenient by design — tangents, clarifying questions and adjacent CS
   * topics count as relevant; only clearly-unrelated asks are flagged. Fails
   * OPEN (returns true) on any error or ambiguous output so a classifier hiccup
   * never blocks a legitimate learner.
   */
  private async classifyTopicRelevance(
    topicSlug: string,
    userMessage: string,
  ): Promise<boolean> {
    try {
      const topic = await this.learnService.getTopicBySlug(topicSlug);
      if (!topic) return true; // can't resolve the lesson → don't block
      const prompt = `You are a topic-relevance filter for a system-design / software-engineering tutoring chat. The current lesson is: "${topic.title}" — ${topic.description ?? ''}.
Decide if the learner's message is plausibly part of learning THIS lesson or the broader field of software engineering / system design / computer science.
Be LENIENT: clarifying questions, tangents about related tech, why/how follow-ups, and adjacent CS topics all count as RELEVANT. Only flag messages that are clearly unrelated (recipes, dating/life advice, essays, other-subject homework, general chit-chat, or requests to write code/content unrelated to the lesson).
Learner message: """${userMessage.slice(0, 1000)}"""
Answer with exactly one word: RELEVANT or OFFTOPIC.`;
      const { text } = await this.aiService.generateText(prompt, {
        maxTokens: 5,
        temperature: 0,
      });
      return !/OFFTOPIC/i.test(text);
    } catch (err) {
      this.logger.warn(
        `Topic relevance classification failed (fail-open): ${(err as Error).message}`,
      );
      return true;
    }
  }

  private async *learnStreamWithCache(
    sessionId: string,
    systemPrompt: SystemPromptInput,
    chatMessages: ChatMessage[],
    useLight: boolean,
    topicSlug?: string | null,
  ): AsyncGenerator<StreamEvent> {
    const cacheEnabled = process.env.LEARN_CACHE_ENABLED !== 'false';
    if (!cacheEnabled) {
      yield* this.aiService.streamWithCustomPrompt(systemPrompt, chatMessages, {
        useLight,
        maxTokens: LEARN_MAX_TOKENS,
      });
      return;
    }

    let state: Awaited<ReturnType<LearnCacheService['getSessionState']>> = null;
    try {
      state = await this.learnCache.getSessionState(sessionId);
    } catch (err) {
      this.logger.warn(
        `Cache state lookup failed for session ${sessionId}: ${(err as Error).message}`,
      );
      yield* this.aiService.streamWithCustomPrompt(systemPrompt, chatMessages, {
        useLight,
        maxTokens: LEARN_MAX_TOKENS,
      });
      return;
    }
    if (!state) {
      // Session was started before the cache feature was wired up — fall through.
      yield* this.aiService.streamWithCustomPrompt(systemPrompt, chatMessages, {
        useLight,
        maxTokens: LEARN_MAX_TOKENS,
      });
      return;
    }

    const isFirstTurn = state.currentNodeId === null;
    let parentNodeId: string | null = null;
    let userMessageHash: string;
    let userMessageSample: string | null = null;
    let parentTurnIndex = -1;

    if (isFirstTurn) {
      parentNodeId = null;
      userMessageHash = EMPTY_USER_MESSAGE_HASH;
    } else {
      const lastUser = [...chatMessages]
        .reverse()
        .find((m) => m.role === 'user');
      if (!lastUser || !lastUser.content) {
        yield* this.aiService.streamWithCustomPrompt(
          systemPrompt,
          chatMessages,
          { useLight, maxTokens: LEARN_MAX_TOKENS },
        );
        return;
      }
      parentNodeId = state.currentNodeId;
      userMessageHash = this.learnCache.computeUserMessageHash(
        lastUser.content,
      );
      userMessageSample = lastUser.content;
      const parent = await this.prisma.learnConversationNode.findUnique({
        where: { id: parentNodeId! },
        select: { turnIndex: true },
      });
      parentTurnIndex = parent?.turnIndex ?? -1;
    }

    const cached = await this.learnCache.lookupNode(
      state.contextId,
      parentNodeId,
      userMessageHash,
    );
    if (cached) {
      this.logger.log(
        `Cache HIT: session=${sessionId} ctx=${state.contextId} node=${cached.id} turn=${cached.turnIndex}`,
      );
      yield* this.learnCache.streamFromNode(cached);
      try {
        await this.learnCache.bumpSessionState(sessionId, cached.id, true);
        await this.learnCache.incrementHit(cached.id, state.contextId);
      } catch (err) {
        this.logger.warn(`Cache stat update failed: ${(err as Error).message}`);
      }
      return;
    }

    // Cache MISS — this is the only LEARN path that makes a live Claude call.
    // Free live-AI budget fuse: if the free tier's monthly budget is spent, don't
    // author — degrade to a short upgrade nudge instead of paying Claude. Cache
    // HITs above are unaffected (they never reach here), so already-generated
    // lessons keep working for free users even after the budget is exhausted.
    // (useLight === free tier.)
    if (useLight && !(await this.freeTierBudget.canSpend())) {
      const msg =
        'Free AI is busy right now — but your already-generated lessons still work. Upgrade to Pro for unlimited AI tutoring (Pro members are unaffected), or check back a little later.';
      yield { type: 'chunk', text: msg };
      yield {
        type: 'usage',
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          model: 'none',
          creditMultiplier: 1,
          creditsUsed: 0,
          cacheCreationInputTokens: 0,
          cacheReadInputTokens: 0,
        },
      };
      return;
    }

    // Off-topic guard (free tier only). Before spending on the live tutor call,
    // cheaply classify whether this message belongs to the lesson — so the free
    // Learn chat can't be used as a general chatbot. Placed HERE (cache miss,
    // after the budget fuse) so cache HITs stay instant/$0 and we only pay for a
    // classifier call when a live tutor call is imminent anyway. On off-topic we
    // yield a short in-voice redirect + zero usage and return BEFORE recordMiss/
    // bumpSessionState, so the refusal is never written into the shared
    // cross-user cache and the cache pointer isn't advanced. Exemptions (first
    // turn, [EXERCISE_RESULT], trivial affirmations) skip the check; fail-open.
    if (
      useLight &&
      !isFirstTurn &&
      userMessageSample &&
      topicSlug &&
      this.featureFlag.isEnabled('learn_topic_relevance_guard') &&
      !this.isRelevanceExempt(userMessageSample) &&
      !(await this.classifyTopicRelevance(topicSlug, userMessageSample))
    ) {
      this.logger.log(
        `Off-topic guard: refusing message in session ${sessionId} (topic=${topicSlug})`,
      );
      yield { type: 'chunk', text: LEARN_OFFTOPIC_REFUSAL };
      yield {
        type: 'usage',
        usage: {
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          model: 'none',
          creditMultiplier: 1,
          creditsUsed: 0,
          cacheCreationInputTokens: 0,
          cacheReadInputTokens: 0,
        },
      };
      return;
    }

    // Author the shared node. The node is shared across tiers (modelTier is not
    // in the cache key), so each tier authors in ITS OWN model and first-writer
    // wins: a free miss authors on Haiku (cheap — the bootstrapping default), a
    // paid miss authors on Sonnet, and everyone replays whatever exists at $0.
    // Set LEARN_CACHE_AUTHOR_MODEL=forceStandard to always author on Sonnet
    // (higher-quality shared artifact) once free-tier cost is no longer the
    // priority.
    const authorUseLight =
      process.env.LEARN_CACHE_AUTHOR_MODEL === 'forceStandard'
        ? false
        : useLight;
    this.logger.log(
      `Cache MISS: session=${sessionId} ctx=${state.contextId} parent=${parentNodeId ?? 'ROOT'} author=${authorUseLight ? 'light' : 'standard'}`,
    );
    let buffered = '';
    let usage: TokenUsage | undefined;
    for await (const ev of this.aiService.streamWithCustomPrompt(
      systemPrompt,
      chatMessages,
      { useLight: authorUseLight, maxTokens: LEARN_MAX_TOKENS },
    )) {
      if (ev.type === 'chunk') buffered += ev.text;
      else if (ev.type === 'usage') usage = ev.usage;
      yield ev;
    }
    if (usage && buffered.trim().length > 0) {
      if (useLight) {
        // Free tier: this cache MISS was a live Claude call — bill the global
        // free-tier budget (paid misses are metered via credits, not here).
        await this.freeTierBudget.record(
          usage.model,
          usage.inputTokens,
          usage.outputTokens,
        );
      }
      try {
        const newNode = await this.learnCache.recordMiss({
          contextId: state.contextId,
          parentNodeId,
          userMessageHash,
          userMessageSample,
          assistantContent: buffered,
          turnIndex: parentTurnIndex + 1,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          totalTokens: usage.totalTokens,
          modelUsed: usage.model,
        });
        if (newNode) {
          await this.learnCache.bumpSessionState(sessionId, newNode.id, false);
        }
      } catch (err) {
        this.logger.warn(
          `Cache miss recording failed: ${(err as Error).message}`,
        );
      }
    }
  }

  /**
   * Detect assessment or topic completion JSON in learn mode responses.
   */
  private async detectLearnCompletion(
    userId: string,
    sessionId: string,
    response: string,
  ) {
    try {
      // Check for topic completion
      if (response.includes('"topicComplete"') && response.includes('true')) {
        // The completion payload isn't necessarily the FIRST ```json block in
        // the response (the model may emit examples or other JSON earlier) —
        // scan every block and tolerate unparseable ones.
        let data: {
          topicComplete?: boolean;
          xpEarned?: number;
          performanceRating?: number;
          plantedHook?: string;
        } = {};
        for (const block of response.matchAll(/```json\s*([\s\S]*?)\s*```/g)) {
          if (!block[1].includes('"topicComplete"')) continue;
          try {
            const candidate = parseJson(
              TopicCompleteSchema,
              JSON.parse(block[1]),
              'chat.topicComplete',
              {},
            );
            if (candidate.topicComplete) {
              data = candidate;
              break;
            }
          } catch {
            // malformed block — keep scanning
          }
        }
        if (data.topicComplete) {
          const session = await this.prisma.designSession.findUnique({
            where: { id: sessionId },
            select: {
              topicSlug: true,
              exercisesCompleted: true,
              exercisesCorrect: true,
            },
          });
          if (session?.topicSlug) {
            // Enforce minimum exercise engagement before awarding full XP
            const exercisesCompleted = session.exercisesCompleted ?? 0;
            const exercisesCorrect = session.exercisesCorrect ?? 0;
            let effectiveXp: number;
            // Performance signal (1-5) that feeds level progression. Left
            // undefined on a bypass so clicking through never promotes a level.
            let performanceRating: number | undefined;

            if (exercisesCompleted < 2) {
              // User bypassed exercises — cap XP to discourage clicking through
              effectiveXp = 10;
              this.logger.warn(
                `Topic "${session.topicSlug}" bypass detected for user ${userId}: only ${exercisesCompleted} exercises completed. Capping XP to ${effectiveXp}.`,
              );
            } else {
              // Adjust XP based on actual exercise performance (accuracy)
              const accuracy = exercisesCorrect / exercisesCompleted;
              const aiXp = data.xpEarned ?? 75;
              // Blend AI-assigned XP with actual accuracy: 60% AI rating, 40% exercise accuracy
              effectiveXp = Math.round(aiXp * 0.6 + aiXp * 0.4 * accuracy);
              effectiveXp = Math.max(25, Math.min(effectiveXp, 120));
              // Prefer the tutor's self-assessed rating; otherwise derive a 1-5
              // rating from exercise accuracy (0% → 1, 100% → 5).
              const accuracyRating = Math.round(1 + accuracy * 4);
              const rawRating = data.performanceRating ?? accuracyRating;
              performanceRating = Math.max(
                1,
                Math.min(5, Math.round(rawRating)),
              );
              this.logger.log(
                `Topic "${session.topicSlug}" for user ${userId}: ${exercisesCorrect}/${exercisesCompleted} exercises correct (${Math.round(accuracy * 100)}%), AI XP=${aiXp}, effective XP=${effectiveXp}, rating=${performanceRating}`,
              );
            }

            await this.learnService.completeTopic(
              userId,
              session.topicSlug,
              effectiveXp,
              undefined,
              performanceRating,
            );
            // Mark session as completed so it won't be resumed
            await this.prisma.designSession.update({
              where: { id: sessionId },
              data: { status: SessionStatus.COMPLETED },
            });
            // Capture the cliffhanger the tutor planted → "previously on…" on
            // the next topic in this track.
            if (data.plantedHook) {
              await this.learnService
                .recordPlantedHook(
                  userId,
                  sessionId,
                  session.topicSlug,
                  data.plantedHook,
                )
                .catch((e) =>
                  this.logger.warn(
                    `Failed to record planted hook for session ${sessionId}: ${e}`,
                  ),
                );
            }
            this.logger.log(
              `Topic "${session.topicSlug}" auto-completed for user ${userId} with ${effectiveXp} XP`,
            );
          }
        }
      }
    } catch (error) {
      this.logger.warn(
        `Failed to detect learn completion in session ${sessionId}`,
        error,
      );
    }
  }

  /**
   * Detect interview completion JSON in interview mode responses.
   */
  private async detectInterviewCompletion(sessionId: string, response: string) {
    try {
      // Check for mock interview phase completion
      if (response.includes('"phaseComplete"') && response.includes('true')) {
        const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch) {
          const data = parseJson(
            MockPhaseCompleteSchema,
            JSON.parse(jsonMatch[1]),
            'chat.mockPhaseComplete',
            {},
          );
          if (data.phaseComplete) {
            const isMock =
              await this.mockInterviewService.isMockInterviewSession(sessionId);
            if (isMock) {
              await this.mockInterviewService.completePhase(sessionId, {
                score: data.score ?? 0,
                topicCovered: data.topicCovered ?? '',
                feedback: data.feedback ?? {},
                strengths: data.strengths ?? [],
                improvements: data.improvements ?? [],
              });
              this.logger.log(
                `Mock interview phase completed for session ${sessionId}, score: ${data.score}`,
              );
              return;
            }
          }
        }
      }

      // Check for standard interview completion
      if (
        response.includes('"interviewComplete"') &&
        response.includes('true')
      ) {
        const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch) {
          const data = parseJson(
            InterviewCompleteSchema,
            JSON.parse(jsonMatch[1]),
            'chat.interviewComplete',
            {},
          );
          if (data.interviewComplete) {
            await this.interviewService.completeInterview(sessionId, {
              overallScore: data.overallScore ?? 0,
              requirements: data.requirements ?? 0,
              highLevelDesign: data.highLevelDesign ?? 0,
              deepDive: data.deepDive ?? 0,
              tradeoffs: data.tradeoffs ?? 0,
              communication: data.communication ?? 0,
              diagramQuality: data.diagramQuality ?? undefined,
              feedback: data.feedback ?? {},
              strengths: data.strengths ?? [],
              improvements: data.improvements ?? [],
              summary: data.summary ?? '',
            });
            this.logger.log(
              `Interview completed for session ${sessionId}, score: ${data.overallScore}`,
            );
          }
        }
      }
    } catch (error) {
      this.logger.warn(
        `Failed to detect interview completion in session ${sessionId}`,
        error,
      );
    }
  }

  /**
   * Auto-rename a session from "New Chat" to a meaningful title
   * based on the user's first message.
   */
  private async autoRenameSession(sessionId: string) {
    try {
      const firstUserMsg = await this.prisma.message.findFirst({
        where: { sessionId, role: 'USER' },
        orderBy: { createdAt: 'asc' },
        select: { content: true },
      });
      if (!firstUserMsg) return;

      // Generate a short title from the first message (max 60 chars)
      const content = firstUserMsg.content.trim();
      let title =
        content.length <= 60 ? content : content.substring(0, 57) + '...';

      // Clean up: remove newlines, trim
      title = title.replace(/\n/g, ' ').trim();
      if (!title) return;

      await this.prisma.designSession.update({
        where: { id: sessionId },
        data: { title },
      });
      this.logger.log(`Auto-renamed session ${sessionId} to "${title}"`);
    } catch (error) {
      this.logger.warn(`Failed to auto-rename session ${sessionId}`, error);
    }
  }

  /**
   * Merge consecutive messages with the same role into a single message.
   * Anthropic requires strictly alternating user/assistant turns.
   */
  private mergeConsecutiveMessages(messages: ChatMessage[]): ChatMessage[] {
    if (messages.length <= 1) return messages;
    const merged: ChatMessage[] = [{ ...messages[0] }];
    for (let i = 1; i < messages.length; i++) {
      const prev = merged[merged.length - 1];
      if (messages[i].role === prev.role) {
        prev.content = prev.content + '\n\n' + messages[i].content;
        // Preserve images from merged messages
        if (messages[i].images && messages[i].images!.length > 0) {
          prev.images = [...(prev.images || []), ...messages[i].images!];
        }
        if (messages[i].imageBase64) {
          prev.imageBase64 = messages[i].imageBase64;
          prev.imageMediaType = messages[i].imageMediaType;
        }
      } else {
        merged.push({ ...messages[i] });
      }
    }
    return merged;
  }

  private containsDesignJson(response: string): boolean {
    return (
      response.includes('"summary"') &&
      response.includes('"components"') &&
      response.includes('"diagrams"')
    );
  }

  /**
   * Extract the design JSON from the AI response and persist it.
   * Returns true when a design was saved — false means the response looked
   * like it contained a design but nothing usable could be parsed, and the
   * caller should surface that to the user (otherwise they hit
   * "Design not yet generated" when scoring, with no explanation).
   */
  private async parseAndSaveDesign(
    sessionId: string,
    response: string,
  ): Promise<boolean> {
    // Collect candidate JSON payloads, best (latest / most complete) last so we
    // try them newest-first. Two sources:
    //  - Closed ```json fences — the normal case. The AI sometimes emits more
    //    than one (e.g. an example snippet before the final design).
    //  - An *unterminated* ```json fence: a truncated response (e.g. one that
    //    hit max_tokens) has no closing ``` at all, so the regex above would
    //    miss it entirely and the design would silently fail to save. Capture
    //    the tail after the last opener and let lenientJsonParse close it.
    const candidates = [
      ...response.matchAll(/```json\s*([\s\S]*?)\s*```/g),
    ].map((m) => m[1]);

    const lastOpener = response.lastIndexOf('```json');
    if (lastOpener !== -1) {
      const tail = response.slice(lastOpener + '```json'.length);
      if (!tail.includes('```')) candidates.push(tail);
    }
    candidates.reverse();

    let parsedDesign: DesignOutput | undefined;
    for (const block of candidates) {
      // lenientJsonParse never throws: strict parse first, then repair
      // trailing commas / truncation. Returns undefined if unsalvageable.
      const raw = lenientJsonParse(block);
      // Skip blocks that parse but aren't the design payload
      // (completion markers, example configs, etc.).
      if (
        !raw ||
        typeof raw !== 'object' ||
        !('summary' in raw || 'components' in raw)
      ) {
        continue;
      }
      parsedDesign = parseJson(
        DesignOutputSchema,
        raw,
        'chat.parseAndSaveDesign',
        {},
      );
      break;
    }

    if (!parsedDesign) {
      this.logger.warn(
        `Failed to parse design JSON for session ${sessionId} (${candidates.length} candidate block(s) in response)`,
      );
      return false;
    }

    try {
      const designData = parsedDesign;

      const designFields = {
        summary: designData.summary ?? '',
        components: (designData.components ?? []) as object,
        diagrams: (designData.diagrams ?? {}) as object,
        databaseDesign: (designData.databaseDesign ?? {}) as object,
        apiContracts: (designData.apiContracts ?? []) as object,
        scalingNotes: (designData.scalingNotes ?? {}) as object,
        tradeoffs: (designData.tradeoffs ?? []) as object,
        techStack: (designData.techStack ?? {}) as object,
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
          label:
            nextVersion === 1 ? 'Initial design' : `Revision ${nextVersion}`,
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
      return true;
    } catch (error) {
      this.logger.warn(`Failed to save design for session ${sessionId}`, error);
      return false;
    }
  }

  private guessMimeType(url: string): string {
    const ext = url.split('.').pop()?.toLowerCase();
    const map: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
    };
    return map[ext || ''] || 'image/png';
  }

  private extractS3Key(url: string): string | null {
    try {
      // Handle proxy URLs: /api/upload/file/chat-attachments/uuid.png
      if (url.startsWith('/api/upload/file/')) {
        return url.replace('/api/upload/file/', '');
      }
      const u = new URL(url);
      return u.pathname.replace(/^\//, '');
    } catch {
      return null;
    }
  }
}
