import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import {
  CAPABILITY_CATALOG,
  CAPABILITY_KEYS,
  CapabilityKey,
  getCapabilityDef,
} from './capabilities.config';
import { PLANS, PlanConfig } from './plans.config';

/**
 * Admin-editable plan ↔ capability matrix, cached in memory like
 * FeatureFlagService. The cache key is `${planSlug}:${capabilityKey}`.
 *
 * Capabilities not yet stored in the DB fall back to the hardcoded
 * `plans.config` default, so behavior is unchanged until an admin overrides.
 */
@Injectable()
export class PlanCapabilityService implements OnModuleInit {
  private readonly logger = new Logger(PlanCapabilityService.name);
  private cache = new Map<string, boolean>();
  // Cross-instance convergence via a short lazy TTL — see FeatureFlagService.
  private static readonly TTL_MS = 30_000;
  private lastLoadedAt = 0;
  private refreshing = false;

  constructor(
    private prisma: PrismaService,
    private featureFlag: FeatureFlagService,
  ) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  /** Fire-and-forget re-read if the cache is older than TTL. Non-blocking. */
  private maybeRefresh(): void {
    if (this.refreshing) return;
    if (Date.now() - this.lastLoadedAt < PlanCapabilityService.TTL_MS) return;
    this.refreshing = true;
    void this.refreshCache().finally(() => {
      this.refreshing = false;
    });
  }

  private cacheKey(planSlug: string, capabilityKey: string): string {
    return `${planSlug}:${capabilityKey}`;
  }

  /** Hardcoded default for a plan/capability from plans.config. */
  private configDefault(planSlug: string, key: CapabilityKey): boolean {
    const plan = PLANS.find((p) => p.slug === planSlug);
    return plan ? Boolean(plan.limits[key]) : false;
  }

  /** Whether a capability is assigned to a plan (DB override, else config default). */
  isAssigned(planSlug: string, key: CapabilityKey): boolean {
    this.maybeRefresh();
    const stored = this.cache.get(this.cacheKey(planSlug, key));
    if (stored !== undefined) return stored;
    return this.configDefault(planSlug, key);
  }

  /**
   * The unified rule: a capability is *granted* iff it is assigned to the plan
   * AND, when it links to a global FeatureFlag, that flag is enabled.
   */
  isGranted(planSlug: string, key: CapabilityKey): boolean {
    if (!this.isAssigned(planSlug, key)) return false;
    const def = getCapabilityDef(key);
    if (def?.featureFlagKey) {
      return this.featureFlag.isEnabled(def.featureFlagKey);
    }
    return true;
  }

  /**
   * Return a copy of `plan.limits` with the catalog boolean capabilities
   * overlaid with their effective (granted) values, so display and gating
   * stay in sync with admin edits + global flags.
   */
  getEffectiveLimitsFor(plan: PlanConfig): PlanConfig['limits'] {
    const limits = { ...plan.limits };
    for (const key of CAPABILITY_KEYS) {
      limits[key] = this.isGranted(plan.slug, key);
    }
    return limits;
  }

  async update(planSlug: string, capabilityKey: string, enabled: boolean) {
    if (!CAPABILITY_KEYS.includes(capabilityKey as CapabilityKey)) {
      throw new Error(`Unknown capability key: ${capabilityKey}`);
    }
    if (!PLANS.some((p) => p.slug === planSlug)) {
      throw new Error(`Unknown plan slug: ${planSlug}`);
    }
    const row = await this.prisma.planCapability.upsert({
      where: { planSlug_capabilityKey: { planSlug, capabilityKey } },
      update: { enabled },
      create: { planSlug, capabilityKey, enabled },
    });
    this.cache.set(this.cacheKey(planSlug, capabilityKey), enabled);
    this.logger.log(
      `Plan capability "${planSlug}:${capabilityKey}" set to ${enabled}`,
    );
    return row;
  }

  /**
   * Full matrix for the admin UI: the capability catalog (with each linked
   * global flag's current state) plus the per-plan assignment map.
   */
  getMatrix() {
    const plans = PLANS.map((p) => ({ slug: p.slug, name: p.name }));
    const capabilities = CAPABILITY_CATALOG.map((c) => ({
      key: c.key,
      label: c.label,
      description: c.description,
      category: c.category,
      featureFlagKey: c.featureFlagKey ?? null,
      globallyEnabled: c.featureFlagKey
        ? this.featureFlag.isEnabled(c.featureFlagKey)
        : true,
    }));
    const matrix: Record<string, Record<string, boolean>> = {};
    for (const p of PLANS) {
      matrix[p.slug] = {};
      for (const key of CAPABILITY_KEYS) {
        matrix[p.slug][key] = this.isAssigned(p.slug, key);
      }
    }
    return { plans, capabilities, matrix };
  }

  async refreshCache() {
    const rows = await this.prisma.planCapability.findMany();
    this.cache.clear();
    for (const r of rows) {
      this.cache.set(this.cacheKey(r.planSlug, r.capabilityKey), r.enabled);
    }
    this.lastLoadedAt = Date.now();
    this.logger.log(
      `Plan capability cache refreshed: ${rows.length} assignments`,
    );
  }
}
