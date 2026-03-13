import api from './api';

export interface TeamImport {
  id: string;
  teamId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  sourceType: string;
  aiAnalysis: string | null;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export const teamImportService = {
  async uploadAndCreate(
    teamId: string,
    file: File,
    title: string,
    description?: string,
    sourceType?: string,
  ): Promise<TeamImport> {
    const buffer = await file.arrayBuffer();
    const { data: uploadResult } = await api.post('/upload/team-import', buffer, {
      headers: { 'Content-Type': file.type },
    });

    const { data } = await api.post(`/teams/${teamId}/imports`, {
      title,
      description,
      imageUrl: uploadResult.url,
      sourceType: sourceType || 'screenshot',
    });
    return data;
  },

  async list(teamId: string): Promise<TeamImport[]> {
    const { data } = await api.get(`/teams/${teamId}/imports`);
    return data;
  },

  async delete(teamId: string, importId: string): Promise<void> {
    await api.delete(`/teams/${teamId}/imports/${importId}`);
  },

  async analyze(teamId: string, importId: string): Promise<{ analysis: string }> {
    const { data } = await api.post(`/teams/${teamId}/imports/${importId}/analyze`);
    return data;
  },
};
