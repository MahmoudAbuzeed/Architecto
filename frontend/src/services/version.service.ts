import api from './api';
import type { DesignVersion } from '@/types';

export const versionService = {
  getVersions: (sessionId: string) =>
    api
      .get<DesignVersion[]>(`/designs/${sessionId}/versions`)
      .then((r) => r.data),

  getVersion: (sessionId: string, versionId: string) =>
    api
      .get<DesignVersion>(`/designs/${sessionId}/versions/${versionId}`)
      .then((r) => r.data),

  restoreVersion: (sessionId: string, versionId: string) =>
    api
      .post(`/designs/${sessionId}/versions/${versionId}/restore`)
      .then((r) => r.data),
};
