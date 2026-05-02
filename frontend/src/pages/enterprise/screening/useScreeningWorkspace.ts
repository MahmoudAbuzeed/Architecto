import { useCallback, useEffect, useState } from 'react';
import {
  screeningService,
  type CandidateScreening, type InterviewBlueprint,
  type CompanyStandards, type ScreeningBatch, type TrackStandards,
} from '@/services/screening.service';
import api from '@/services/api';

export type ScreeningWorkspaceCtx = {
  teamId: string | null;
  loading: boolean;
  blueprints: InterviewBlueprint[];
  candidates: CandidateScreening[];
  totalCandidates: number;
  totalPages: number;
  candPage: number;
  candidatesPerPage: number;
  batches: ScreeningBatch[];
  standards: CompanyStandards | null;
  tracks: TrackStandards[];
  setBlueprints: React.Dispatch<React.SetStateAction<InterviewBlueprint[]>>;
  setCandidates: React.Dispatch<React.SetStateAction<CandidateScreening[]>>;
  setBatches: React.Dispatch<React.SetStateAction<ScreeningBatch[]>>;
  setStandards: React.Dispatch<React.SetStateAction<CompanyStandards | null>>;
  setTracks: React.Dispatch<React.SetStateAction<TrackStandards[]>>;
  loadCandidatesPage: (page: number, status?: string | null) => Promise<void>;
  refreshAll: () => Promise<void>;
};

const CANDIDATES_PER_PAGE = 20;

export function useScreeningWorkspace(): ScreeningWorkspaceCtx {
  const [loading, setLoading] = useState(true);
  const [teamId, setTeamId] = useState<string | null>(null);
  const [blueprints, setBlueprints] = useState<InterviewBlueprint[]>([]);
  const [candidates, setCandidates] = useState<CandidateScreening[]>([]);
  const [totalCandidates, setTotalCandidates] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [candPage, setCandPage] = useState(1);
  const [batches, setBatches] = useState<ScreeningBatch[]>([]);
  const [standards, setStandards] = useState<CompanyStandards | null>(null);
  const [tracks, setTracks] = useState<TrackStandards[]>([]);

  const loadCandidatesPage = useCallback(
    async (page: number, status?: string | null) => {
      if (!teamId) return;
      try {
        const r = await screeningService.listCandidates(teamId, status ?? undefined, page, CANDIDATES_PER_PAGE);
        setCandidates(r.data);
        setTotalCandidates(r.total);
        setTotalPages(r.totalPages);
        setCandPage(page);
      } catch {
        /* ignore */
      }
    },
    [teamId],
  );

  const refreshAll = useCallback(async () => {
    if (!teamId) return;
    try {
      const [bps, cands, bts, stds, trks] = await Promise.all([
        screeningService.listBlueprints(teamId),
        screeningService.listCandidates(teamId, undefined, 1, CANDIDATES_PER_PAGE),
        screeningService.listBatches(teamId),
        screeningService.getStandards(teamId),
        screeningService.listTracks(teamId),
      ]);
      setBlueprints(bps);
      setCandidates(cands.data);
      setTotalCandidates(cands.total);
      setTotalPages(cands.totalPages);
      setCandPage(1);
      setBatches(bts);
      setStandards(stds);
      setTracks(trks);
    } catch {
      /* ignore */
    }
  }, [teamId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: teams } = await api.get('/teams');
        if (cancelled) return;
        if (teams.length > 0) {
          const tid = teams[0].id;
          setTeamId(tid);
          const [bps, cands, bts, stds, trks] = await Promise.all([
            screeningService.listBlueprints(tid),
            screeningService.listCandidates(tid, undefined, 1, CANDIDATES_PER_PAGE),
            screeningService.listBatches(tid),
            screeningService.getStandards(tid),
            screeningService.listTracks(tid),
          ]);
          if (cancelled) return;
          setBlueprints(bps);
          setCandidates(cands.data);
          setTotalCandidates(cands.total);
          setTotalPages(cands.totalPages);
          setCandPage(1);
          setBatches(bts);
          setStandards(stds);
          setTracks(trks);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    teamId, loading,
    blueprints, candidates, totalCandidates, totalPages, candPage,
    candidatesPerPage: CANDIDATES_PER_PAGE,
    batches, standards, tracks,
    setBlueprints, setCandidates, setBatches, setStandards, setTracks,
    loadCandidatesPage, refreshAll,
  };
}
