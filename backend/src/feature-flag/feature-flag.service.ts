import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeatureFlagService implements OnModuleInit {
  private readonly logger = new Logger(FeatureFlagService.name);
  private cache = new Map<string, boolean>();

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  async getAll() {
    return this.prisma.featureFlag.findMany({
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    });
  }

  async update(key: string, enabled: boolean) {
    const flag = await this.prisma.featureFlag.update({
      where: { key },
      data: { enabled },
    });
    this.cache.set(key, enabled);
    this.logger.log(`Feature flag "${key}" set to ${enabled}`);
    return flag;
  }

  isEnabled(key: string): boolean {
    return this.cache.get(key) ?? true;
  }

  async refreshCache() {
    const flags = await this.prisma.featureFlag.findMany();
    this.cache.clear();
    for (const f of flags) {
      this.cache.set(f.key, f.enabled);
    }
    this.logger.log(`Feature flag cache refreshed: ${flags.length} flags`);
  }
}
