import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { learnService, getTopicLockedMessage } from '@/services/learn.service';
import { trackInteraction } from '@/lib/activity-tracker';
import { SEO } from '@/components/SEO';
import { useAuthStore } from '@/store/auth.store';
import { hasMinTier, useIsFreeUser } from '@/hooks/useSubscription';
import type { CategoryMeta, LearnCategory, LearnerProgress, LearningTopic } from '@/types';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  ArrowLeft, Loader2, RefreshCw, Pencil, Save, RotateCcw, X,
  Flame, Medal, Star, Sparkles,
  Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone, Brain,
  Shield, Database, GitBranch, Code2, Layers, Cpu, Network, FileCode,
  Workflow, Globe, Gauge, Accessibility, Braces, Layout, Radio, Wind,
  Repeat, Component, Cloud, Activity, BarChart3, Eye, FlaskConical,
  Package, Terminal, Settings, Share2, Microscope, Bot, MessageSquare,
  LineChart, Shuffle, HardDrive, Wifi, TestTube, Bug, CheckSquare,
  Wrench, ClipboardList, BookOpen, GraduationCap, Zap, Target,
} from 'lucide-react';

import { useCategoriesStore } from '@/store/categories.store';
import { useChatStore } from '@/store/chat.store';
import { CATEGORY_ICON_COLORS, CATEGORY_HEX_COLORS } from '@/lib/learn-categories';
import { BranchGallery } from '@/components/learn/BranchGallery';
import { FirstLoopCard } from '@/components/learn/FirstLoopCard';
import { FreeTierBanner } from '@/components/credits/FreeTierBanner';
import { AssessmentHero } from '@/components/learn/AssessmentHero';
import { AssessmentMCQ } from '@/components/learn/AssessmentMCQ';
import { StatRibbon } from '@/components/learn/StatRibbon';
import { TopicSearchBar } from '@/components/learn/TopicSearchBar';
import { TopicGrid } from '@/components/learn/TopicGrid';
import { SkillTree } from '@/components/learn/SkillTree';
import { CapstoneSection } from '@/components/learn/CapstoneSection';
import { PathEditor } from '@/components/learn/PathEditor';
import { AssessmentSummary } from '@/components/learn/AssessmentSummary';
import { LevelBadge } from '@/components/learn/LevelBadge';
import { LearningCalendar } from '@/components/learn/LearningCalendar';
import { CalendarSidebar } from '@/components/learn/CalendarSidebar';
import { DayDetailSheet } from '@/components/learn/DayDetailSheet';
import { TopicCard } from '@/components/learn/TopicCard';
import { FreeSessionConfirmModal, type FreeSessionKind } from '@/components/learn/FreeSessionConfirmModal';
import { Carousel } from '@/components/animations/Carousel';
import { CountUp } from '@/components/animations/CountUp';
import { ShinyText } from '@/components/animations/ShinyText';
import { walkthroughService } from '@/services/walkthrough.service';
import { toWalkthroughLanguage } from '@/lib/walkthrough-diagram';
import { log } from '@/lib/log';
import {
  learnScheduleService,
  type ActivityPoint,
  type ScheduleEntry,
} from '@/services/learn-schedule.service';
import { motion } from 'framer-motion';
import { CalendarDays, LayoutGrid } from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Server, Puzzle, Boxes, Blocks, Container, Monitor, Smartphone, Brain,
  Shield, Database, GitBranch, Code2, Layers, Cpu, Network, FileCode,
  Workflow, Globe, Gauge, Accessibility, Braces, Layout, Radio, Wind,
  Repeat, Component, Cloud, Activity, BarChart3, Eye, FlaskConical,
  Package, Terminal, Settings, Share2, Microscope, Bot, MessageSquare,
  LineChart, Shuffle, HardDrive, Wifi, TestTube, Bug, CheckSquare,
  Wrench, ClipboardList, BookOpen, GraduationCap, Zap, Target,
};

