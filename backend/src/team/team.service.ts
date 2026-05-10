import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { UploadService } from '../upload/upload.service';
import { ConfigService } from '@nestjs/config';
import { runInBackground } from '../common/utils/run-in-background';
import { TeamRole, DecisionStatus, ReviewStatus, Prisma } from '@prisma/client';

@Injectable()
export class TeamService {
  private readonly logger = new Logger(TeamService.name);
  private readonly frontendUrl: string;

  constructor(
    private prisma: PrismaService,
    private planLimitService: PlanLimitService,
    private mailService: MailService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private uploadService: UploadService,
    private configService: ConfigService,
  ) {
    this.frontendUrl = this.configService.get(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
  }

  // ─── Team CRUD ─────────────────────────────────────────────────────

  async createTeam(userId: string, name: string, description?: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'sharedWorkspace');

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);

    // Ensure unique slug
    const existing = await this.prisma.team.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now().toString(36)}` : slug;

    const team = await this.prisma.team.create({
      data: {
        name,
        slug: finalSlug,
        description,
        ownerId: userId,
        members: {
          create: { userId, role: TeamRole.OWNER },
        },
      },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    this.logger.log(`Team "${name}" created by user ${userId}`);

    // Send the owner an email with the invitation link to invite teammates
    const owner = team.members.find((m) => m.userId === userId)?.user;
    if (owner) {
      const inviteLink = `${this.frontendUrl}/teams/join/${team.inviteCode}`;
      runInBackground(
        this.mailService.sendTeamInviteEmail(
          owner.email,
          owner.name,
          name,
          inviteLink,
        ),
        'mail.sendTeamInviteEmail',
        { logger: this.logger },
      );
    }

    return team;
  }

  async getMyTeams(userId: string) {
    return this.prisma.team.findMany({
      where: { members: { some: { userId } } },
      include: {
        _count: { select: { members: true, sessions: true, decisions: true } },
        owner: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTeam(teamId: string, userId: string) {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
          orderBy: { joinedAt: 'asc' },
        },
        owner: { select: { id: true, name: true, email: true } },
        enterprise: {
          select: {
            id: true,
            name: true,
            status: true,
            creditsPerSeat: true,
            maxSeats: true,
          },
        },
        _count: { select: { sessions: true, decisions: true } },
      },
    });

    if (!team) throw new NotFoundException('Team not found');
    await this.assertMember(teamId, userId);
    return team;
  }

  async deleteTeam(teamId: string, userId: string) {
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Team not found');
    if (team.ownerId !== userId)
      throw new ForbiddenException('Only the team owner can delete it');

    await this.prisma.team.delete({ where: { id: teamId } });
    this.logger.log(`Team ${teamId} deleted by owner ${userId}`);
    return { message: 'Team deleted' };
  }

  // ─── Invites ───────────────────────────────────────────────────────

  async getInviteLink(teamId: string, userId: string) {
    await this.assertMember(teamId, userId, [TeamRole.OWNER, TeamRole.ADMIN]);
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { inviteCode: true, slug: true },
    });
    if (!team) throw new NotFoundException('Team not found');
    return { inviteCode: team.inviteCode, slug: team.slug };
  }

  async joinByInvite(inviteCode: string, userId: string) {
    const team = await this.prisma.team.findUnique({
      where: { inviteCode },
      select: { id: true, name: true, ownerId: true },
    });
    if (!team) throw new NotFoundException('Invalid invite code');

    // Check if already a member
    const existing = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: team.id, userId } },
    });
    if (existing) throw new ConflictException('Already a member of this team');

    // Enforce seat limit based on team owner's plan
    await this.planLimitService.checkTeamSeatLimit(team.id, team.ownerId);

    await this.prisma.teamMember.create({
      data: { teamId: team.id, userId, role: TeamRole.MEMBER },
    });

    this.logger.log(`User ${userId} joined team "${team.name}" via invite`);
    await this.logActivity(team.id, userId, 'member_joined', undefined, {
      teamName: team.name,
    });

    // For enterprise teams, allocate per-seat credits and subscription to the new member
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { teamId: team.id },
      select: {
        creditsPerSeat: true,
        status: true,
        name: true,
        contractEndDate: true,
        contractStartDate: true,
      },
    });
    if (enterprise?.status === 'active' && enterprise.creditsPerSeat > 0) {
      // Transfer credits from enterprise owner to new member
      await this.creditsService.transferCredits(
        team.ownerId,
        userId,
        enterprise.creditsPerSeat,
        `Enterprise seat allocation (${enterprise.name})`,
        { reason: 'enterprise_seat_allocation', enterprise: enterprise.name },
      );

      // Give the member an enterprise subscription so plan checks pass
      await this.prisma.subscription.upsert({
        where: { userId },
        update: {
          planSlug: 'enterprise',
          status: 'ACTIVE',
          creditsPerPeriod: enterprise.creditsPerSeat,
          currentPeriodStart: enterprise.contractStartDate,
          currentPeriodEnd:
            enterprise.contractEndDate ?? new Date('2099-12-31'),
        },
        create: {
          userId,
          planSlug: 'enterprise',
          status: 'ACTIVE',
          lemonSqueezySubscriptionId: `ent_member_${Date.now()}`,
          lemonSqueezyCustomerId: `ent_cust_${Date.now()}`,
          billingCycle: 'ANNUAL',
          creditsPerPeriod: enterprise.creditsPerSeat,
          currentPeriodStart: enterprise.contractStartDate,
          currentPeriodEnd:
            enterprise.contractEndDate ?? new Date('2099-12-31'),
        },
      });

      this.logger.log(
        `Transferred ${enterprise.creditsPerSeat} credits from owner ${team.ownerId} to user ${userId} — enterprise "${enterprise.name}"`,
      );
    }

    // Notify team owner that a new member joined
    const [newMember, owner] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { name: true },
      }),
      this.prisma.user.findUnique({
        where: { id: team.ownerId },
        select: { email: true, name: true },
      }),
    ]);
    if (owner && newMember) {
      runInBackground(
        this.mailService.sendTeamMemberJoinedEmail(
          owner.email,
          newMember.name,
          team.name,
        ),
        'mail.sendTeamMemberJoinedEmail',
        { logger: this.logger },
      );
    }

    return { teamId: team.id, teamName: team.name };
  }

  /**
   * Retroactively allocate enterprise credits to existing members
   * who joined before the credit allocation feature was deployed.
   */
  async syncEnterpriseCredits(teamId: string, requesterId: string) {
    await this.assertMember(teamId, requesterId, [
      TeamRole.OWNER,
      TeamRole.ADMIN,
    ]);

    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { teamId },
      select: {
        creditsPerSeat: true,
        status: true,
        name: true,
        contractStartDate: true,
        contractEndDate: true,
      },
    });
    if (!enterprise || enterprise.status !== 'active') {
      throw new BadRequestException(
        'No active enterprise account for this team',
      );
    }
    if (enterprise.creditsPerSeat <= 0) {
      throw new BadRequestException(
        'Enterprise has no per-seat credit allocation',
      );
    }

    // Get all team members (excluding owner)
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { ownerId: true },
    });
    if (!team) throw new NotFoundException('Team not found');

    const members = await this.prisma.teamMember.findMany({
      where: { teamId, userId: { not: team.ownerId } },
      select: { userId: true },
    });

    let allocated = 0;
    for (const member of members) {
      // Check if this member already has an enterprise subscription
      const existingSub = await this.prisma.subscription.findUnique({
        where: { userId: member.userId },
        select: { planSlug: true },
      });
      if (existingSub?.planSlug === 'enterprise') {
        continue; // Already allocated
      }

      // Transfer credits from enterprise owner to member
      await this.creditsService.transferCredits(
        team.ownerId,
        member.userId,
        enterprise.creditsPerSeat,
        `Enterprise seat allocation (${enterprise.name}) — retroactive sync`,
        {
          reason: 'enterprise_seat_allocation_sync',
          enterprise: enterprise.name,
        },
      );

      // Create/update enterprise subscription
      await this.prisma.subscription.upsert({
        where: { userId: member.userId },
        update: {
          planSlug: 'enterprise',
          status: 'ACTIVE',
          creditsPerPeriod: enterprise.creditsPerSeat,
          currentPeriodStart: enterprise.contractStartDate,
          currentPeriodEnd:
            enterprise.contractEndDate ?? new Date('2099-12-31'),
        },
        create: {
          userId: member.userId,
          planSlug: 'enterprise',
          status: 'ACTIVE',
          lemonSqueezySubscriptionId: `ent_member_${Date.now()}`,
          lemonSqueezyCustomerId: `ent_cust_${Date.now()}`,
          billingCycle: 'ANNUAL',
          creditsPerPeriod: enterprise.creditsPerSeat,
          currentPeriodStart: enterprise.contractStartDate,
          currentPeriodEnd:
            enterprise.contractEndDate ?? new Date('2099-12-31'),
        },
      });

      allocated++;
      this.logger.log(
        `Retroactively allocated ${enterprise.creditsPerSeat} credits to user ${member.userId} from enterprise "${enterprise.name}"`,
      );
    }

    return {
      allocated,
      total: members.length,
      creditsPerSeat: enterprise.creditsPerSeat,
    };
  }

  async removeMember(
    teamId: string,
    targetUserId: string,
    requesterId: string,
  ) {
    await this.assertMember(teamId, requesterId, [
      TeamRole.OWNER,
      TeamRole.ADMIN,
    ]);
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (team?.ownerId === targetUserId)
      throw new ForbiddenException('Cannot remove the team owner');

    await this.prisma.teamMember.delete({
      where: { teamId_userId: { teamId, userId: targetUserId } },
    });

    // Notify removed member
    const [removedUser, removedTeam] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: targetUserId },
        select: { email: true, name: true },
      }),
      this.prisma.team.findUnique({
        where: { id: teamId },
        select: { name: true },
      }),
    ]);
    if (removedUser && removedTeam) {
      runInBackground(
        this.mailService.sendMemberRemovedEmail(
          removedUser.email,
          removedUser.name,
          removedTeam.name,
        ),
        'mail.sendMemberRemovedEmail',
        { logger: this.logger },
      );
    }

    return { message: 'Member removed' };
  }

  // ─── Shared Sessions ──────────────────────────────────────────────

  async shareSession(teamId: string, sessionId: string, userId: string) {
    await this.assertMember(teamId, userId);
    await this.planLimitService.checkFeatureAccess(userId, 'sharedWorkspace');

    // Verify user owns the session
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
    });
    if (!session || session.userId !== userId)
      throw new ForbiddenException('You can only share your own sessions');

    const existing = await this.prisma.teamSession.findUnique({
      where: { teamId_sessionId: { teamId, sessionId } },
    });
    if (existing)
      throw new ConflictException('Session already shared with this team');

    await this.prisma.teamSession.create({
      data: { teamId, sessionId, sharedBy: userId },
    });

    await this.logActivity(teamId, userId, 'shared_design', sessionId, {
      title: session.title,
    });

    // Notify team members about shared design (non-blocking)
    const [sharer, teamMembers] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { name: true },
      }),
      this.prisma.teamMember.findMany({
        where: { teamId, userId: { not: userId } },
        include: { user: { select: { email: true } } },
      }),
    ]);
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { name: true },
    });
    if (sharer && team) {
      for (const member of teamMembers) {
        runInBackground(
          this.mailService.sendDesignSharedEmail(
            member.user.email,
            sharer.name,
            session.title,
            team.name,
          ),
          'mail.sendDesignSharedEmail',
          { logger: this.logger },
        );
      }
    }

    return { message: 'Session shared with team' };
  }

  async getTeamSessions(teamId: string, userId: string) {
    await this.assertMember(teamId, userId);

    return this.prisma.teamSession.findMany({
      where: { teamId },
      include: {
        session: {
          include: {
            user: { select: { name: true } },
            design: { select: { id: true, summary: true } },
            _count: { select: { messages: true, comments: true } },
          },
        },
      },
      orderBy: { sharedAt: 'desc' },
    });
  }

  // ─── Comments ──────────────────────────────────────────────────────

  async addComment(
    sessionId: string,
    userId: string,
    content: string,
    parentId?: string,
  ) {
    // Ensure the user can access this session (own or via team)
    const canAccess = await this.canAccessSession(sessionId, userId);
    if (!canAccess) throw new ForbiddenException('Access denied');

    const comment = await this.prisma.designComment.create({
      data: { sessionId, userId, content, parentId },
      include: { user: { select: { id: true, name: true } } },
    });

    // Notify session owner about the new comment
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true, title: true },
    });
    if (session && session.userId !== userId) {
      const sessionOwner = await this.prisma.user.findUnique({
        where: { id: session.userId },
        select: { email: true, name: true },
      });
      if (sessionOwner) {
        runInBackground(
          this.mailService.sendCommentNotificationEmail(
            sessionOwner.email,
            comment.user.name,
            session.title,
            content.substring(0, 200),
          ),
          'mail.sendCommentNotificationEmail',
          { logger: this.logger },
        );
      }
    }

    return comment;
  }

  async getComments(sessionId: string, userId: string) {
    const canAccess = await this.canAccessSession(sessionId, userId);
    if (!canAccess) throw new ForbiddenException('Access denied');

    return this.prisma.designComment.findMany({
      where: { sessionId, parentId: null },
      include: {
        user: { select: { id: true, name: true } },
        replies: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.designComment.findUnique({
      where: { id: commentId },
    });
    if (!comment || comment.userId !== userId)
      throw new ForbiddenException('Access denied');
    await this.prisma.designComment.delete({ where: { id: commentId } });
    return { message: 'Comment deleted' };
  }

  // ─── Architecture Decisions ────────────────────────────────────────

  async createDecision(
    teamId: string,
    userId: string,
    data: {
      title: string;
      context: string;
      decision: string;
      alternatives: string[];
      consequences: string[];
      sessionId?: string;
    },
  ) {
    await this.assertMember(teamId, userId);
    await this.planLimitService.checkFeatureAccess(userId, 'adrLog');

    return this.prisma.architectureDecision.create({
      data: {
        teamId,
        authorId: userId,
        title: data.title,
        context: data.context,
        decision: data.decision,
        alternatives: data.alternatives,
        consequences: data.consequences,
        sessionId: data.sessionId,
        status: DecisionStatus.PROPOSED,
      },
    });
  }

  async createDecisionFromSession(
    teamId: string,
    userId: string,
    sessionId: string,
  ) {
    await this.assertMember(teamId, userId);
    await this.planLimitService.checkFeatureAccess(userId, 'adrLog');

    // Fetch session messages
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: {
        title: true,
        messages: {
          orderBy: { createdAt: 'asc' },
          select: { role: true, content: true },
        },
      },
    });
    if (!session) throw new NotFoundException('Session not found');

    // Build conversation summary for AI extraction (limit to last ~6000 chars)
    const convo = session.messages
      .map((m) => `${m.role === 'USER' ? 'User' : 'AI'}: ${m.content}`)
      .join('\n\n');
    const truncated = convo.length > 6000 ? convo.slice(-6000) : convo;

    const prompt = `You are an expert at extracting Architecture Decision Records from conversations.

