import { Test, TestingModule } from '@nestjs/testing';
import {
  LearnCacheService,
  EMPTY_USER_MESSAGE_HASH,
  ROOT_LOOKUP_KEY,
} from './learn-cache.service';
import { PrismaService } from '../prisma/prisma.service';

describe('LearnCacheService', () => {
  let service: LearnCacheService;
  let prisma: jest.Mocked<any>;

  beforeEach(async () => {
    prisma = {
      learnPromptVersion: { findUnique: jest.fn(), create: jest.fn() },
      learnConversationContext: {
        upsert: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
      },
      learnConversationNode: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn(),
        deleteMany: jest.fn(),
        count: jest.fn(),
      },
      learnSessionCacheState: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      learnCacheInvalidation: { create: jest.fn() },
      $transaction: jest.fn().mockImplementation(async (arg: any) => {
        if (typeof arg === 'function') return arg(prisma);
        return Promise.all(arg);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LearnCacheService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<LearnCacheService>(LearnCacheService);
  });

  describe('canonicalizeUserMessage', () => {
    it('lowercases, trims, and collapses whitespace', () => {
      expect(service.canonicalizeUserMessage('  Hello   World  ')).toBe(
        'hello world',
      );
    });
    it('normalizes unicode (NFKC)', () => {
      // Fullwidth A → A
      expect(service.canonicalizeUserMessage('Ａ')).toBe('a');
    });
    it('preserves punctuation', () => {
      // Light canonicalization keeps punctuation so question variants
      // don't accidentally collide with each other.
      expect(service.canonicalizeUserMessage("What's up?")).toBe("what's up?");
    });
  });

  describe('computeUserMessageHash', () => {
    it('produces identical hashes for canonicalization-equivalent inputs', () => {
      const a = service.computeUserMessageHash('  Hello World  ');
      const b = service.computeUserMessageHash('hello world');
      expect(a).toBe(b);
    });
    it('produces different hashes for semantically different messages', () => {
      const a = service.computeUserMessageHash('answer: B');
      const b = service.computeUserMessageHash('answer: C');
      expect(a).not.toBe(b);
    });
    it('the empty-string hash matches the EMPTY_USER_MESSAGE_HASH constant', () => {
      expect(service.computeUserMessageHash('')).toBe(EMPTY_USER_MESSAGE_HASH);
    });
  });

  describe('computeContextKey', () => {
    const baseInputs = {
      promptVersion: 'teaching-v1',
      category: 'SYSTEM_DESIGN',
      topicSlug: 'load-balancing',
      level: 'INTERMEDIATE',
      language: 'en',
      difficulty: null,
      isDeepDive: false,
      isGeneratedTopic: false,
    };

    it('is deterministic for identical inputs', () => {
      expect(service.computeContextKey(baseInputs)).toBe(
        service.computeContextKey(baseInputs),
      );
    });

    it('changes when promptVersion changes', () => {
      const a = service.computeContextKey(baseInputs);
      const b = service.computeContextKey({
        ...baseInputs,
        promptVersion: 'teaching-v2',
      });
      expect(a).not.toBe(b);
    });

    it('changes when isDeepDive changes', () => {
      const a = service.computeContextKey(baseInputs);
      const b = service.computeContextKey({ ...baseInputs, isDeepDive: true });
      expect(a).not.toBe(b);
    });

    it('changes when difficulty tier changes', () => {
      const a = service.computeContextKey(baseInputs);
      const b = service.computeContextKey({
        ...baseInputs,
        difficulty: 'expert',
      });
      expect(a).not.toBe(b);
    });

    it('changes when language changes', () => {
      const a = service.computeContextKey(baseInputs);
      const b = service.computeContextKey({ ...baseInputs, language: 'es' });
      expect(a).not.toBe(b);
    });

    it('changes when presentationMode changes (calm vs adventure must not collide)', () => {
      const adventure = service.computeContextKey({
        ...baseInputs,
        presentationMode: 'adventure',
      });
      const calm = service.computeContextKey({
        ...baseInputs,
        presentationMode: 'calm',
      });
      expect(adventure).not.toBe(calm);
    });

    it('treats unset presentationMode as adventure (backward-compat)', () => {
      const unset = service.computeContextKey(baseInputs);
      const adventure = service.computeContextKey({
        ...baseInputs,
        presentationMode: 'adventure',
      });
      expect(unset).toBe(adventure);
    });

    it('does NOT vary by modelTier — free and paid share one cache tree', () => {
      // modelTier was removed from the key so paid (Sonnet) content warms the
      // cache for free (Haiku) learners and vice-versa. If this regresses, the
      // free-tier cache hit rate halves.
      const light = service.computeContextKey({
        ...baseInputs,
        modelTier: 'light',
      });
      const standard = service.computeContextKey({
        ...baseInputs,
        modelTier: 'standard',
      });
      const unset = service.computeContextKey(baseInputs);
      expect(light).toBe(standard);
      expect(light).toBe(unset);
    });
  });

  describe('computeLookupKey', () => {
    it('returns the ROOT_LOOKUP_KEY when parentNodeId is null', () => {
      expect(service.computeLookupKey(null, 'anyhash')).toBe(ROOT_LOOKUP_KEY);
    });
    it('combines parentNodeId and userMessageHash for child nodes', () => {
      expect(service.computeLookupKey('parent-id-123', 'hash-xyz')).toBe(
        'parent-id-123:hash-xyz',
      );
    });
  });

  describe('validateContent', () => {
    it('rejects empty / very short content', () => {
      expect(service.validateContent('')).toBe(false);
      expect(service.validateContent('hi')).toBe(false);
    });

    it('accepts plain prose with no fenced blocks', () => {
      const text =
        'A'.repeat(60) + ' meaningful response with no widgets at all here.';
      expect(service.validateContent(text)).toBe(true);
    });

    it('rejects content with unbalanced fences', () => {
      const bad = 'Phase 1 explanation' + '\n```exercise:mcq\n{"q":"x"}';
      expect(service.validateContent(bad)).toBe(false);
    });

    it('accepts a well-formed exercise:mcq block', () => {
      const good = `Welcome to the topic. Here's a quick check:

\`\`\`exercise:mcq
{"question": "What is X?", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "Because Y", "difficulty": "easy"}
\`\`\`

That should warm you up.`;
      expect(service.validateContent(good)).toBe(true);
    });

    it('rejects an exercise block with malformed JSON', () => {
      const bad = `Welcome to the topic.

\`\`\`exercise:mcq
{"question": "What is X?", "options": ["A", "B"
\`\`\`

Trailing prose.`;
      expect(service.validateContent(bad)).toBe(false);
    });

    it('accepts a well-formed completion JSON block', () => {
      const good = `Topic Complete!

\`\`\`json
{"topicComplete": true, "xpEarned": 100, "performanceRating": 4, "feedback": "Nice work."}
\`\`\``;
      expect(service.validateContent(good)).toBe(true);
    });
  });

  describe('streamFromNode', () => {
    it('yields chunks then a usage event with stored token counts', async () => {
      const node = {
        id: 'node-1',
        assistantContent: 'Hello, learner! '.repeat(10),
        inputTokens: 500,
        outputTokens: 250,
        totalTokens: 750,
        modelUsed: 'claude-sonnet-4-6',
      };
      const events: any[] = [];
      for await (const ev of service.streamFromNode(node)) events.push(ev);

      const chunks = events.filter((e) => e.type === 'chunk');
      const usages = events.filter((e) => e.type === 'usage');

      expect(chunks.length).toBeGreaterThan(0);
      expect(usages.length).toBe(1);
      expect(chunks.map((c) => c.text).join('')).toBe(node.assistantContent);
      expect(usages[0].usage.inputTokens).toBe(500);
      expect(usages[0].usage.outputTokens).toBe(250);
      expect(usages[0].usage.totalTokens).toBe(750);
      expect(usages[0].usage.model).toBe('claude-sonnet-4-6');
      expect(usages[0].usage.creditsUsed).toBe(750);
      expect(usages[0].usage.cacheCreationInputTokens).toBe(0);
      expect(usages[0].usage.cacheReadInputTokens).toBe(0);
    });
  });

  describe('recordMiss', () => {
    it('refuses to cache invalid content', async () => {
      const result = await service.recordMiss({
        contextId: 'ctx-1',
        parentNodeId: null,
        userMessageHash: EMPTY_USER_MESSAGE_HASH,
        userMessageSample: null,
        assistantContent: '',
        turnIndex: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        modelUsed: 'claude-sonnet-4-6',
      });
      expect(result).toBeNull();
      expect(prisma.learnConversationNode.upsert).not.toHaveBeenCalled();
    });

    it('upserts a node with the correct lookupKey for the root', async () => {
      prisma.learnConversationNode.upsert.mockResolvedValue({ id: 'node-1' });
      prisma.learnConversationContext.update.mockResolvedValue({});

      await service.recordMiss({
        contextId: 'ctx-1',
        parentNodeId: null,
        userMessageHash: EMPTY_USER_MESSAGE_HASH,
        userMessageSample: null,
        assistantContent: 'A'.repeat(100),
        turnIndex: 0,
        inputTokens: 1000,
        outputTokens: 500,
        totalTokens: 1500,
        modelUsed: 'claude-sonnet-4-6',
      });

      expect(prisma.learnConversationNode.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            contextId_lookupKey: {
              contextId: 'ctx-1',
              lookupKey: ROOT_LOOKUP_KEY,
            },
          },
        }),
      );
    });

    it('uses parent:hash for child nodes', async () => {
      prisma.learnConversationNode.upsert.mockResolvedValue({ id: 'node-2' });
      prisma.learnConversationContext.update.mockResolvedValue({});

      await service.recordMiss({
        contextId: 'ctx-1',
        parentNodeId: 'node-1',
        userMessageHash: 'h-abc',
        userMessageSample: 'answer B',
        assistantContent: 'A'.repeat(100),
        turnIndex: 1,
        inputTokens: 800,
        outputTokens: 400,
        totalTokens: 1200,
        modelUsed: 'claude-sonnet-4-6',
      });

      expect(prisma.learnConversationNode.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            contextId_lookupKey: {
              contextId: 'ctx-1',
              lookupKey: 'node-1:h-abc',
            },
          },
        }),
      );
    });
  });

  describe('invalidate', () => {
    it('deletes by topicSlug for TOPIC scope and writes an audit row', async () => {
      prisma.learnConversationContext.deleteMany.mockResolvedValue({
        count: 3,
      });
      prisma.learnCacheInvalidation.create.mockResolvedValue({});

      const rows = await service.invalidate({
        scope: 'TOPIC',
        value: 'load-balancing',
        invalidatedBy: 'admin',
        reason: 'content update',
      });

      expect(rows).toBe(3);
      expect(prisma.learnConversationContext.deleteMany).toHaveBeenCalledWith({
        where: { topicSlug: 'load-balancing' },
      });
      expect(prisma.learnCacheInvalidation.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          scope: 'TOPIC',
          scopeValue: 'load-balancing',
          rowsAffected: 3,
        }),
      });
    });

    it('deletes by node id for NODE scope', async () => {
      prisma.learnConversationNode.deleteMany.mockResolvedValue({ count: 1 });
      prisma.learnCacheInvalidation.create.mockResolvedValue({});

      const rows = await service.invalidate({
        scope: 'NODE',
        value: 'node-xyz',
      });

      expect(rows).toBe(1);
      expect(prisma.learnConversationNode.deleteMany).toHaveBeenCalledWith({
        where: { id: 'node-xyz' },
      });
    });

    it('throws when required value is missing', async () => {
      await expect(service.invalidate({ scope: 'TOPIC' })).rejects.toThrow(
        /requires value/,
      );
      await expect(
        service.invalidate({ scope: 'PROMPT_VERSION' }),
      ).rejects.toThrow(/requires value/);
    });

    it('parses TOPIC_LEVEL value as "slug:LEVEL"', async () => {
      prisma.learnConversationContext.deleteMany.mockResolvedValue({
        count: 2,
      });
      prisma.learnCacheInvalidation.create.mockResolvedValue({});

      await service.invalidate({
        scope: 'TOPIC_LEVEL',
        value: 'load-balancing:INTERMEDIATE',
      });

      expect(prisma.learnConversationContext.deleteMany).toHaveBeenCalledWith({
        where: { topicSlug: 'load-balancing', level: 'INTERMEDIATE' },
      });
    });
  });

  describe('lookupNode', () => {
    it('queries by (contextId, lookupKey) for child nodes', async () => {
      prisma.learnConversationNode.findUnique.mockResolvedValue({
        id: 'node-x',
      });
      const result = await service.lookupNode('ctx-1', 'parent-1', 'hash-1');
      expect(prisma.learnConversationNode.findUnique).toHaveBeenCalledWith({
        where: {
          contextId_lookupKey: {
            contextId: 'ctx-1',
            lookupKey: 'parent-1:hash-1',
          },
        },
      });
      expect(result).toEqual({ id: 'node-x' });
    });

    it('queries by ROOT_LOOKUP_KEY for the root', async () => {
      prisma.learnConversationNode.findUnique.mockResolvedValue(null);
      await service.lookupNode('ctx-1', null, 'irrelevant');
      expect(prisma.learnConversationNode.findUnique).toHaveBeenCalledWith({
        where: {
          contextId_lookupKey: {
            contextId: 'ctx-1',
            lookupKey: ROOT_LOOKUP_KEY,
          },
        },
      });
    });
  });

  describe('getOrCreatePromptVersion', () => {
    it('returns the existing id and caches it', async () => {
      prisma.learnPromptVersion.findUnique.mockResolvedValue({
        id: 'pv-1',
        version: 'teaching-v1',
      });
      const id1 = await service.getOrCreatePromptVersion(
        'teaching-v1',
        'SYSTEM_DESIGN',
      );
      const id2 = await service.getOrCreatePromptVersion(
        'teaching-v1',
        'SYSTEM_DESIGN',
      );
      expect(id1).toBe('pv-1');
      expect(id2).toBe('pv-1');
      expect(prisma.learnPromptVersion.findUnique).toHaveBeenCalledTimes(1);
    });

    it('creates a new row when the version is unknown', async () => {
      prisma.learnPromptVersion.findUnique.mockResolvedValue(null);
      prisma.learnPromptVersion.create.mockResolvedValue({
        id: 'pv-new',
        version: 'teaching-v2',
      });
      const id = await service.getOrCreatePromptVersion(
        'teaching-v2',
        'SYSTEM_DESIGN',
      );
      expect(id).toBe('pv-new');
      expect(prisma.learnPromptVersion.create).toHaveBeenCalledWith({
        data: {
          version: 'teaching-v2',
          category: 'SYSTEM_DESIGN',
          isActive: true,
        },
      });
    });
  });
});
