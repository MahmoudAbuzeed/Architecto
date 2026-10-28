import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Res,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { ContactService } from '../contact/contact.service';
import { AdminGuard } from '../common/guards/admin.guard';
import { AdminService } from './admin.service';
import { AdminAnalyticsService } from './admin-analytics.service';
import { ActivityAnalyticsService } from '../analytics/activity-analytics.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { PlanCapabilityService } from '../subscription/plan-capability.service';
import { AuditService } from '../audit/audit.service';
import { runInBackground } from '../common/utils/run-in-background';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  LearnCacheService,
  CacheInvalidationScope,
} from '../learn/learn-cache.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { FreeTierBudgetService } from '../subscription/free-tier-budget.service';
import { LifecycleService } from '../lifecycle/lifecycle.service';
import { isDormantCohort } from '../lifecycle/dormant-cohorts';

type Period = '7d' | '30d' | '90d' | 'all';

function parsePeriod(p: string | undefined, fallback: Period = '30d'): Period {
  if (p === '7d' || p === '30d' || p === '90d' || p === 'all') return p;
  return fallback;
}

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly analytics: AdminAnalyticsService,
    private readonly activityAnalytics: ActivityAnalyticsService,
    private readonly contactService: ContactService,
    private readonly featureFlagService: FeatureFlagService,
    private readonly planCapabilityService: PlanCapabilityService,
    private readonly auditService: AuditService,
    private readonly learnCache: LearnCacheService,
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly freeTierBudget: FreeTierBudgetService,
    private readonly lifecycle: LifecycleService,
  ) {}

  // ─── Dashboard ────────────────────────────────────────────────────

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  // ─── Users ────────────────────────────────────────────────────────

  @Get('users')
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('plan') planFilter?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('cohort') cohort?: string,
  ) {
    return this.adminService.getUsers({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      search,
      planFilter,
      sortBy,
      sortOrder,
      cohort: isDormantCohort(cohort) ? cohort : undefined,
    });
  }

  // ─── Dormant users / founder check-ins ────────────────────────────
  // Declared before `users/:id` so the literal path wins the route match.

  /** CSV of a dormant cohort (never-activated | went-quiet) for manual outreach. */
  @Get('users/dormant.csv')
  async exportDormantCsv(
    @Query('cohort') cohort: string,
    @Res() res: Response,
  ) {
    if (!isDormantCohort(cohort)) {
      throw new BadRequestException(
        'cohort must be "never-activated" or "went-quiet"',
      );
    }
    const csv = await this.lifecycle.exportCsv(cohort);
    const day = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="architecto-${cohort}-${day}.csv"`,
    );
    res.send(csv);
  }

  @Get('lifecycle/stats')
  getLifecycleStats() {
    return this.lifecycle.stats();
  }

  /** Send the cohort's founder email to the calling admin's own inbox. */
  @Post('lifecycle/test-send')
  sendLifecycleTest(
    @CurrentUser('id') userId: string,
    @Body('cohort') cohort: string,
  ) {
    if (!isDormantCohort(cohort)) {
      throw new BadRequestException(
        'cohort must be "never-activated" or "went-quiet"',
      );
    }
    return this.lifecycle.sendPreviewTo(userId, cohort);
  }

  @Get('users/:id')
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Patch('users/:id/subscription')
  updateUserSubscription(
    @Param('id') id: string,
    @Body('planSlug') planSlug: string,
  ) {
    return this.adminService.updateUserSubscription(id, planSlug);
  }

  @Post('users/:id/credits')
  adjustCredits(
    @Param('id') id: string,
    @Body('amount') amount: number,
    @Body('description') description: string,
  ) {
    return this.adminService.adjustCredits(id, amount, description);
  }

  @Post('users/:id/pro-days')
  grantProDays(
    @Param('id') id: string,
    @Body('days') days: number,
    @Body('note') note?: string,
  ) {
    return this.adminService.grantProDays(id, days, note);
  }

  @Patch('users/:id/admin')
  toggleAdmin(@Param('id') id: string, @Body('isAdmin') isAdmin: boolean) {
    return this.adminService.toggleAdmin(id, isAdmin);
  }

  // ─── Subscriptions ────────────────────────────────────────────────

  @Get('subscriptions')
  getSubscriptions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('plan') planFilter?: string,
    @Query('status') statusFilter?: string,
  ) {
    return this.adminService.getSubscriptions({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      planFilter,
      statusFilter,
    });
  }

  // ─── AI Cost ──────────────────────────────────────────────────────

  @Get('ai-cost')
  getAICost(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getAICost({ startDate, endDate });
  }

  // ─── AI Usage: Per-user & per-feature ─────────────────────────────

  @Get('ai-usage/top-users')
  getTopAiUsers(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getTopAiUsers({
      startDate,
      endDate,
      limit: limit ? +limit : undefined,
    });
  }

  @Get('ai-usage/by-feature')
  getAiUsageByFeature(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getAiUsageByFeature({ startDate, endDate });
  }

  @Get('users/:id/ai-usage')
  getUserAiUsage(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getUserAiUsage(id, { startDate, endDate });
  }

  // ─── Content: Templates ───────────────────────────────────────────

  @Get('templates')
  getTemplates() {
    return this.adminService.getTemplates();
  }

  @Patch('templates/:id')
  updateTemplate(
    @Param('id') id: string,
    @Body()
    data: { isPublic?: boolean; isFeatured?: boolean; category?: string },
  ) {
    return this.adminService.updateTemplate(id, data);
  }

  // ─── Content: Interview Questions ─────────────────────────────────

  @Get('questions')
  getQuestions() {
    return this.adminService.getQuestions();
  }

  @Patch('questions/:id')
  updateQuestion(
    @Param('id') id: string,
    @Body() data: { isActive?: boolean; difficulty?: string },
  ) {
    return this.adminService.updateQuestion(id, data);
  }

  // ─── Content: Learn Topics ─────────────────────────────────────────

  @Get('learn-topics')
  getLearnTopics(
    @Query('category') category?: string,
    @Query('level') level?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getLearnTopics({
      category,
      level,
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
    });
  }

  @Post('learn-topics')
  createLearnTopic(
    @Body()
    data: {
      slug: string;
      title: string;
      description: string;
      category: string;
      level: string;
      order: number;
      estimatedMinutes: number;
      learningObjectives: string[];
    },
  ) {
    return this.adminService.createLearnTopic(data);
  }

  @Patch('learn-topics/:id')
  updateLearnTopic(
    @Param('id') id: string,
    @Body()
    data: {
      title?: string;
      description?: string;
      category?: string;
      level?: string;
      order?: number;
      estimatedMinutes?: number;
      learningObjectives?: string[];
      isActive?: boolean;
    },
  ) {
    return this.adminService.updateLearnTopic(id, data);
  }

  @Delete('learn-topics/:id')
  deleteLearnTopic(@Param('id') id: string) {
    return this.adminService.deleteLearnTopic(id);
  }

  // ─── Content: Category Config ──────────────────────────────────────

  @Get('category-configs')
  getCategoryConfigs() {
    return this.adminService.getCategoryConfigs();
  }

  @Patch('category-configs/:slug')
  updateCategoryConfig(
    @Param('slug') slug: string,
    @Body() data: { isHidden?: boolean; isFree?: boolean; sortOrder?: number },
  ) {
    return this.adminService.updateCategoryConfig(slug, data);
  }

  // ─── Content: Gallery ─────────────────────────────────────────────

  @Get('gallery')
  getGallery(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getGallery({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
    });
  }

  @Delete('gallery/:id')
  deleteGalleryDesign(@Param('id') id: string) {
    return this.adminService.deleteGalleryDesign(id);
  }

  // ─── Activity ─────────────────────────────────────────────────────

  @Get('activity')
  getActivity(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getActivity({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
    });
  }

  // ─── Contact Inquiries ────────────────────────────────────────────

  @Get('contact-inquiries')
  getContactInquiries(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('source') source?: string,
  ) {
    return this.contactService.getInquiries(
      page ? +page : 1,
      limit ? +limit : 20,
      status,
      source,
    );
  }

  @Patch('contact-inquiries/:id/status')
  updateContactInquiryStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.contactService.updateStatus(id, status);
  }

  // ─── Enterprise Accounts ──────────────────────────────────────────

  @Get('enterprises')
  listEnterprises(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.listEnterprises({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status,
    });
  }

  @Get('enterprises/:id')
  getEnterprise(@Param('id') id: string) {
    return this.adminService.getEnterprise(id);
  }

  @Get('enterprises/:id/usage')
  getEnterpriseUsage(@Param('id') id: string) {
    return this.adminService.getEnterpriseUsage(id);
  }

  @Post('enterprises')
  provisionEnterprise(
    @Body()
    data: {
      name: string;
      contactName: string;
      contactEmail: string;
      maxSeats: number;
      creditsPerSeat: number;
      billingCycle: string;
      contractStartDate: string;
      contractEndDate?: string;
      notes?: string;
      inquiryId?: string;
    },
  ) {
    return this.adminService.provisionEnterprise(data);
  }

  @Patch('enterprises/:id')
  updateEnterprise(
    @Param('id') id: string,
    @Body()
    data: {
      name?: string;
      maxSeats?: number;
      creditsPerSeat?: number;
      billingCycle?: string;
      contractEndDate?: string | null;
      status?: string;
      notes?: string;
    },
  ) {
    return this.adminService.updateEnterprise(id, data);
  }

  @Post('enterprises/:id/credits')
  adjustEnterpriseCredits(
    @Param('id') id: string,
    @Body() data: { amount: number; description: string; applyToAll: boolean },
  ) {
    return this.adminService.adjustEnterpriseCredits(id, data);
  }

  // ─── Bulk User Management ──────────────────────────────────────────

  @Post('bulk-invite')
  bulkInvite(@Body() body: { emails: string[]; teamId?: string }) {
    return this.adminService.bulkInviteUsers(body.emails, body.teamId);
  }

  @Post('bulk-credits')
  bulkCredits(
    @Body() body: { userIds: string[]; amount: number; reason: string },
  ) {
    return this.adminService.bulkAdjustCredits(
      body.userIds,
      body.amount,
      body.reason,
    );
  }

  // ─── Feature Flags ──────────────────────────────────────────────────

  @Get('feature-flags')
  getFeatureFlags() {
    return this.featureFlagService.getAll();
  }

  @Patch('feature-flags/:key')
  updateFeatureFlag(
    @Param('key') key: string,
    @Body() body: { enabled: boolean },
  ) {
    return this.featureFlagService.update(key, body.enabled);
  }

  // ─── AI Health (provider availability + free-tier budget) ───────────
  // At-a-glance readout for "is Claude out of credit?": the circuit-breaker /
  // kill-switch state and the free-tier live-AI spend vs budget. `getStatus()`
  // exists on the budget service but was previously unexposed.
  @Get('ai-health')
  async getAiHealth() {
    const [availability, budget] = await Promise.all([
      Promise.resolve(this.aiService.getAvailabilityStatus()),
      this.freeTierBudget.getStatus(),
    ]);
    return { availability, freeTierBudget: budget };
  }

  // ─── Plan Capabilities (per-plan feature matrix) ────────────────────

  @Get('plan-capabilities')
  getPlanCapabilities() {
    return this.planCapabilityService.getMatrix();
  }

  @Patch('plan-capabilities')
  async updatePlanCapability(
    @CurrentUser('id') adminId: string,
    @Body()
    body: { planSlug: string; capabilityKey: string; enabled: boolean },
  ) {
    const row = await this.planCapabilityService.update(
      body.planSlug,
      body.capabilityKey,
      body.enabled,
    );
    runInBackground(
      this.auditService.log({
        userId: adminId,
        action: 'admin.update_plan_capability',
        resource: 'plan-capability',
        resourceId: `${body.planSlug}:${body.capabilityKey}`,
        metadata: {
          planSlug: body.planSlug,
          capabilityKey: body.capabilityKey,
          enabled: body.enabled,
        },
      }),
      'audit.update_plan_capability',
    );
    return row;
  }

  // ─── User Ban/Block ──────────────────────────────────────────────────

  @Patch('users/:id/ban')
  toggleBan(
    @Param('id') id: string,
    @Body() body: { isBanned: boolean; reason?: string },
  ) {
    return this.adminService.toggleBan(id, body.isBanned, body.reason);
  }

  // ─── Anti-abuse ──────────────────────────────────────────────────

  // Clear a durable free-tier tombstone by email (support/appeal). Restores a
  // fresh free tier for a returning legitimate user.
  @Post('entitlements/clear')
  clearEntitlement(
    @CurrentUser('id') adminId: string,
    @Body('email') email: string,
  ) {
    return this.adminService.clearFreeTierEntitlement(email, adminId);
  }

  // Abuse monitoring: repeat deleters, signup-farming IPs, rejected referrals.
  @Get('abuse-signals')
  getAbuseSignals() {
    return this.adminService.getAbuseSignals();
  }

  // ─── Learn AI Cache ──────────────────────────────────────────────────

  @Get('learn-cache/stats')
  async getLearnCacheStats() {
    const overall = await this.learnCache.getOverallStats();
    // Top topics by hits
    const topContexts = await this.prisma.learnConversationContext.findMany({
      orderBy: { totalHits: 'desc' },
      take: 20,
      select: {
        id: true,
        topicSlug: true,
        level: true,
        language: true,
        difficulty: true,
        isDeepDive: true,
        isGeneratedTopic: true,
        totalNodes: true,
        totalHits: true,
        createdAt: true,
      },
    });
    return { ...overall, topContexts };
  }

  @Get('learn-cache/topic/:slug')
  async getLearnCacheTopicStats(@Param('slug') slug: string) {
    return this.learnCache.getStatsForTopic(slug);
  }

  @Get('learn-cache/nodes/:id')
  async getLearnCacheNode(@Param('id') id: string) {
    const node = await this.prisma.learnConversationNode.findUnique({
      where: { id },
      include: { context: true },
    });
    return node;
  }

  @Post('learn-cache/invalidate')
  async invalidateLearnCache(
    @Body()
    body: {
      scope: CacheInvalidationScope;
      value?: string;
      reason?: string;
      invalidatedBy?: string;
    },
  ) {
    const rows = await this.learnCache.invalidate({
      scope: body.scope,
      value: body.value,
      reason: body.reason,
      invalidatedBy: body.invalidatedBy ?? 'admin',
    });
    return { rowsAffected: rows };
  }

  @Delete('learn-cache/nodes/:id')
  async deleteLearnCacheNode(@Param('id') id: string) {
    const rows = await this.learnCache.invalidate({
      scope: 'NODE',
      value: id,
      reason: 'manual node delete via admin',
      invalidatedBy: 'admin',
    });
    return { rowsAffected: rows };
  }

  // ─── Dashboard (timeseries + movers) ─────────────────────────────────

  @Get('dashboard/series')
  dashboardSeries(@Query('period') period?: string) {
    return this.analytics.dashboardSeries(parsePeriod(period));
  }

  @Get('dashboard/movers')
  dashboardMovers(
    @Query('period') period?: string,
    @Query('limit') limit?: string,
  ) {
    return this.analytics.dashboardMovers(
      parsePeriod(period),
      limit ? +limit : 5,
    );
  }

  @Get('dashboard/recent-actions')
  recentAdminActions(@Query('limit') limit?: string) {
    return this.analytics.recentAdminActions(limit ? +limit : 10);
  }

  // ─── User Activity Analytics (first-party) ──────────────────────────

  @Get('user-activity')
  userActivity(@Query('period') period?: string) {
    return this.activityAnalytics.overview(parsePeriod(period));
  }

  @Get('user-activity/feed')
  userActivityFeed(
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.activityAnalytics.feed({
      limit: limit ? +limit : 20,
      cursor,
    });
  }

  // ─── Sessions Analytics ──────────────────────────────────────────────

  @Get('sessions/analytics')
  sessionsAnalytics(@Query('period') period?: string) {
    return this.analytics.sessionsAnalytics(parsePeriod(period));
  }

  @Get('sessions')
  listSessions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('mode') mode?: string,
    @Query('status') status?: string,
    @Query('userId') userId?: string,
    @Query('search') search?: string,
  ) {
    return this.analytics.listSessions({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      mode,
      status,
      userId,
      search,
    });
  }

  // ─── Learn Analytics ─────────────────────────────────────────────────

  @Get('learn/analytics')
  learnAnalytics(@Query('period') period?: string) {
    return this.analytics.learnAnalytics(parsePeriod(period));
  }

  // ─── Interview Analytics ─────────────────────────────────────────────

  @Get('interview/analytics')
  interviewAnalytics(@Query('period') period?: string) {
    return this.analytics.interviewAnalytics(parsePeriod(period));
  }

  // ─── Teams ────────────────────────────────────────────────────────────

  @Get('teams')
  listTeams(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.analytics.listTeams({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      search,
    });
  }

  @Get('teams/:id')
  getTeamDetail(@Param('id') id: string) {
    return this.analytics.getTeamDetail(id);
  }

  // ─── Screening Pipeline ─────────────────────────────────────────────

  @Get('screening/overview')
  screeningOverview(@Query('period') period?: string) {
    return this.analytics.screeningOverview(parsePeriod(period));
  }

  @Get('screening/batches/:id')
  getScreeningBatch(@Param('id') id: string) {
    return this.analytics.getScreeningBatchDetail(id);
  }

  // ─── Integrations: Webhooks & API Keys ─────────────────────────────

  @Get('integrations/webhooks')
  webhooks() {
    return this.analytics.webhooksOverview();
  }

  @Patch('integrations/webhooks/:id')
  toggleWebhook(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.analytics.toggleWebhookEndpoint(id, isActive);
  }

  @Get('integrations/api-keys')
  apiKeys() {
    return this.analytics.apiKeysOverview();
  }

  @Patch('integrations/api-keys/:id/revoke')
  revokeApiKey(@Param('id') id: string) {
    return this.analytics.revokeApiKey(id);
  }

  // ─── System Health ──────────────────────────────────────────────────

  @Get('health')
  health() {
    return this.analytics.health();
  }
}