Given this conversation about "${session.title}", extract a structured ADR.

Conversation:
${truncated}

Return ONLY valid JSON:
\`\`\`json
{
  "title": "concise decision title",
  "context": "why this decision was needed (2-3 sentences)",
  "decision": "what was decided and why (2-4 sentences)",
  "alternatives": ["alternative 1 that was considered", "alternative 2", "alternative 3"],
  "consequences": ["consequence 1", "consequence 2", "consequence 3"]
}
\`\`\``;

    await this.creditsService.checkBalance(userId);

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 1500,
    });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'adr_extraction',
        sessionId,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let adr: {
      title?: string;
      context?: string;
      decision?: string;
      alternatives?: string[];
      consequences?: string[];
    } = {};
    try {
      const jsonMatch =
        text.match(/```json\n?([\s\S]*?)\n?```/) || text.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : text;
      adr = JSON.parse(jsonStr) as typeof adr;
    } catch {
      throw new BadRequestException('Failed to extract ADR from conversation');
    }

    return this.prisma.architectureDecision.create({
      data: {
        teamId,
        authorId: userId,
        title: adr.title || session.title,
        context: adr.context || '',
        decision: adr.decision || '',
        alternatives: adr.alternatives || [],
        consequences: adr.consequences || [],
        sessionId,
        status: DecisionStatus.PROPOSED,
      },
    });
  }

  async getDecisions(teamId: string, userId: string) {
    await this.assertMember(teamId, userId);

    return this.prisma.architectureDecision.findMany({
      where: { teamId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateDecisionStatus(
    decisionId: string,
    userId: string,
    status: DecisionStatus,
  ) {
    const decision = await this.prisma.architectureDecision.findUnique({
      where: { id: decisionId },
      include: { team: true },
    });
    if (!decision) throw new NotFoundException('Decision not found');
    await this.assertMember(decision.teamId, userId, [
      TeamRole.OWNER,
      TeamRole.ADMIN,
    ]);

    return this.prisma.architectureDecision.update({
      where: { id: decisionId },
      data: { status },
    });
  }

  // ─── Review Workflow ────────────────────────────────────────────────

  async requestReview(teamId: string, sessionId: string, userId: string) {
    await this.assertMember(teamId, userId);
    const ts = await this.prisma.teamSession.findUnique({
      where: { teamId_sessionId: { teamId, sessionId } },
      include: { session: { select: { title: true } } },
    });
    if (!ts) throw new NotFoundException('Shared session not found');

    const updated = await this.prisma.teamSession.update({
      where: { id: ts.id },
      data: { reviewStatus: ReviewStatus.PENDING_REVIEW },
    });

    await this.logActivity(teamId, userId, 'review_requested', sessionId, {
      title: ts.session.title,
    });
    return updated;
  }

  async updateReviewStatus(
    teamId: string,
    sessionId: string,
    userId: string,
    status: ReviewStatus,
  ) {
    await this.assertMember(teamId, userId, [TeamRole.OWNER, TeamRole.ADMIN]);
    const ts = await this.prisma.teamSession.findUnique({
      where: { teamId_sessionId: { teamId, sessionId } },
      include: { session: { select: { title: true } } },
    });
    if (!ts) throw new NotFoundException('Shared session not found');

    const updated = await this.prisma.teamSession.update({
      where: { id: ts.id },
      data: { reviewStatus: status },
    });

    const actionMap: Record<string, string> = {
      APPROVED: 'approved',
      CHANGES_REQUESTED: 'changes_requested',
      IN_REVIEW: 'in_review',
    };
    await this.logActivity(
      teamId,
      userId,
      actionMap[status] || 'review_updated',
      sessionId,
      { title: ts.session.title, status },
    );

    // Notify session owner about review status change
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });
    if (session && session.userId !== userId) {
      const [sessionOwner, reviewer] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: session.userId },
          select: { email: true, name: true },
        }),
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true },
        }),
      ]);
      if (sessionOwner && reviewer) {
        runInBackground(
          this.mailService.sendReviewStatusEmail(
            sessionOwner.email,
            sessionOwner.name,
            ts.session.title,
            status,
            reviewer.name,
          ),
          'mail.sendReviewStatusEmail',
          { logger: this.logger },
        );
      }
    }

    return updated;
  }

  // ─── Role Management ──────────────────────────────────────────────

  async updateMemberRole(
    teamId: string,
    targetUserId: string,
    requesterId: string,
    role: TeamRole,
  ) {
    await this.assertMember(teamId, requesterId, [TeamRole.OWNER]);
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (team?.ownerId === targetUserId)
      throw new ForbiddenException('Cannot change the owner role');
    if (role === TeamRole.OWNER)
      throw new ForbiddenException('Cannot assign OWNER role');

    return this.prisma.teamMember.update({
      where: { teamId_userId: { teamId, userId: targetUserId } },
      data: { role },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async leaveTeam(teamId: string, userId: string) {
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Team not found');
    if (team.ownerId === userId)
      throw new ForbiddenException(
        'Owner cannot leave. Transfer ownership or delete the team.',
      );

    await this.prisma.teamMember.delete({
      where: { teamId_userId: { teamId, userId } },
    });
    return { message: 'Left team successfully' };
  }

  // ─── Edit / Update ADR ────────────────────────────────────────────

  async updateDecision(
    decisionId: string,
    userId: string,
    data: {
      title?: string;
      context?: string;
      decision?: string;
      alternatives?: string[];
      consequences?: string[];
      sessionId?: string | null;
    },
  ) {
    const existing = await this.prisma.architectureDecision.findUnique({
      where: { id: decisionId },
    });
    if (!existing) throw new NotFoundException('Decision not found');
    if (existing.authorId !== userId)
      throw new ForbiddenException('Only the author can edit');

    return this.prisma.architectureDecision.update({
      where: { id: decisionId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.context !== undefined && { context: data.context }),
        ...(data.decision !== undefined && { decision: data.decision }),
        ...(data.alternatives !== undefined && {
          alternatives: data.alternatives,
        }),
        ...(data.consequences !== undefined && {
          consequences: data.consequences,
        }),
        ...(data.sessionId !== undefined && { sessionId: data.sessionId }),
      },
    });
  }

  // ─── Team Settings ────────────────────────────────────────────────

  async getTeamSettings(teamId: string, userId: string) {
    await this.assertMember(teamId, userId);
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { settings: true },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team.settings ?? {};
  }

  async updateTeamSettings(
    teamId: string,
    userId: string,
    settings: Record<string, unknown>,
  ) {
    await this.assertMember(teamId, userId, [TeamRole.OWNER, TeamRole.ADMIN]);
    const team = await this.prisma.team.update({
      where: { id: teamId },
      data: { settings: settings as object },
      select: { id: true, settings: true },
    });
    this.logger.log(`Team ${teamId} settings updated by ${userId}`);
    return team;
  }

  // ─── Activity Feed ────────────────────────────────────────────────

  async logActivity(
    teamId: string,
    userId: string,
    action: string,
    targetId?: string,
    metadata?: Record<string, unknown>,
  ) {
    try {
      await this.prisma.teamActivityLog.create({
        data: {
          teamId,
          userId,
          action,
          targetId,
          metadata: metadata as unknown as Prisma.InputJsonValue,
        },
      });
    } catch {
      this.logger.warn(`Failed to log activity: ${action} for team ${teamId}`);
    }
  }

  async getActivityFeed(teamId: string, userId: string, limit = 30) {
    await this.assertMember(teamId, userId);
    return this.prisma.teamActivityLog.findMany({
      where: { teamId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  // ─── Analytics ──────────────────────────────────────────────────────

  async getTeamAnalytics(teamId: string, userId: string) {
    await this.assertMember(teamId, userId, [TeamRole.OWNER, TeamRole.ADMIN]);

    const members = await this.prisma.teamMember.findMany({
      where: { teamId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    const memberIds = members.map((m) => m.userId);

    // Sessions created by team members
    const totalSessions = await this.prisma.designSession.count({
      where: { userId: { in: memberIds } },
    });

    // Sessions by mode
    const sessionsByMode = await this.prisma.designSession.groupBy({
      by: ['mode'],
      where: { userId: { in: memberIds } },
      _count: true,
    });

    // Total XP across learner profiles
    const xpData = await this.prisma.learnerProfile.aggregate({
      where: { userId: { in: memberIds } },
      _sum: { xp: true },
    });

    // Topics completed + enriched per-member data
    const learnerProfiles = await this.prisma.learnerProfile.findMany({
      where: { userId: { in: memberIds } },
      select: {
        userId: true,
        completedTopics: true,
        xp: true,
        category: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActivityAt: true,
      },
    });

    const totalTopicsCompleted = learnerProfiles.reduce(
      (sum, p) => sum + p.completedTopics.length,
      0,
    );

    // Active learners (activity in last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activeLearnerIds = new Set(
      learnerProfiles
        .filter(
          (p) => p.lastActivityAt && new Date(p.lastActivityAt) >= sevenDaysAgo,
        )
        .map((p) => p.userId),
    );

    // Average streak across profiles with activity
    const streaks = learnerProfiles
      .filter((p) => p.currentStreak > 0)
      .map((p) => p.currentStreak);
    const avgStreak =
      streaks.length > 0
        ? Math.round(streaks.reduce((a, b) => a + b, 0) / streaks.length)
        : 0;

    // Level hierarchy for determining highest level
    const levelOrder = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };

    // Per-member stats
    const memberStats = members.map((m) => {
      const profiles = learnerProfiles.filter((p) => p.userId === m.userId);
      const highestLevel = profiles.reduce((best, p) => {
        return (levelOrder[p.level] ?? 0) > (levelOrder[best] ?? 0)
          ? p.level
          : best;
      }, 'BEGINNER' as string);
      const maxStreak = profiles.reduce(
        (max, p) => Math.max(max, p.currentStreak),
        0,
      );
      const maxLongestStreak = profiles.reduce(
        (max, p) => Math.max(max, p.longestStreak),
        0,
      );
      const lastActive =
        profiles
          .map((p) => p.lastActivityAt)
          .filter((d): d is Date => d != null)
          .sort((a, b) => b.getTime() - a.getTime())[0] ?? null;

      return {
        userId: m.userId,
        name: m.user.name,
        role: m.role,
        totalXp: profiles.reduce((sum, p) => sum + p.xp, 0),
        topicsCompleted: profiles.reduce(
          (sum, p) => sum + p.completedTopics.length,
          0,
        ),
        categoriesActive: profiles.length,
        currentStreak: maxStreak,
        longestStreak: maxLongestStreak,
        level: highestLevel,
        lastActivityAt: lastActive?.toISOString() ?? null,
      };
    });

    // Activity in last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentSessions = await this.prisma.designSession.count({
      where: { userId: { in: memberIds }, createdAt: { gte: thirtyDaysAgo } },
    });

    return {
      teamId,
      memberCount: members.length,
      totalSessions,
      sessionsByMode: sessionsByMode.map((s) => ({
        mode: s.mode,
        count: s._count,
      })),
      totalXp: xpData._sum.xp ?? 0,
      totalTopicsCompleted,
      recentSessions,
      activeLearners: activeLearnerIds.size,
      avgStreak,
      memberStats: memberStats.sort((a, b) => b.totalXp - a.totalXp),
    };
  }

  async getMemberLearningDetails(
    teamId: string,
    targetUserId: string,
    requesterId: string,
  ) {
    // Only OWNER/ADMIN can view member learning details
    await this.assertMember(teamId, requesterId, [
      TeamRole.OWNER,
      TeamRole.ADMIN,
    ]);
    // Verify target is a team member
    await this.assertMember(teamId, targetUserId);

    // Get user info
    const user = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: { name: true, email: true },
    });
    if (!user) throw new NotFoundException('User not found');

    // Get all LearnerProfiles for this user
    const profiles = await this.prisma.learnerProfile.findMany({
      where: { userId: targetUserId },
      select: {
        category: true,
        level: true,
        xp: true,
        completedTopics: true,
        currentTopicSlug: true,
        currentStreak: true,
        longestStreak: true,
        lastActivityAt: true,
        assessmentCompleted: true,
      },
    });

    // Get total topic counts per category from DB
    const topicCounts = await this.prisma.learnTopic.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: true,
    });
    const topicCountMap = new Map(
      topicCounts.map((tc) => [tc.category, tc._count]),
    );

    // Get leaderboard entries for challenge/quiz stats
    const leaderboardEntries = await this.prisma.learnLeaderboard.findMany({
      where: { userId: targetUserId },
      select: {
        category: true,
        challengesSolved: true,
        quizAccuracy: true,
      },
    });

    const categories = profiles.map((p) => {
      const totalTopics = topicCountMap.get(p.category) ?? 0;
      const lbEntry = leaderboardEntries.find((l) => l.category === p.category);
      return {
        category: p.category,
        level: p.level,
        xp: p.xp,
        completedTopics: p.completedTopics.length,
        totalTopics,
        completionPercent:
          totalTopics > 0
            ? Math.round((p.completedTopics.length / totalTopics) * 100)
            : 0,
        currentTopicSlug: p.currentTopicSlug,
        currentStreak: p.currentStreak,
        longestStreak: p.longestStreak,
        lastActivityAt: p.lastActivityAt?.toISOString() ?? null,
        assessmentCompleted: p.assessmentCompleted,
        challengesSolved: lbEntry?.challengesSolved ?? 0,
        quizAccuracy: lbEntry?.quizAccuracy ?? 0,
      };
    });

    return {
      userId: targetUserId,
      name: user.name,
      email: user.email,
      totalXp: profiles.reduce((sum, p) => sum + p.xp, 0),
      totalTopicsCompleted: profiles.reduce(
        (sum, p) => sum + p.completedTopics.length,
        0,
      ),
      categoriesActive: profiles.length,
      categories: categories.sort((a, b) => b.xp - a.xp),
    };
  }

  // ─── Org Hierarchy ──────────────────────────────────────────────────

  async getChildTeams(teamId: string, userId: string) {
    await this.assertMember(teamId, userId);
    return this.prisma.team.findMany({
      where: { parentId: teamId },
      include: {
        _count: { select: { members: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async setParentTeam(teamId: string, parentId: string | null, userId: string) {
    // Only team owner can change hierarchy
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (!team || team.ownerId !== userId) {
      throw new ForbiddenException('Only team owner can modify hierarchy');
    }

    // Prevent circular references
    if (parentId) {
      let current: string | null = parentId;
      while (current) {
        if (current === teamId)
          throw new BadRequestException('Circular hierarchy detected');
        const parent: { parentId: string | null } | null =
          await this.prisma.team.findUnique({
            where: { id: current },
            select: { parentId: true },
          });
        current = parent?.parentId ?? null;
      }
    }

    return this.prisma.team.update({
      where: { id: teamId },
      data: { parentId },
    });
  }

  // ─── Helpers ───────────────────────────────────────────────────────

  private async assertMember(
    teamId: string,
    userId: string,
    allowedRoles?: TeamRole[],
  ) {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
    if (allowedRoles && !allowedRoles.includes(member.role)) {
      throw new ForbiddenException('Insufficient team permissions');
    }
    return member;
  }

  private async canAccessSession(
    sessionId: string,
    userId: string,
  ): Promise<boolean> {
    // Check direct ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });
    if (session?.userId === userId) return true;

    // Check team access
    const teamSession = await this.prisma.teamSession.findFirst({
      where: {
        sessionId,
        team: { members: { some: { userId } } },
      },
    });
    return !!teamSession;
  }

  // ─── Diagram Imports ──────────────────────────────────────────────

  async importDiagram(
    teamId: string,
    userId: string,
    data: {
      title: string;
      description?: string;
      imageUrl: string;
      sourceType?: string;
    },
  ) {
    await this.assertMember(teamId, userId);

    const imported = await this.prisma.teamImport.create({
      data: {
        teamId,
        title: data.title,
        description: data.description,
        imageUrl: data.imageUrl,
        sourceType: data.sourceType || 'screenshot',
        uploadedBy: userId,
      },
    });

    await this.logActivity(teamId, userId, 'import_diagram', imported.id, {
      title: data.title,
    });

    return imported;
  }

  async getImports(teamId: string, userId: string) {
    await this.assertMember(teamId, userId);

    return this.prisma.teamImport.findMany({
      where: { teamId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteImport(teamId: string, importId: string, userId: string) {
    await this.assertMember(teamId, userId, [TeamRole.OWNER, TeamRole.ADMIN]);

    const imported = await this.prisma.teamImport.findFirst({
      where: { id: importId, teamId },
    });
    if (!imported) throw new NotFoundException('Import not found');

    // Delete from S3
    if (imported.imageUrl) {
      await this.uploadService.deleteFile(imported.imageUrl);
    }

    await this.prisma.teamImport.delete({ where: { id: importId } });
    return { message: 'Import deleted' };
  }

  async analyzeImport(teamId: string, importId: string, userId: string) {
    await this.assertMember(teamId, userId);
    await this.creditsService.checkBalance(userId);

    const imported = await this.prisma.teamImport.findFirst({
      where: { id: importId, teamId },
    });
    if (!imported) throw new NotFoundException('Import not found');

    // Download image and send to AI for analysis
    const key = this.extractS3Key(imported.imageUrl);
    if (!key) throw new BadRequestException('Cannot access import image');

    const { buffer, contentType } = await this.uploadService.getFile(key);
    const base64 = buffer.toString('base64');
    const mediaType = contentType || 'image/png';

    const analysisSystemPrompt = `You are an expert system architecture analyst. Your task is to analyze architecture diagrams, system design images, screenshots, and technical visuals.

CRITICAL RULES:
- NEVER ask questions or request clarification. You must analyze whatever is visible in the image.
- NEVER say you cannot see the image or that it is unclear. Describe exactly what you see.
- If the image is not an architecture diagram (e.g., a screenshot of a UI, quiz, code, or any other content), still analyze what is visible and provide relevant technical observations.
- Provide a definitive, comprehensive analysis. This is a one-shot analysis with no opportunity for follow-up.
- Use markdown formatting with headers and bullet points.`;

    const { text, usage } = await this.aiService.chatWithCustomPrompt(
      analysisSystemPrompt,
      [
        {
          role: 'user',
          content: `Analyze this image thoroughly. Provide a comprehensive analysis covering these sections:

## Overview
What does this image represent? Describe everything visible at a high level.

## Components & Services
List every component, service, database, queue, cache, UI element, and external system visible. Explain each one's role.

## Data Flow & Communication
How does data flow between components? Identify synchronous vs asynchronous patterns, API calls, message queues, event streams.

## Technology Stack
Identify any technologies, frameworks, cloud services, or protocols visible or implied.

## Architecture Patterns
Identify architectural patterns (microservices, event-driven, CQRS, API gateway, pub/sub, load balancing, etc.).

## Strengths
What does this architecture/design do well?

## Potential Issues & Improvements
- Single points of failure
- Scalability bottlenecks
- Missing components (monitoring, logging, etc.)
- Security concerns
- Concrete suggestions for improvement

## Summary
A 2-3 sentence summary of overall quality and readiness.

Be thorough and specific. Use bullet points within each section.`,
          images: [{ base64, mediaType }],
        },
      ],
    );

    await this.prisma.teamImport.update({
      where: { id: importId },
      data: { aiAnalysis: text },
    });

    // Deduct credits for image analysis
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'team_diagram_import',
        sessionId: `import-${importId}`,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    return { analysis: text };
  }

  private extractS3Key(url: string): string | null {
    try {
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
