import api from './api';

export interface Whiteboard {
  id: string;
  teamId: string;
  title: string;
  data: { elements?: unknown[]; appState?: unknown } | null;
  createdBy: string;
  updatedBy: string | null;
  access: WhiteboardAccessEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface WhiteboardAccessEntry {
  id: string;
  whiteboardId: string;
  userId: string;
  permission: 'VIEW' | 'COMMENT' | 'EDIT';
}

export const whiteboardService = {
  async create(teamId: string, title: string): Promise<Whiteboard> {
    const { data } = await api.post(`/teams/${teamId}/whiteboards`, { title });
    return data;
  },

  async list(teamId: string): Promise<Whiteboard[]> {
    const { data } = await api.get(`/teams/${teamId}/whiteboards`);
    return data;
  },

  async get(whiteboardId: string): Promise<Whiteboard> {
    const { data } = await api.get(`/whiteboards/${whiteboardId}`);
    return data;
  },

  async updateTitle(whiteboardId: string, title: string): Promise<Whiteboard> {
    const { data } = await api.patch(`/whiteboards/${whiteboardId}`, { title });
    return data;
  },

  async saveData(whiteboardId: string, whiteboardData: object): Promise<void> {
    await api.patch(`/whiteboards/${whiteboardId}/data`, { data: whiteboardData });
  },

  async delete(whiteboardId: string): Promise<void> {
    await api.delete(`/whiteboards/${whiteboardId}`);
  },

  async setAccess(
    whiteboardId: string,
    userId: string,
    permission: 'VIEW' | 'COMMENT' | 'EDIT',
  ): Promise<{ access: WhiteboardAccessEntry; demotedUserId: string | null }> {
    const { data } = await api.post(`/whiteboards/${whiteboardId}/access`, {
      userId,
      permission,
    });
    return data;
  },

  async revokeAccess(whiteboardId: string, userId: string): Promise<void> {
    await api.delete(`/whiteboards/${whiteboardId}/access/${userId}`);
  },

  async getMembers(whiteboardId: string): Promise<WhiteboardMember[]> {
    const { data } = await api.get(`/whiteboards/${whiteboardId}/members`);
    return data;
  },
};

export interface WhiteboardMember {
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  whiteboardPermission: 'VIEW' | 'COMMENT' | 'EDIT';
  isCreator: boolean;
}
