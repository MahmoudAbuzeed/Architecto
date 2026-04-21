import api from './api';

export type LearnScheduleStatus = 'PENDING' | 'COMPLETED' | 'SKIPPED' | 'MISSED';

export interface ScheduleTopic {
  slug: string;
  title: string;
  description: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  estimatedMinutes: number;
  category: string;
}

export interface ScheduleEntry {
  id: string;
  userId: string;
  topicSlug: string;
  category: string;
  scheduledFor: string; // ISO
  status: LearnScheduleStatus;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  topic: ScheduleTopic | null;
}

export interface ActivityPoint {
  date: string; // YYYY-MM-DD
  submissions: number;
  quizAttempts: number;
  topicsCompleted: number;
}

export interface NotificationPrefs {
  timezone: string;
  reminderHour: number;
  learningRemindersEnabled: boolean;
}

export const learnScheduleService = {
  async list(from: string, to: string): Promise<ScheduleEntry[]> {
    const { data } = await api.get('/learn/schedule', { params: { from, to } });
    return data;
  },
  async activity(from: string, to: string): Promise<ActivityPoint[]> {
    const { data } = await api.get('/learn/schedule/activity', { params: { from, to } });
    return data;
  },
  async create(input: {
    topicSlug: string;
    scheduledFor: string;
    category?: string;
    notes?: string;
  }): Promise<ScheduleEntry> {
    const { data } = await api.post('/learn/schedule', input);
    return data;
  },
  async update(
    id: string,
    patch: { scheduledFor?: string; status?: LearnScheduleStatus; notes?: string },
  ): Promise<ScheduleEntry> {
    const { data } = await api.patch(`/learn/schedule/${id}`, patch);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/learn/schedule/${id}`);
  },
  async getPrefs(): Promise<NotificationPrefs> {
    const { data } = await api.get('/users/me/notification-prefs');
    return data;
  },
  async updatePrefs(patch: Partial<NotificationPrefs>): Promise<NotificationPrefs> {
    const { data } = await api.patch('/users/me/notification-prefs', patch);
    return data;
  },
};
