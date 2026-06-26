import { Test, TestingModule } from '@nestjs/testing';
import { PlanCapabilityService } from './plan-capability.service';
import { PrismaService } from '../prisma/prisma.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { getPlanBySlug } from './plans.config';

describe('PlanCapabilityService', () => {
  let service: PlanCapabilityService;
  let prisma: Record<string, any>;
  let featureFlag: { isEnabled: jest.Mock };

  beforeEach(async () => {
    prisma = {
      planCapability: {
        findMany: jest.fn().mockResolvedValue([]),
        upsert: jest.fn(),
      },
    };
    featureFlag = { isEnabled: jest.fn().mockReturnValue(true) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlanCapabilityService,
        { provide: PrismaService, useValue: prisma },
        { provide: FeatureFlagService, useValue: featureFlag },
      ],
    }).compile();

    service = module.get<PlanCapabilityService>(PlanCapabilityService);
  });

  describe('isAssigned (config default fallback)', () => {
    it('falls back to plans.config when no DB override exists', () => {
      // team plan has cicdIntegration=true, free plan has it false
      expect(service.isAssigned('team', 'cicdIntegration')).toBe(true);
      expect(service.isAssigned('free', 'cicdIntegration')).toBe(false);
    });

    it('uses the cached DB override after refreshCache', async () => {
      prisma.planCapability.findMany.mockResolvedValue([
        { planSlug: 'free', capabilityKey: 'cicdIntegration', enabled: true },
      ]);
      await service.refreshCache();
      expect(service.isAssigned('free', 'cicdIntegration')).toBe(true);
    });
  });

  describe('isGranted (unified rule)', () => {
    it('grants when assigned and no linked flag', () => {
      // priorityAi has no featureFlagKey; team has it true
      expect(service.isGranted('team', 'priorityAi')).toBe(true);
    });

    it('grants when assigned and linked flag is enabled', () => {
      featureFlag.isEnabled.mockReturnValue(true);
      expect(service.isGranted('team', 'cicdIntegration')).toBe(true);
    });

    it('denies when assigned but linked global flag is disabled', () => {
      featureFlag.isEnabled.mockReturnValue(false); // cicd flag off
      expect(service.isGranted('team', 'cicdIntegration')).toBe(false);
    });

    it('denies when not assigned to the plan', () => {
      expect(service.isGranted('free', 'cicdIntegration')).toBe(false);
    });
  });

  describe('getEffectiveLimitsFor', () => {
    it('overlays catalog booleans with effective values', () => {
      featureFlag.isEnabled.mockReturnValue(false); // disables flag-linked caps
      const team = getPlanBySlug('team')!;
      const limits = service.getEffectiveLimitsFor(team);
      // cicdIntegration is flag-linked → forced off despite config true
      expect(limits.cicdIntegration).toBe(false);
      // priorityAi has no flag → stays true (assigned on team)
      expect(limits.priorityAi).toBe(true);
      // numeric limits are untouched
      expect(limits.teamSeats).toBe(team.limits.teamSeats);
    });
  });

  describe('update', () => {
    it('rejects unknown capability keys', async () => {
      await expect(
        service.update('free', 'totallyMadeUp', true),
      ).rejects.toThrow(/Unknown capability key/);
    });

    it('rejects unknown plan slugs', async () => {
      await expect(
        service.update('platinum', 'cicdIntegration', true),
      ).rejects.toThrow(/Unknown plan slug/);
    });

    it('upserts and updates the cache', async () => {
      prisma.planCapability.upsert.mockResolvedValue({});
      await service.update('pro', 'cicdIntegration', true);
      expect(prisma.planCapability.upsert).toHaveBeenCalled();
      expect(service.isAssigned('pro', 'cicdIntegration')).toBe(true);
    });
  });
});
