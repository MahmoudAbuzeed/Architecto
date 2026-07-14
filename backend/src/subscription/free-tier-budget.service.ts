import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';

// USD per 1,000,000 tokens (input / output) per model tier. Kept local so the
// budget accounting stays honest even if the admin dashboard's numbers drift.
const PRICING: Record<'haiku' | 'sonnet' | 'opus', { in: number; out: number }> =
  {
    haiku: { in: 1, out: 5 },
    sonnet: { in: 3, out: 15 },
    opus: { in: 15, out: 75 },
  };

function tierFor(model: string): 'haiku' | 'sonnet' | 'opus' {
  const m = (model || '').toLowerCase();
  if (m.includes('haiku')) return 'haiku';
  if (m.includes('opus')) return 'opus';
  // Unknown/blank → price as Sonnet (conservative: never under-count spend).
  return 'sonnet';
}

// Hard monthly ceiling on FREE-TIER live-AI spend (USD). While bootstrapping (no
// paid users), keep this low; raise the env once revenue covers it — no deploy of
// code needed, just the value. 0 disables free live AI entirely (cache-only).
const MONTHLY_USD = Number(process.env.FREE_AI_MONTHLY_BUDGET_USD ?? 500);

// Optional daily sub-budget. DISABLED by default (single monthly pool,
// first-come): launch traffic is front-loaded — early-month spikes are exactly
// when free AI should be available, so we deliberately do NOT throttle per day
// and let the surge draw from the whole monthly budget (cached-only if/when the
// month's $ is spent). Set FREE_AI_DAILY_BUDGET_USD > 0 to opt into per-day
// smoothing later. Daily spend is still RECORDED (for visibility) either way;
// this only controls per-day ENFORCEMENT.
const DAILY_USD = Number(process.env.FREE_AI_DAILY_BUDGET_USD ?? 0);

// Budgets in integer cents, computed once — avoids per-call float multiplies
// (e.g. 16.67 * 100 === 1667.0000000000002) that would make the >= comparison
// off by an epsilon.
const MONTHLY_BUDGET_CENTS = Math.round(MONTHLY_USD * 100);
const DAILY_BUDGET_CENTS = Math.round(DAILY_USD * 100);

/**
 * The hard fuse behind free-tier AI. Every FREE (creditless) live Claude call
 * must pass `canSpend()` first and `record()` its actual token cost after; once
 * the monthly (or daily) budget is reached, `canSpend()` returns false and the
 * caller degrades to cache-only. Cache HITs never call this (they cost $0). Paid,
 * credit-metered usage is never recorded here — this governs the free tier only.
 */
@Injectable()
export class FreeTierBudgetService {
  private readonly logger = new Logger(FreeTierBudgetService.name);

  constructor(
    private prisma: PrismaService,
    private featureFlags: FeatureFlagService,
  ) {}

  // Period keys are UTC so they're stable regardless of server timezone.
  private monthKey(d = new Date()): string {
    return `M:${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  }

  private dayKey(d = new Date()): string {
    return (
      `D:${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}` +
      `-${String(d.getUTCDate()).padStart(2, '0')}`
    );
  }

  /** Cost of a single call in whole cents (rounded up-ish via Math.round). */
  costCents(model: string, inputTokens: number, outputTokens: number): number {
    const p = PRICING[tierFor(model)];
    const usd = (inputTokens * p.in + outputTokens * p.out) / 1_000_000;
    return Math.max(0, Math.round(usd * 100));
  }

  /**
   * Whether free-tier live AI is still within budget. Checks BOTH the monthly
   * ceiling and (if enabled) today's sub-budget. A tiny read-then-act race can
   * let concurrent calls overshoot by a few cents — negligible against a
   * dollar-scale budget. Returns false when MONTHLY_USD <= 0 (free live AI off).
   */
  async canSpend(): Promise<boolean> {
    // Admin "protect paid first" lever: pause FREE live AI (cache-only) without
    // a redeploy while paid users keep working. Missing flag → ON (fail-open).
    if (!this.featureFlags.isEnabled('free_ai_live')) return false;
    if (MONTHLY_USD <= 0) return false;
    const [month, day] = await Promise.all([
      this.prisma.freeTierSpendLedger.findUnique({
        where: { period: this.monthKey() },
      }),
      DAILY_USD > 0
        ? this.prisma.freeTierSpendLedger.findUnique({
            where: { period: this.dayKey() },
          })
        : Promise.resolve(null),
    ]);
    if ((month?.cents ?? 0) >= MONTHLY_BUDGET_CENTS) return false;
    if (DAILY_USD > 0 && (day?.cents ?? 0) >= DAILY_BUDGET_CENTS) return false;
    return true;
  }

  /**
   * Record actual free-tier live spend against the month + day ledgers. Never
   * throws into the caller — a bookkeeping failure must not fail a user's turn.
   */
  async record(
    model: string,
    inputTokens: number,
    outputTokens: number,
  ): Promise<void> {
    const cents = this.costCents(model, inputTokens, outputTokens);
    if (cents <= 0) return;
    try {
      await Promise.all([
        this.bump(this.monthKey(), cents),
        this.bump(this.dayKey(), cents),
      ]);
    } catch (err) {
      this.logger.warn(
        `Free-tier spend record failed (${cents}c): ${(err as Error).message}`,
      );
    }
  }

  private bump(period: string, cents: number) {
    return this.prisma.freeTierSpendLedger.upsert({
      where: { period },
      create: { period, cents },
      update: { cents: { increment: cents } },
    });
  }

  /** Admin/telemetry snapshot of month + day free-tier spend vs budget. */
  async getStatus() {
    const [month, day] = await Promise.all([
      this.prisma.freeTierSpendLedger.findUnique({
        where: { period: this.monthKey() },
      }),
      this.prisma.freeTierSpendLedger.findUnique({
        where: { period: this.dayKey() },
      }),
    ]);
    const monthSpent = (month?.cents ?? 0) / 100;
    const daySpent = (day?.cents ?? 0) / 100;
    return {
      month: {
        key: this.monthKey(),
        spentUsd: monthSpent,
        budgetUsd: MONTHLY_USD,
        remainingUsd: Math.max(0, MONTHLY_USD - monthSpent),
      },
      day: {
        key: this.dayKey(),
        spentUsd: daySpent,
        budgetUsd: DAILY_USD,
        remainingUsd: DAILY_USD > 0 ? Math.max(0, DAILY_USD - daySpent) : null,
      },
      exhausted: !(await this.canSpend()),
    };
  }
}
