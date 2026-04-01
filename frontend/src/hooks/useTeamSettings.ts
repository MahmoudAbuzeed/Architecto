import { useEffect, useState } from 'react';
import { teamService } from '@/services/team.service';
import type { TeamSettings } from '@/types';
import { useAuthStore } from '@/store/auth.store';

let cachedSettings: TeamSettings | null = null;
let cacheUserId: string | null = null;

export function useTeamSettings() {
  const user = useAuthStore((s) => s.user);
  const [settings, setSettings] = useState<TeamSettings | null>(cachedSettings);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      cachedSettings = null;
      cacheUserId = null;
      if (settings !== null) setSettings(null);
      return;
    }

    if (cacheUserId === user.id && cachedSettings !== null) {
      setSettings(cachedSettings);
      return;
    }

    setLoading(true);
    teamService.getMyTeams().then((teams) => {
      if (teams.length === 0) {
        cachedSettings = {};
        cacheUserId = user.id;
        setSettings({});
        return;
      }
      // Use the first team's settings
      const firstTeamSettings = teams[0].settings ?? {};
      cachedSettings = firstTeamSettings;
      cacheUserId = user.id;
      setSettings(firstTeamSettings);
    }).catch(() => {
      setSettings({});
    }).finally(() => {
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user]);

  return { settings, loading };
}