export function LearnPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { fetchCategories } = useCategoriesStore();
  const { branches } = useCategoriesStore();
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<LearnCategory | null>(null);
  const [progress, setProgress] = useState<LearnerProgress | null>(null);
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [levelWarningData, setLevelWarningData] = useState<{ warning: string; sessionId: string } | null>(null);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [editTopics, setEditTopics] = useState<LearningTopic[]>([]);
  const [isSavingPath, setIsSavingPath] = useState(false);
  const [masteries, setMasteries] = useState<Record<string, { masteryLevel: string; nextReviewAt: string | null; reviewCount: number }>>({});
  const [learnError, setLearnError] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState('');
  const [view, setView] = useState<'topics' | 'tree' | 'calendar'>('topics');
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [activity, setActivity] = useState<ActivityPoint[]>([]);
  const [sheetDate, setSheetDate] = useState<string | null>(null);
  const [calendarCursor, setCalendarCursor] = useState<{ year: number; month: number }>(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [assessmentLanguage, setAssessmentLanguage] = useState<string>(() => {
    const browserLang = typeof navigator !== 'undefined' ? navigator.language?.split('-')[0] : null;
    return browserLang || 'en';
  });
  const [assessmentDialect, setAssessmentDialect] = useState<string>('ar');
  const [showAssessmentMCQ, setShowAssessmentMCQ] = useState(false);
  // Deep-link from dashboard search: `?topic=<slug>` means "take me to this
  // topic". We scroll to + highlight the card and skip the placement assessment
  // by default. `cameFromSearch` persists for the visit so the assessment gate
  // stays bypassed even after we strip the `topic` param from the URL.
  const [highlightSlug, setHighlightSlug] = useState<string | null>(null);
  const [cameFromSearch, setCameFromSearch] = useState(() => !!searchParams.get('topic'));
  const handledDeepLinkRef = useRef<string | null>(null);
  const autoSkippedRef = useRef(false);
  // Free-tier "make it count" confirm before a session is created (and its quota
  // spent). Holds the deferred start action until the user confirms.
  const [confirmStart, setConfirmStart] = useState<{
    kind: FreeSessionKind;
    remaining: number;
    limit: number;
    run: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const { user } = useAuthStore();
  const isFreeUser = useIsFreeUser();
  // Topic generation is a Pro+ (and above) capability. Resolve the tier through
  // the shared helper so admins and enterprise accounts pass too — matching how
  // SubscriptionRoute gates the rest of the app. A bespoke planSlug check here
  // used to lock out admins/enterprise users (and anyone whose cached
  // subscription wasn't populated), firing the Design upgrade modal by mistake.
  const canGenerateTopics = hasMinTier(user, 'pro-plus');

  // Keep the selected category in sync with the URL so browser Back/Forward
  // (which change `?category` without remounting) re-render the correct view.
  useEffect(() => {
    const cat = searchParams.get('category') as LearnCategory | null;
    setSelectedCategory(cat);
    // Arriving with a `?topic=` deep-link (e.g. from dashboard search) skips the
    // assessment gate for this visit. Only ever flip this on here — it's reset
    // when the user picks a different category or goes back.
    if (searchParams.get('topic')) setCameFromSearch(true);
  }, [searchParams]);

  useEffect(() => {
    fetchCategories();
    loadCategories();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCategory) loadCategoryData(selectedCategory);
  }, [selectedCategory]);

  const loadCategories = async () => {
    try {
      const data = await learnService.getCategories();
      const allCats = data.branches.flatMap((b) => b.categories);
      setCategories(allCats);
    } catch (error) {
      log.error('Failed to load categories', error);
    } finally {
      if (!searchParams.get('category')) setIsLoading(false);
    }
  };

  const loadCategoryData = async (cat: LearnCategory) => {
    try {
      setIsLoading(true);
      setLearnError(null);
      // Switching tracks must never carry the previous track's assessment view
      // or profile into the new one. Clearing here (while the spinner is up)
      // guarantees the new track shows its take/skip prompt instead of dropping
      // the user straight into a stale in-progress assessment MCQ.
      setShowAssessmentMCQ(false);
      setProgress(null);
      const [progressData, topicsData, masteriesData] = await Promise.all([
        learnService.getProfile(cat),
        learnService.getTopics(cat),
        learnService.getMasteries().catch(() => ({})),
      ]);
      setProgress(progressData);
      setTopics(topicsData);
      setMasteries(masteriesData);
      if (progressData?.profile.language) {
        setAssessmentLanguage(progressData.profile.language);
      }
      if (progressData?.profile.dialect) {
        setAssessmentDialect(progressData.profile.dialect);
      }
    } catch (error) {
      log.error('Failed to load learn data', error);
      setLearnError(error instanceof Error ? error.message : 'Failed to load learn data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadCalendarData = useCallback(async (year: number, month: number) => {
    const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    try {
      const [s, a] = await Promise.all([
        learnScheduleService.list(from, to),
        learnScheduleService.activity(from, to),
      ]);
      setSchedules(s);
      setActivity(a);
    } catch (error) {
      log.error('Failed to load calendar data', error);
    }
  }, []);

  useEffect(() => {
    if (view === 'calendar') {
      void loadCalendarData(calendarCursor.year, calendarCursor.month);
    }
  }, [view, calendarCursor, loadCalendarData]);

  const handleDropTopic = useCallback(async (dateIso: string, topicSlug: string) => {
    try {
      const entry = await learnScheduleService.create({
        topicSlug,
        scheduledFor: dateIso,
        category: selectedCategory ?? undefined,
      });
      setSchedules((prev) => [...prev, entry]);
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ??
        'Could not schedule';
      setLearnError(msg);
    }
  }, [selectedCategory]);

  const handleCompleteSchedule = useCallback(async (id: string) => {
    try {
      const updated = await learnScheduleService.update(id, { status: 'COMPLETED' });
      setSchedules((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch {
      /* swallow */
    }
  }, []);

  const handleRemoveSchedule = useCallback(async (id: string) => {
    try {
      await learnScheduleService.remove(id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch {
      /* swallow */
    }
  }, []);

  const handleRescheduleSchedule = useCallback(async (id: string, nextDateIso: string) => {
    try {
      const updated = await learnScheduleService.update(id, { scheduledFor: nextDateIso });
      setSchedules((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch {
      /* swallow */
    }
  }, []);

  const handleSelectCategory = (cat: LearnCategory) => {
    setSelectedCategory(cat);
    setSearchParams({ category: cat });
    setGenerateError('');
    // Manual browsing — leave the search deep-link behavior behind so the
    // assessment gate behaves normally and nothing stays highlighted.
    setCameFromSearch(false);
    setHighlightSlug(null);
    autoSkippedRef.current = false;
    // Show the loader immediately (and drop any prior assessment view) so we
    // never flash the previous track's MCQ before loadCategoryData() runs on
    // the next render — that flash is what dropped users into the assessment
    // without the take/skip prompt.
    setShowAssessmentMCQ(false);
    setIsLoading(true);
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setProgress(null);
    setTopics([]);
    setSearchParams({});
    setCameFromSearch(false);
    setHighlightSlug(null);
    autoSkippedRef.current = false;
    // Leaving a track cancels any in-progress assessment view so it can't leak
    // into whichever track is picked next.
    setShowAssessmentMCQ(false);
  };

  const handleStartAssessment = useCallback(() => {
    if (!selectedCategory) return;
    setLearnError(null);
    setShowAssessmentMCQ(true);
  }, [selectedCategory]);

  const handleAssessmentMCQComplete = useCallback(async () => {
    if (!selectedCategory) return;
    setShowAssessmentMCQ(false);
    try {
      await loadCategoryData(selectedCategory);
    } catch (err) {
      log.error('Failed to refresh after assessment', err);
    }
  }, [selectedCategory]);

  const handleAssessmentMCQBack = useCallback(() => {
    setShowAssessmentMCQ(false);
  }, []);

  const handleSkipAssessment = useCallback(async () => {
    if (!selectedCategory) return;
    setLearnError(null);
    try {
      setIsStarting(true);
      const dialect = assessmentLanguage.startsWith('ar') ? assessmentDialect : undefined;
      await learnService.skipAssessment(selectedCategory, assessmentLanguage, dialect);
      setProgress((prev) =>
        prev ? { ...prev, profile: { ...prev.profile, assessmentCompleted: true, level: 'BEGINNER' } } : null,
      );
      try {
        await loadCategoryData(selectedCategory);
      } catch {
        setTopics([]);
        setLearnError('Topics could not be loaded. Please refresh or try again.');
      }
      setSearchParams({ category: selectedCategory });
    } catch (error) {
      log.error('Failed to skip assessment', error);
      setLearnError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setIsStarting(false);
    }
  }, [selectedCategory, setSearchParams, assessmentLanguage, assessmentDialect]);

  // Arriving via dashboard search skips the placement assessment by default.
  // Persist it (like the "Skip & Start as Beginner" button) so the gate won't
  // reappear on a later normal visit. getTopics already returns identical
  // statuses pre/post skip for an unstarted assessment, so there's no need to
  // reload topics here — the assessment gate is bypassed for this visit via
  // `cameFromSearch`, and this call just makes that persistent.
  useEffect(() => {
    if (!cameFromSearch || autoSkippedRef.current) return;
    if (!selectedCategory || !progress || progress.profile.assessmentCompleted) return;
    autoSkippedRef.current = true;
    const dialect = assessmentLanguage.startsWith('ar') ? assessmentDialect : undefined;
    learnService
      .skipAssessment(selectedCategory, assessmentLanguage, dialect)
      .then(() =>
        setProgress((prev) =>
          prev
            ? { ...prev, profile: { ...prev.profile, assessmentCompleted: true, level: 'BEGINNER' } }
            : prev,
        ),
      )
      .catch((err) => log.error('Failed to auto-skip assessment for deep-link', err));
  }, [cameFromSearch, selectedCategory, progress, assessmentLanguage, assessmentDialect]);

  // Once the deep-linked topic's card is on the page, scroll it into view (only
  // if it isn't already fully visible) and highlight it briefly, then strip the
  // `topic` param so a refresh/back doesn't repeat it. Guarded per-slug so it
  // runs exactly once.
  useEffect(() => {
    const slug = searchParams.get('topic');
    if (!slug || handledDeepLinkRef.current === slug) return;
    if (!topics.some((t) => t.slug === slug)) return; // wait for topics to load
    handledDeepLinkRef.current = slug;

    setHighlightSlug(slug);

    // Re-center only when the card isn't already fully visible. Async sections
    // above the grid (e.g. the capstone) can finish loading *after* the first
    // scroll and shift the layout, so re-check a few times over ~1s and correct
    // only if needed — a no-op once the card is settled in view. (No cleanup is
    // returned on purpose: stripping the `topic` param below re-runs this effect
    // immediately, and a cancelling cleanup would kill the pending corrections
    // before they fire.)
    const scrollIfNeeded = (smooth: boolean) => {
      const el = document.getElementById(`learn-topic-${slug}`);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || document.documentElement.clientHeight;
      const fullyVisible = rect.top >= 0 && rect.bottom <= viewportH;
      if (!fullyVisible) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    };
    requestAnimationFrame(() => scrollIfNeeded(true));
    [250, 600, 1000].forEach((delay) => setTimeout(() => scrollIfNeeded(false), delay));

    const next = new URLSearchParams(searchParams);
    next.delete('topic');
    setSearchParams(next, { replace: true });
  }, [topics, searchParams, setSearchParams]);

  // Auto-clear the highlight ring a few seconds after it's applied.
  useEffect(() => {
    if (!highlightSlug) return;
    const t = setTimeout(() => setHighlightSlug(null), 2500);
    return () => clearTimeout(t);
  }, [highlightSlug]);

  // Free users get a limited number of sessions/day and the quota is spent the
  // instant a session is created — opening then leaving still burns it. Defer
  // the real start behind a "make it count" confirm so they don't waste it.
  // Paid users start immediately; so do free users who've already used today's
  // quota (remaining === 0) — the API 403s and the existing upgrade modal takes
  // over, which is clearer than a confirm that contradicts itself.
  const guardFreeStart = useCallback(
    (kind: FreeSessionKind, run: () => Promise<void> | void): Promise<void> => {
      const quota =
        kind === 'walkthrough'
          ? progress?.freeSessions?.walkthrough
          : progress?.freeSessions?.lesson;
      if (isFreeUser && quota && quota.remaining > 0) {
        // Defer to the confirm modal (which shows its own busy state). Resolve
        // now so an awaiting caller's own spinner (e.g. TopicCard's Watch
        // button) doesn't hang waiting on the user's decision.
        setConfirmStart({ kind, remaining: quota.remaining, limit: quota.limit, run });
        return Promise.resolve();
      }
      // Immediate path: return the real promise so awaiting callers keep their
      // loading state until navigation / session creation completes.
      return Promise.resolve(run());
    },
    [isFreeUser, progress],
  );

  const runStartTopic = useCallback(async (slug: string, language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean) => {
    if (!selectedCategory) return;
    try {
      setIsStarting(true);
      const { sessionId, topic } = await learnService.startTopic(slug, selectedCategory, language, forceNew, difficultyTier, isDeepDive, undefined, { suppressErrorToast: true });
      trackInteraction('learn_topic_opened', { topicSlug: slug, category: selectedCategory });
      if (topic) sessionStorage.setItem(`learn-topic-${sessionId}`, JSON.stringify(topic));
      navigate(`/session/${sessionId}`);
    } catch (error) {
      // Free daily-limit hit (or other Pro gate) → show the upgrade prompt
      // instead of a generic error.
      const data = (error as { response?: { data?: { code?: string; message?: string } } })
        ?.response?.data;
      const lockedMsg = getTopicLockedMessage(error);
      if (data?.code === 'UPGRADE_REQUIRED') {
        useChatStore.getState().setShowUpgradeToPro(true, 'learn-daily');
      } else if (lockedMsg) {
        setLockedMessage(lockedMsg);
      } else {
        log.error('Failed to start topic', error);
      }
    } finally {
      setIsStarting(false);
    }
  }, [selectedCategory, navigate]);

  const handleStartTopic = useCallback(
    (slug: string, language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean) =>
      guardFreeStart('lesson', () => runStartTopic(slug, language, forceNew, difficultyTier, isDeepDive)),
    [guardFreeStart, runStartTopic],
  );

  const runStartGeneratedTopic = async (slug: string, language?: string) => {
    try {
      setIsStarting(true);
      const result = await learnService.startGeneratedTopic(slug, language, { suppressErrorToast: true });
      if (result.levelWarning) {
        setLevelWarningData({ warning: result.levelWarning, sessionId: result.sessionId });
        // The session was already created (quota spent) but we stay on this page
        // (no navigation). Optimistically decrement so a subsequent start doesn't
        // show a "your free lesson" confirm against a quota that's really gone.
        setProgress((prev) =>
          prev?.freeSessions
            ? {
                ...prev,
                freeSessions: {
                  ...prev.freeSessions,
                  lesson: {
                    ...prev.freeSessions.lesson,
                    used: prev.freeSessions.lesson.used + 1,
                    remaining: Math.max(0, prev.freeSessions.lesson.remaining - 1),
                  },
                },
              }
            : prev,
        );
        return;
      }
      navigate(`/session/${result.sessionId}`);
    } catch (error) {
      // Free daily-limit / track gate → show the upgrade prompt, mirroring handleStartTopic.
      const code = (error as { response?: { data?: { code?: string } } })
        ?.response?.data?.code;
      if (code === 'UPGRADE_REQUIRED') {
        useChatStore.getState().setShowUpgradeToPro(true, 'learn-daily');
      } else {
        log.error('Failed to start generated topic', error);
      }
    } finally { setIsStarting(false); }
  };

  const handleStartGeneratedTopic = (slug: string, language?: string) =>
    guardFreeStart('lesson', () => runStartGeneratedTopic(slug, language));

  const runStartWalkthrough = async (slug: string, language: string) => {
    try {
      const { sessionId } = await walkthroughService.createSession(
        slug,
        'learn',
        toWalkthroughLanguage(language),
      );
      navigate(`/learn/walkthrough/${sessionId}`);
    } catch (err) {
      // Free daily-limit hit (one walkthrough/day) → show the upgrade prompt
      // instead of a raw error, mirroring handleStartTopic.
      const data = (err as { response?: { data?: { code?: string; message?: string } } })
        ?.response?.data;
      if (data?.code === 'UPGRADE_REQUIRED') {
        useChatStore.getState().setShowUpgradeToPro(true, 'walkthrough');
        return;
      }
      const msg = data?.message || (err as Error).message || 'Failed to start walkthrough';
      setLearnError(msg);
    }
  };

  const handleStartWalkthrough = (slug: string, language: string) =>
    guardFreeStart('walkthrough', () => runStartWalkthrough(slug, language));

  const handleConfirmStart = async () => {
    if (!confirmStart) return;
    setConfirmBusy(true);
    try {
      await confirmStart.run();
    } finally {
      setConfirmBusy(false);
      setConfirmStart(null);
    }
  };

  const handleSavePath = async () => {
    if (!selectedCategory) return;
    try {
      setIsSavingPath(true);
      await learnService.updatePath(selectedCategory, editTopics.map((t) => t.slug));
      setTopics(editTopics);
      setIsEditingPath(false);
    } catch (error) {
      log.error('Failed to save path', error);
    } finally {
      setIsSavingPath(false);
    }
  };

  const handleResetPath = async () => {
    if (!selectedCategory) return;
    try {
      setIsSavingPath(true);
      await learnService.updatePath(selectedCategory, []);
      await loadCategoryData(selectedCategory);
      setIsEditingPath(false);
    } catch (error) {
      log.error('Failed to reset path', error);
    } finally {
      setIsSavingPath(false);
    }
  };

  const handleSearch = async (query: string) => {
    return learnService.searchTopics(query, selectedCategory || undefined);
  };

  const handleGenerate = async (query: string) => {
    try {
      const topic = await learnService.generateTopic(query, selectedCategory || undefined);
      if (!topic.existsInCurriculum && selectedCategory) {
        const updatedTopics = await learnService.getTopics(selectedCategory);
        setTopics(updatedTopics);
      }
      return topic;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setGenerateError(error?.response?.data?.message ?? 'Failed to generate topic. Please upgrade your plan.');
      return null;
    }
  };

  // ─── Loading state ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ─── Category selector ───────────────────────────────────────────
  if (!selectedCategory) {
    // Open the branch matching the user's chosen track (mirrors the
    // backend's TRACK_TO_BRANCHES) instead of always landing on the first.
    const TRACK_TO_BRANCH: Record<string, string> = {
      SYSTEM_DESIGN: 'architecture',
      WEB_DEVELOPMENT: 'web-dev',
      MOBILE_DEVELOPMENT: 'mobile-dev',
      DATA_AI: 'data-ai',
      INFRASTRUCTURE: 'infrastructure',
      QUALITY_TESTING: 'quality',
      AGILE_PROCESS: 'agile',
      PRODUCT_MANAGEMENT: 'product',
      UX_DESIGN: 'ux-design',
      FUNDAMENTALS: 'fundamentals',
    };
    const preferredBranch = user?.primaryTrack
      ? TRACK_TO_BRANCH[user.primaryTrack]
      : undefined;
    return (
      <>
        <div className="container mx-auto max-w-6xl px-4 pt-6">
          <FirstLoopCard />
        </div>
        <BranchGallery
          branches={branches}
          onSelect={handleSelectCategory}
          initialBranch={preferredBranch}
        />
      </>
    );
  }

  const assessmentDone = progress?.profile.assessmentCompleted;
  const meta = categories.find((c) => c.slug === selectedCategory);
  const CategoryIcon = meta ? (CATEGORY_ICONS[meta.icon] ?? GraduationCap) : GraduationCap;
  const categoryHex = CATEGORY_HEX_COLORS[selectedCategory];

  // ─── Assessment MCQ (initial assessment OR retake) ───────────────
  if (showAssessmentMCQ) {
    return (
      <div className="learn-page">
        <AssessmentMCQ
          category={selectedCategory}
          language={assessmentLanguage}
          dialect={assessmentLanguage.startsWith('ar') ? assessmentDialect : undefined}
          categoryName={meta?.name ?? selectedCategory}
          categoryHex={categoryHex}
          onComplete={handleAssessmentMCQComplete}
          onBack={handleAssessmentMCQBack}
        />
      </div>
    );
  }

  // ─── Assessment welcome ──────────────────────────────────────────
  // Skipped when the user arrived from dashboard search (`cameFromSearch`) — the
  // deep-link flow takes them straight to the topic and persists a Beginner skip.
  if (!assessmentDone && !cameFromSearch) {
    return (
      <div className="learn-page">
        <AssessmentHero
          category={selectedCategory}
          meta={meta}
          CategoryIcon={CategoryIcon}
          onStart={handleStartAssessment}
          onSkip={handleSkipAssessment}
          onBack={handleBack}
          isStarting={isStarting}
          error={learnError}
          language={assessmentLanguage}
          dialect={assessmentDialect}
          onLanguageChange={setAssessmentLanguage}
          onDialectChange={setAssessmentDialect}
        />
      </div>
    );
  }

  // ─── "Jump back in" rail: in-progress + due-for-review topics ─────
  const nowMs = Date.now();
  const continueTopics = topics
    .filter((t) => {
      if (t.status === 'locked') return false;
      if (t.inProgress) return true;
      const m = masteries[t.slug];
      return m?.nextReviewAt ? new Date(m.nextReviewAt).getTime() <= nowMs : false;
    })
    .slice(0, 10);

  // ─── Main learning view ──────────────────────────────────────────
  return (
    <div className="learn-page">
      <SEO title="Learn" description="Interactive system design learning with AI tutors across 111 topics." path="/learn" />
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <FreeTierBanner context="learn" />
        {/* Error banner */}
        {learnError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>{learnError}</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => selectedCategory && loadCategoryData(selectedCategory)}>Retry</Button>
              <Button variant="ghost" size="sm" onClick={() => setLearnError(null)} className="text-destructive hover:text-destructive">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <Button variant="ghost" size="sm" onClick={handleBack} className="mb-2 -ml-2 text-muted-foreground text-xs">
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              All Categories
            </Button>
            <div className="flex items-center gap-2 sm:gap-3 mb-1">
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center"
                style={{ background: `${categoryHex}15` }}
              >
                <CategoryIcon className={`h-5 w-5 ${CATEGORY_ICON_COLORS[selectedCategory]}`} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                <ShinyText>{meta?.name ?? 'Learn Mode'}</ShinyText>
              </h1>
            </div>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Guided by <span className="font-medium text-foreground">{meta?.tutorName}</span>, {meta?.tutorTitle}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <LevelBadge level={progress!.profile.level} />
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-medium">
              <Star className="h-3.5 w-3.5" />
              <CountUp value={progress!.profile.xp} suffix=" XP" />
            </div>
            {isEditingPath ? (
              <>
                <Button size="sm" onClick={handleSavePath} disabled={isSavingPath} className="text-xs h-7">
                  {isSavingPath ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={handleResetPath} disabled={isSavingPath} className="text-xs h-7">
                  <RotateCcw className="h-3 w-3 mr-1" /> Reset
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setIsEditingPath(false)} disabled={isSavingPath} className="text-xs h-7">
                  <X className="h-3 w-3 mr-1" /> Cancel
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => { setEditTopics([...topics]); setIsEditingPath(true); }} className="text-xs h-7">
                  <Pencil className="h-3 w-3 mr-1" /> Edit Path
                </Button>
                <Button variant="outline" size="sm" onClick={handleStartAssessment} disabled={isStarting} className="text-xs h-7">
                  <RefreshCw className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Retake </span>Assessment
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Gamification bar */}
        <div className="mb-6 space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Flame className="h-3 w-3 text-orange-500" />
              <span>Streak active</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/learn/calendar?category=${selectedCategory}`)}
              className="ml-auto gap-1.5 text-[11px] h-7"
            >
              <CalendarDays className="h-3 w-3 text-indigo-500" />
              Open full calendar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/learn/progress?category=${selectedCategory}`)}
              className="gap-1.5 text-[11px] h-7"
            >
              <Medal className="h-3 w-3 text-amber-500" />
              Progress & Leaderboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/learn/generated')}
              className="gap-1.5 text-[11px] h-7"
            >
              <Sparkles className="h-3 w-3 text-violet-500" />
              My AI Topics
            </Button>
          </div>
        </div>

        {/* Stats Ribbon */}
        <div className="mb-8">
          <StatRibbon progress={progress!} categoryHex={categoryHex} />
        </div>

        {/* Assessment Summary */}
        <AssessmentSummary progress={progress!} />

        {/* Search Bar */}
        <TopicSearchBar
          canGenerateTopics={canGenerateTopics}
          isStarting={isStarting}
          progress={progress}
          category={selectedCategory}
          onSearch={handleSearch}
          onGenerate={handleGenerate}
          onStartTopic={(slug) => handleStartTopic(slug)}
          onStartGeneratedTopic={handleStartGeneratedTopic}
          onUpgradeNeeded={() => useChatStore.getState().setShowUpgradeToPro(true, 'generate-topics')}
          generateError={generateError}
        />

        {/* View toggle */}
        {!isEditingPath && (
          <div className="mb-5 inline-flex items-center gap-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-1">
            {(
              [
                { id: 'topics', label: 'Topics', Icon: LayoutGrid },
                { id: 'tree', label: 'Skill Tree', Icon: Network },
                { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`relative z-10 flex items-center gap-1.5 text-xs font-semibold py-1.5 px-3 rounded-lg transition ${
                  view === v.id ? 'text-white' : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {view === v.id && (
                  <motion.span
                    layoutId="view-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 z-[-1]"
                  />
                )}
                <v.Icon className="h-3.5 w-3.5" />
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Topics / Calendar */}
        {isEditingPath ? (
          <PathEditor topics={editTopics} onReorder={setEditTopics} />
        ) : view === 'topics' ? (
          <>
            {continueTopics.length > 0 && (
              <div className="mb-8">
                <div className="mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <h3 className="text-sm font-semibold">Jump back in</h3>
                  <span className="text-xs text-muted-foreground">
                    Pick up where you left off — and reviews that are due
                  </span>
                </div>
                <Carousel itemClassName="w-[300px]" aria-label="Continue learning">
                  {continueTopics.map((t) => (
                    <TopicCard
                      key={t.slug}
                      topic={t}
                      onStart={(lang, forceNew, tier, deepDive) =>
                        handleStartTopic(t.slug, lang, forceNew, tier, deepDive)
                      }
                      onStartGenerated={handleStartGeneratedTopic}
                      onStartWalkthrough={handleStartWalkthrough}
                      isStarting={isStarting}
                      mastery={masteries[t.slug]}
                      categoryHex={categoryHex}
                    />
                  ))}
                </Carousel>
              </div>
            )}
            {selectedCategory && <CapstoneSection category={selectedCategory} />}
            <TopicGrid
              topics={topics}
              isStarting={isStarting}
              masteries={masteries}
              categoryHex={categoryHex}
              highlightedSlug={highlightSlug ?? undefined}
              onStartTopic={handleStartTopic}
              onStartGeneratedTopic={handleStartGeneratedTopic}
              onStartWalkthrough={handleStartWalkthrough}
            />
          </>
        ) : view === 'tree' ? (
          <div className="rounded-2xl border bg-card overflow-hidden" style={{ height: 560 }}>
            <SkillTree
              topics={topics}
              currentSlug={topics.find((t) => t.inProgress)?.slug}
              completedSlugs={topics.filter((t) => t.status === 'completed').map((t) => t.slug)}
              masteredSlugs={Object.entries(masteries)
                .filter(([, m]) => m.masteryLevel === 'MASTERED')
                .map(([slug]) => slug)}
              categoryName={
                branches
                  .flatMap((b) => b.categories)
                  .find((c) => c.slug === selectedCategory)?.name ??
                selectedCategory ??
                undefined
              }
              onTopicClick={(slug) => {
                const t = topics.find((x) => x.slug === slug);
                if (t && t.status !== 'locked') handleStartTopic(slug);
              }}
            />
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0">
              <LearningCalendar
                schedules={schedules}
                activity={activity}
                masteries={masteries}
                streak={progress!.profile.currentStreak ?? 0}
                streakAtRisk={(() => {
                  const last = progress!.profile.lastActivityAt;
                  if (!last || !(progress!.profile.currentStreak ?? 0)) return false;
                  const hrsSince = (Date.now() - new Date(last).getTime()) / 3600_000;
                  const pastNoon = new Date().getHours() >= 12;
                  return hrsSince >= 18 && pastNoon;
                })()}
                xpThisMonth={progress!.profile.xp}
                onDayClick={(iso) => setSheetDate(iso)}
                onDropTopic={handleDropTopic}
                onMonthChange={(year, month) => setCalendarCursor({ year, month })}
              />
            </div>
            <CalendarSidebar topics={topics} masteries={masteries} />
          </div>
        )}

        <DayDetailSheet
          open={sheetDate !== null}
          onOpenChange={(open) => !open && setSheetDate(null)}
          dateIso={sheetDate}
          scheduled={sheetDate ? schedules.filter((s) => s.scheduledFor.slice(0, 10) === sheetDate) : []}
          reviewsDue={
            sheetDate
              ? Object.entries(masteries)
                  .filter(([, m]) => m.nextReviewAt && m.nextReviewAt.slice(0, 10) === sheetDate)
                  .map(([slug]) => ({
                    topicSlug: slug,
                    title: topics.find((t) => t.slug === slug)?.title ?? slug.replace(/-/g, ' '),
                  }))
              : []
          }
          activity={sheetDate ? (activity.find((a) => a.date === sheetDate) ?? null) : null}
          topics={topics}
          onComplete={handleCompleteSchedule}
          onRemove={handleRemoveSchedule}
          onReschedule={handleRescheduleSchedule}
          onAddTopic={(topicSlug) => sheetDate && handleDropTopic(sheetDate, topicSlug)}
          onStartReview={(slug) => handleStartTopic(slug)}
        />


        {/* Level warning dialog */}
        <AlertDialog open={!!levelWarningData} onOpenChange={(open) => { if (!open) { setLevelWarningData(null); setIsStarting(false); } }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Level Mismatch</AlertDialogTitle>
              <AlertDialogDescription>{levelWarningData?.warning}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setIsStarting(false)}>Go Back</AlertDialogCancel>
              <AlertDialogAction onClick={() => {
                if (levelWarningData) navigate(`/session/${levelWarningData.sessionId}`);
                setLevelWarningData(null);
              }}>
                Continue Anyway
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Locked topic dialog — shown when a topic reached via search/deep-link is still curriculum-locked */}
        <AlertDialog open={!!lockedMessage} onOpenChange={(open) => { if (!open) setLockedMessage(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Topic Locked</AlertDialogTitle>
              <AlertDialogDescription>{lockedMessage}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction onClick={() => setLockedMessage(null)}>Got it</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Free-tier "make it count" confirm — shown before a session is created
            (and its daily quota spent) so a free user can back out. */}
        <FreeSessionConfirmModal
          open={!!confirmStart}
          kind={confirmStart?.kind ?? 'lesson'}
          remaining={confirmStart?.remaining ?? 1}
          limit={confirmStart?.limit ?? 1}
          busy={confirmBusy}
          onConfirm={handleConfirmStart}
          onCancel={() => { if (!confirmBusy) setConfirmStart(null); }}
        />
      </div>
    </div>
  );
}
