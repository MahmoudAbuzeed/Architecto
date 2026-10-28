import api from './api';

export const adminService = {
  // Dashboard
  getStats: () => api.get('/admin/stats').then((r) => r.data),

  // Users
  getUsers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    plan?: string;
    cohort?: string;
    sortBy?: string;
    sortOrder?: string;
  }) => api.get('/admin/users', { params }).then((r) => r.data),

  getUserDetail: (id: string) => api.get(`/admin/users/${id}`).then((r) => r.data),

  // Dormant cohorts / founder check-in emails (backend: src/lifecycle)
  exportDormantCsv: (cohort: string) =>
    api
      .get('/admin/users/dormant.csv', { params: { cohort }, responseType: 'blob' })
      .then((r) => r.data as Blob),
  getLifecycleStats: () => api.get('/admin/lifecycle/stats').then((r) => r.data),
  sendLifecycleTest: (cohort: string) =>
    api.post('/admin/lifecycle/test-send', { cohort }).then((r) => r.data as { cohort: string; sentTo: string }),

  updateUserSubscription: (id: string, planSlug: string) =>
    api.patch(`/admin/users/${id}/subscription`, { planSlug }).then((r) => r.data),

  adjustCredits: (id: string, amount: number, description: string) =>
    api.post(`/admin/users/${id}/credits`, { amount, description }).then((r) => r.data),

  // Grant time-boxed Pro access ("day pass") — the new-model way to comp a user.
  grantProDays: (id: string, days: number, note?: string) =>
    api.post(`/admin/users/${id}/pro-days`, { days, note }).then((r) => r.data),

  toggleAdmin: (id: string, isAdmin: boolean) =>
    api.patch(`/admin/users/${id}/admin`, { isAdmin }).then((r) => r.data),

  // Subscriptions
  getSubscriptions: (params?: {
    page?: number;
    limit?: number;
    plan?: string;
    status?: string;
  }) => api.get('/admin/subscriptions', { params }).then((r) => r.data),

  // AI Cost
  getAICost: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/admin/ai-cost', { params }).then((r) => r.data),

  // AI Usage: per-user & per-feature
  getTopAiUsers: (params?: { startDate?: string; endDate?: string; limit?: number }) =>
    api.get('/admin/ai-usage/top-users', { params }).then((r) => r.data),
  getAiUsageByFeature: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/admin/ai-usage/by-feature', { params }).then((r) => r.data),
  getUserAiUsage: (userId: string, params?: { startDate?: string; endDate?: string }) =>
    api.get(`/admin/users/${userId}/ai-usage`, { params }).then((r) => r.data),

  // Content
  getTemplates: () => api.get('/admin/templates').then((r) => r.data),
  updateTemplate: (id: string, data: { isPublic?: boolean; isFeatured?: boolean; category?: string }) =>
    api.patch(`/admin/templates/${id}`, data).then((r) => r.data),

  getQuestions: () => api.get('/admin/questions').then((r) => r.data),
  updateQuestion: (id: string, data: { isActive?: boolean; difficulty?: string }) =>
    api.patch(`/admin/questions/${id}`, data).then((r) => r.data),

  // Learn Topics
  getLearnTopics: (params?: { category?: string; level?: string; page?: number; limit?: number }) =>
    api.get('/admin/learn-topics', { params }).then((r) => r.data),
  createLearnTopic: (data: {
    slug: string;
    title: string;
    description: string;
    category: string;
    level: string;
    order: number;
    estimatedMinutes: number;
    learningObjectives: string[];
  }) => api.post('/admin/learn-topics', data).then((r) => r.data),
  updateLearnTopic: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/learn-topics/${id}`, data).then((r) => r.data),
  deleteLearnTopic: (id: string) => api.delete(`/admin/learn-topics/${id}`).then((r) => r.data),

  // Category Config
  getCategoryConfigs: () => api.get('/admin/category-configs').then((r) => r.data),
  updateCategoryConfig: (slug: string, data: { isHidden?: boolean; isFree?: boolean; sortOrder?: number }) =>
    api.patch(`/admin/category-configs/${slug}`, data).then((r) => r.data),

  getGallery: (params?: { page?: number; limit?: number }) =>
    api.get('/admin/gallery', { params }).then((r) => r.data),
  deleteGalleryDesign: (id: string) => api.delete(`/admin/gallery/${id}`).then((r) => r.data),

  // Activity
  getActivity: (params?: { page?: number; limit?: number }) =>
    api.get('/admin/activity', { params }).then((r) => r.data),

  // Contact Inquiries
  getContactInquiries: (params?: { page?: number; limit?: number; status?: string; source?: string }) =>
    api.get('/admin/contact-inquiries', { params }).then((r) => r.data),
  updateContactInquiryStatus: (id: string, status: string) =>
    api.patch(`/admin/contact-inquiries/${id}/status`, { status }).then((r) => r.data),

  // Enterprise Accounts
  getEnterprises: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/enterprises', { params }).then((r) => r.data),
  getEnterprise: (id: string) =>
    api.get(`/admin/enterprises/${id}`).then((r) => r.data),
  getEnterpriseUsage: (id: string) =>
    api.get(`/admin/enterprises/${id}/usage`).then((r) => r.data),
  provisionEnterprise: (data: {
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
  }) => api.post('/admin/enterprises', data).then((r) => r.data),
  updateEnterprise: (id: string, data: {
    name?: string;
    maxSeats?: number;
    creditsPerSeat?: number;
    billingCycle?: string;
    contractEndDate?: string | null;
    status?: string;
    notes?: string;
  }) => api.patch(`/admin/enterprises/${id}`, data).then((r) => r.data),
  adjustEnterpriseCredits: (id: string, data: { amount: number; description: string; applyToAll: boolean }) =>
    api.post(`/admin/enterprises/${id}/credits`, data).then((r) => r.data),

  // Audit Logs
  getAuditLogs: (params?: { userId?: string; action?: string; resource?: string; page?: number; limit?: number }) =>
    api.get('/audit/logs', { params }).then((r) => r.data),
  getUserAuditTrail: (userId: string, limit?: number) =>
    api.get(`/audit/logs/user/${userId}`, { params: { limit } }).then((r) => r.data),

  // Bulk Operations
  bulkInvite: (data: { emails: string[]; teamId?: string }) =>
    api.post('/admin/bulk-invite', data).then((r) => r.data),
  bulkCredits: (data: { userIds: string[]; amount: number; reason: string }) =>
    api.post('/admin/bulk-credits', data).then((r) => r.data),

  // Feature Flags
  getFeatureFlags: () =>
    api.get('/admin/feature-flags').then((r) => r.data),
  updateFeatureFlag: (key: string, enabled: boolean) =>
    api.patch(`/admin/feature-flags/${key}`, { enabled }).then((r) => r.data),

  // Plan Capabilities (per-plan feature matrix)
  getPlanCapabilities: () =>
    api.get('/admin/plan-capabilities').then((r) => r.data),
  updatePlanCapability: (
    planSlug: string,
    capabilityKey: string,
    enabled: boolean,
  ) =>
    api
      .patch('/admin/plan-capabilities', { planSlug, capabilityKey, enabled })
      .then((r) => r.data),

  // User Ban
  toggleUserBan: (id: string, isBanned: boolean, reason?: string) =>
    api.patch(`/admin/users/${id}/ban`, { isBanned, reason }).then((r) => r.data),

  // ─── New analytics endpoints ──────────────────────────────────────

  // Dashboard
  getDashboardSeries: (params?: { period?: string }) =>
    api.get('/admin/dashboard/series', { params }).then((r) => r.data),
  getDashboardMovers: (params?: { period?: string; limit?: number }) =>
    api.get('/admin/dashboard/movers', { params }).then((r) => r.data),
  getRecentAdminActions: (limit = 10) =>
    api.get('/admin/dashboard/recent-actions', { params: { limit } }).then((r) => r.data),

  // User activity analytics (first-party page views / time-on-page / interactions)
  getUserActivity: (params?: { period?: string }) =>
    api.get('/admin/user-activity', { params }).then((r) => r.data),
  getUserActivityFeed: (params?: { limit?: number; cursor?: string }) =>
    api.get('/admin/user-activity/feed', { params }).then((r) => r.data),

  // Sessions
  getSessionsAnalytics: (params?: { period?: string }) =>
    api.get('/admin/sessions/analytics', { params }).then((r) => r.data),
  listSessions: (params?: {
    page?: number;
    limit?: number;
    mode?: string;
    status?: string;
    userId?: string;
    search?: string;
  }) => api.get('/admin/sessions', { params }).then((r) => r.data),

  // Learn analytics
  getLearnAnalytics: (params?: { period?: string }) =>
    api.get('/admin/learn/analytics', { params }).then((r) => r.data),

  // Interview analytics
  getInterviewAnalytics: (params?: { period?: string }) =>
    api.get('/admin/interview/analytics', { params }).then((r) => r.data),

  // Teams
  listTeams: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/teams', { params }).then((r) => r.data),
  getTeamDetail: (id: string) =>
    api.get(`/admin/teams/${id}`).then((r) => r.data),

  // Screening
  getScreeningOverview: (params?: { period?: string }) =>
    api.get('/admin/screening/overview', { params }).then((r) => r.data),
  getScreeningBatch: (id: string) =>
    api.get(`/admin/screening/batches/${id}`).then((r) => r.data),

  // Integrations
  getWebhooks: () => api.get('/admin/integrations/webhooks').then((r) => r.data),
  toggleWebhook: (id: string, isActive: boolean) =>
    api.patch(`/admin/integrations/webhooks/${id}`, { isActive }).then((r) => r.data),
  getApiKeys: () => api.get('/admin/integrations/api-keys').then((r) => r.data),
  revokeApiKey: (id: string) =>
    api.patch(`/admin/integrations/api-keys/${id}/revoke`, {}).then((r) => r.data),

  // System Health
  getSystemHealth: () => api.get('/admin/health').then((r) => r.data),

  // Learn AI Cache
  getLearnCacheStats: () =>
    api.get('/admin/learn-cache/stats').then((r) => r.data),
  getLearnCacheTopicStats: (slug: string) =>
    api.get(`/admin/learn-cache/topic/${encodeURIComponent(slug)}`).then((r) => r.data),
  getLearnCacheNode: (id: string) =>
    api.get(`/admin/learn-cache/nodes/${id}`).then((r) => r.data),
  invalidateLearnCache: (data: { scope: string; value?: string; reason?: string; invalidatedBy?: string }) =>
    api.post('/admin/learn-cache/invalidate', data).then((r) => r.data),
  deleteLearnCacheNode: (id: string) =>
    api.delete(`/admin/learn-cache/nodes/${id}`).then((r) => r.data),
};
