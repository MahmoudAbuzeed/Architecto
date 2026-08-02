import { Test, TestingModule } from '@nestjs/testing';
import { WalkthroughService } from './walkthrough.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { FreeTierBudgetService } from '../subscription/free-tier-budget.service';
import { WalkthroughStreamEvent } from './walkthrough.types';

describe('WalkthroughService — interruption recovery', () => {
  let service: WalkthroughService;
  let prisma: Record<string, any>;
  let credits: Record<string, any>;

  const persistedStep = {
    stepIndex: 0,
    narration: 'Strings are immutable in most languages.',
    diagramDelta: { addNodes: [{ id: 'n1', label: 'String' }] },
    checkpoint: null,
  };

  beforeEach(async () => {
    prisma = {
      walkthrough: {
        findMany: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
      },
      designSession: {
        findUnique: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
      },
    };
    credits = {
      getBalance: jest.fn().mockResolvedValue({ credits: 42 }),
      checkBalance: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalkthroughService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: {} },
        { provide: CreditsService, useValue: credits },
        { provide: PlanLimitService, useValue: {} },
        { provide: FreeTierBudgetService, useValue: {} },
      ],
    }).compile();

    service = module.get<WalkthroughService>(WalkthroughService);
  });

  async function drain(
    gen: AsyncGenerator<WalkthroughStreamEvent>,
  ): Promise<WalkthroughStreamEvent[]> {
    const events: WalkthroughStreamEvent[] = [];
    for await (const e of gen) events.push(e);
    return events;
  }

  describe('streamWalkthrough — interrupted with persisted steps', () => {
    it('replays the steps then finalizes as completed (no re-bill, no dead-end error)', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        id: 'sess-1',
        userId: 'user-1',
        language: 'en-US',
        walkthrough: {
          id: 'wt-1',
          status: 'generating',
          topicSlug: 'strings-manipulation',
          audience: 'learn',
          totalSteps: 0,
          steps: [persistedStep],
        },
      });

      const events = await drain(service.streamWalkthrough('sess-1', 'user-1'));

      // The persisted step is replayed, then a `done` — never an `error`.
      expect(events.map((e) => e.type)).toEqual(['step', 'done']);
      const done = events[1] as Extract<
        WalkthroughStreamEvent,
        { type: 'done' }
      >;
      expect(done.totalSteps).toBe(1);
      expect(done.creditsRemaining).toBe(42);

      // Walkthrough finalized as completed with the step count it has.
      expect(prisma.walkthrough.update).toHaveBeenCalledWith({
        where: { id: 'wt-1' },
        data: expect.objectContaining({ status: 'completed', totalSteps: 1 }),
      });
      // Parent DesignSession flipped to COMPLETED.
      expect(prisma.designSession.update).toHaveBeenCalledWith({
        where: { id: 'sess-1' },
        data: { status: 'COMPLETED' },
      });
    });
  });

  describe('reconcileStaleWalkthroughs', () => {
    it('finalizes stale generating rows that have steps, fails the zero-step ones', async () => {
      prisma.walkthrough.findMany.mockResolvedValue([
        { id: 'wt-with-steps', sessionId: 'sess-a', _count: { steps: 3 } },
        { id: 'wt-empty', sessionId: 'sess-b', _count: { steps: 0 } },
      ]);

      const result = await service.reconcileStaleWalkthroughs();

      expect(result).toEqual({ swept: 2, recovered: 1, failed: 1 });

      // Only 'generating' rows older than the staleness cutoff are swept.
      const where = prisma.walkthrough.findMany.mock.calls[0][0].where;
      expect(where.status).toBe('generating');
      expect(where.createdAt.lt).toBeInstanceOf(Date);

      // Steps present → completed with its real step count.
      expect(prisma.walkthrough.update).toHaveBeenCalledWith({
        where: { id: 'wt-with-steps' },
        data: expect.objectContaining({ status: 'completed', totalSteps: 3 }),
      });
      // Zero steps → failed.
      expect(prisma.walkthrough.update).toHaveBeenCalledWith({
        where: { id: 'wt-empty' },
        data: { status: 'failed' },
      });
    });

    it('is a no-op when nothing is stale', async () => {
      prisma.walkthrough.findMany.mockResolvedValue([]);

      const result = await service.reconcileStaleWalkthroughs();

      expect(result).toEqual({ swept: 0, recovered: 0, failed: 0 });
      expect(prisma.walkthrough.update).not.toHaveBeenCalled();
    });
  });
});
