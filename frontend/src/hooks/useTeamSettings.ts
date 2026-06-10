import { useEffect, useState } from 'react';
import { teamService } from '@/services/team.service';
import type { Team, TeamSettings } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';

let cachedSettings: TeamSettings | null = null;
let cachedTeams: Team[] | null = null;
let cacheUserId: string | null = null;

export function useTeamSettings() {
  const user = useAuthStore((s) => s.user);
  const teamsEnabled = useFeatureFlagStore((s) => s.isEnabled('teams'));
  const [settings, setSettings] = useState<TeamSettings | null>(cachedSettings);
  const [teams, setTeams] = useState<Team[]>(cachedTeams ?? []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Teams feature flagged off: don't hit the API at all — the guard
    // would 403 it on every page (console noise + wasted requests).
    if (!user || !teamsEnabled) {
      cachedSettings = null;
      cachedTeams = null;
      cacheUserId = null;
      if (settings !== null) setSettings(null);
      setTeams([]);
      return;
    }

    if (cacheUserId === user.id && cachedSettings !== null && cachedTeams !== null) {
      setSettings(cachedSettings);
      setTeams(cachedTeams);
      return;
    }

    setLoading(true);
    teamService.getMyTeams().then((fetched) => {
      cachedTeams = fetched;
      cacheUserId = user.id;
      setTeams(fetched);
      if (fetched.length === 0) {
        cachedSettings = {};
        setSettings({});
        return;
      }
      // Use the first team's settings
      const firstTeamSettings = fetched[0].settings ?? {};
      cachedSettings = firstTeamSettings;
      setSettings(firstTeamSettings);
    }).catch(() => {
      cachedTeams = [];
      setTeams([]);
      setSettings({});
    }).finally(() => {
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user, teamsEnabled]);

  return { settings, teams, hasTeams: teams.length > 0, loading };
}
