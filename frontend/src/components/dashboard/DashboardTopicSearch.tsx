import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Loader2,
  Play,
  ArrowRightLeft,
  Clock,
  Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { getUserTier } from '@/hooks/useSubscription';
import { learnService, getTopicLockedMessage } from '@/services/learn.service';
import { toast } from '@/lib/toast';
import type {
  GlobalSearchResult,
  GlobalSearchGroup,
  GlobalSearchTopic,
  GeneratedTopic,
  LearningTrack,
} from '@/types';

/** How many learning tracks a plan tier may hold at once (mirrors ProfilePage). */
function trackCapForTier(tier: string): number {
  if (tier === 'free') return 1;
  if (tier === 'pro') return 3;
  return Infinity;
}

const levelOrder: Record<string, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

/**
 * The dashboard "What do you want to learn?" search. Searches the whole
 * catalogue, groups hits by track (start in-track, switch for out-of-track),
 * and — when nothing matches — offers to generate a custom topic with AI
 * (free users get one free generation, then the upgrade modal).
 */
export function DashboardTopicSearch() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const lockFreeTopic = useAuthStore((s) => s.lockFreeTopic);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<GeneratedTopic | null>(null);
  const [genError, setGenError] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<{
    topic: GlobalSearchTopic;
    group: GlobalSearchGroup;
  } | null>(null);
  const [switchBusy, setSwitchBusy] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tier = getUserTier(user);
  const cap = trackCapForTier(tier);
  const currentTrackCount = 1 + (user?.additionalTracks?.length ?? 0);
  const canAddTrack = currentTrackCount < cap;
  const userLevel = 'BEGINNER';

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setGenerated(null);
    setGenError('');
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!value.trim()) {
      setResults(null);
      return;
    }
    searchTimeout.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        setResults(await learnService.searchTopicsGlobal(value.trim()));
      } catch {
        setResults(null);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const startInTrack = async (t: GlobalSearchTopic) => {
    try {
      setIsStarting(true);
      const { sessionId, topic } = await learnService.startTopic(
        t.slug,
        t.category,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { suppressErrorToast: true },
      );
      if (topic)
        sessionStorage.setItem(
          `learn-topic-${sessionId}`,
          JSON.stringify(topic),
        );
      navigate(`/session/${sessionId}`);
    } catch (error) {
      // The axios interceptor already surfaces the paywall modal on a 403; only
      // handle the softer progression-lock (topic locked) info message here.
      const locked = getTopicLockedMessage(error);
      if (locked) toast.info(locked);
    } finally {
      setIsStarting(false);
    }
  };

  const startGenerated = async (slug: string) => {
    try {
      setIsStarting(true);
      const lang = localStorage.getItem('preferred-learn-language') || undefined;
      const { sessionId } = await learnService.startGeneratedTopic(slug, lang);
      navigate(`/session/${sessionId}`);
    } catch {
      /* interceptor surfaces the modal / toast */
    } finally {
      setIsStarting(false);
    }
  };

  const handleGenerate = async () => {
    const q = query.trim();
    if (!q) return;
    // Free user who already spent their free generation → straight to upsell.
    if (results?.generationLocked) {
      setShowUpgradeToPro(true, 'generate-topics');
      return;
    }
    try {
      setIsGenerating(true);
      setGenError('');
      const topic = await learnService.generateTopic(q);
      setGenerated(topic);
      // Optimistically lock a free user's UI; server is authoritative next /me.
      if (tier === 'free') lockFreeTopic();
    } catch (err) {
      // On a gated 403 the interceptor already opened the generate-topics modal.
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Could not generate that topic. Try again.';
      setGenError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Curriculum topics: navigate to the track's topic list, then let LearnPage
  // scroll to + highlight the card (and skip the placement assessment). AI
  // generated topics have no curriculum track to land on, so they still start a
  // session directly.
  const goToTopic = (t: GlobalSearchTopic) => {
    navigate(`/learn?category=${t.category}&topic=${t.slug}`);
  };

  const onTopicClick = (t: GlobalSearchTopic, g: GlobalSearchGroup) => {
    if (t.source === 'generated') {
      // No track home for a user's own AI lesson — start it directly.
      startInTrack(t);
    } else if (g.hasAccess) {
      goToTopic(t);
    } else {
      setPendingSwitch({ topic: t, group: g });
    }
  };

  const confirmSwitch = async () => {
    if (!pendingSwitch) return;
    const track = pendingSwitch.group.track as LearningTrack;
    const topic = pendingSwitch.topic;
    setSwitchBusy(true);
    try {
      if (canAddTrack) {
        await updateProfile({
          additionalTracks: [...(user?.additionalTracks ?? []), track],
        });
      } else {
        // Free tier is capped at one track — re-point the primary track.
        await updateProfile({ primaryTrack: track });
      }
      setPendingSwitch(null);
      // Track is now accessible — land on it and highlight the topic (no
      // auto-start), same as an in-track click.
      goToTopic(topic);
    } catch {
      /* updateProfile failure surfaces via the interceptor toast */
    } finally {
      setSwitchBusy(false);
    }
  };

  const canUpgradeForTracks = !canAddTrack && tier !== 'free';
  // The Generate button lives inside the search box, so clicking it blurs the
  // input (isFocused → false after the 200ms grace). Generation takes several
  // seconds, so we must NOT require focus once a generation is in flight or a
  // result/error is waiting to be acted on — otherwise the generated topic
  // comes back but its "Start learning" card never renders.
  const showPanel =
    !!query.trim() &&
    (isFocused || isGenerating || !!generated || !!genError) &&
    (isSearching || !!results || !!generated || !!genError || isGenerating);

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      {/* Animated gradient border (matches the in-track Learn search) */}
      <div
        className={`group relative overflow-hidden rounded-2xl p-px transition-shadow duration-200 ${
          isFocused
            ? 'shadow-lg shadow-violet-500/20'
            : 'shadow-md shadow-violet-500/10 hover:shadow-violet-500/15'
        }`}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,#c4b5fd_50deg,#7dd3fc_110deg,#f0abfc_170deg,transparent_220deg,transparent_360deg)] opacity-80"
          style={{ animation: 'border-spin 4s linear infinite' }}
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-2 rounded-[15px] bg-card/95 px-4 py-3 backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-0 rounded-[15px] bg-gradient-to-r from-violet-500/5 via-blue-500/5 to-transparent" />
          {isSearching ? (
            <Loader2 className="relative h-5 w-5 shrink-0 animate-spin text-violet-500" />
          ) : (
            <Search
              className={`relative h-5 w-5 shrink-0 transition-colors ${
                isFocused ? 'text-violet-500' : 'text-muted-foreground/60'
              }`}
            />
          )}
          <input
            type="text"
            aria-label="Search for a topic to learn"
            placeholder="Search for a topic — e.g. Rate limiter, RAG pipelines, Kafka…"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            className="relative flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/40 sm:text-base"
          />
          {/* Generation is a fallback for when the catalogue has no match — so
              once matches are listed, hide the inline Generate button and let
              users pick a topic (the no-match block below still offers to
              generate). This also protects free users' one-shot generation from
              being burned when a good curated topic already exists. */}
          {query.trim() && !results?.hasMatches && (
            <Button
              size="sm"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="relative h-8 gap-1 rounded-xl border-0 bg-gradient-to-r from-violet-600 to-blue-600 px-3 text-xs text-white shadow-sm hover:from-violet-500 hover:to-blue-500"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {!isGenerating && 'Generate'}
              {!isGenerating && results?.generationLocked && (
                <span className="rounded bg-white/20 px-1 text-[9px] font-semibold leading-tight">
                  Pro
                </span>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Inline results panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-xl border border-border/50 bg-card shadow-xl backdrop-blur-xl"
          >
            {isSearching && !results && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Searching…
              </div>
            )}

            {/* Generation in flight before any search result is on screen */}
            {isGenerating && !results && !generated && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />{' '}
                Building your lesson with AI…
              </div>
            )}

            {/* Grouped matches */}
            {results?.hasMatches &&
              results.groups.map((g) => (
                <section key={g.track} className="border-b border-border/30 py-2 last:border-b-0">
                  <div className="flex items-center gap-2 px-4 pb-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: g.hex }}
                    />
                    <span
                      className="text-xs font-semibold"
                      style={{ color: g.hex }}
                    >
                      {g.trackLabel}
                    </span>
                    {!g.hasAccess && (
                      <Badge variant="outline" className="py-0 text-[10px]">
                        Other track
                      </Badge>
                    )}
                    <span className="ml-auto text-[11px] text-muted-foreground">
                      {g.topics.length}
                    </span>
                  </div>
                  {g.topics.map((t) => (
                    <button
                      key={t.id}
                      disabled={isStarting}
                      onClick={() => onTopicClick(t, g)}
                      className="flex w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-accent/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.title}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <Badge variant="outline" className="py-0 text-[10px]">
                            {t.level}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">
                            {t.categoryLabel}
                          </span>
                          {t.source === 'generated' && (
                            <Badge
                              variant="secondary"
                              className="py-0 text-[10px]"
                            >
                              AI
                            </Badge>
                          )}
                        </div>
                      </div>
                      {g.hasAccess ? (
                        <Play className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                          <ArrowRightLeft className="h-3.5 w-3.5" /> Switch
                        </span>
                      )}
                    </button>
                  ))}
                </section>
              ))}

            {/* No match → generate */}
            {results && !results.hasMatches && !generated && (
              <div className="px-4 py-4">
                <p className="mb-3 text-sm text-muted-foreground">
                  No lesson found for “{query}”. Let AI build one for you.
                </p>
                <Button
                  size="sm"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="h-9 w-full gap-1.5 rounded-xl border-0 bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm hover:from-violet-500 hover:to-blue-500"
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {isGenerating ? 'Generating…' : `Generate “${query}” with AI`}
                  {!isGenerating && results.generationLocked && (
                    <span className="rounded bg-white/20 px-1 text-[9px] font-semibold leading-tight">
                      Pro
                    </span>
                  )}
                </Button>
              </div>
            )}

            {genError && (
              <div className="px-4 py-3 text-sm text-destructive">{genError}</div>
            )}

            {/* Generated topic confirmation */}
            {generated && !generated.existsInCurriculum && (
              <div className="border-t border-border/30 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-500" />
                  <p className="text-sm font-semibold">Topic generated!</p>
                  <Badge variant="secondary" className="text-[10px]">
                    AI
                  </Badge>
                </div>
                <p className="text-sm font-medium">{generated.title}</p>
                <p className="mb-3 mt-0.5 text-xs text-muted-foreground">
                  {generated.description}
                </p>
                <div className="mb-3 flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {generated.level}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {generated.estimatedMinutes}m
                  </span>
                  {(levelOrder[generated.level] ?? 0) >
                    (levelOrder[userLevel] ?? 0) && (
                    <span className="flex items-center gap-1 text-[11px] text-amber-500">
                      <Flame className="h-3 w-3" /> Above your level
                    </span>
                  )}
                </div>
                {generated.categoryNote && (
                  <p className="mb-3 text-[11px] text-amber-500">
                    {generated.categoryNote}
                  </p>
                )}
                <Button
                  size="sm"
                  onClick={() => startGenerated(generated.slug)}
                  disabled={isStarting}
                  className="h-8 text-xs"
                >
                  <Play className="mr-1 h-3 w-3" /> Start learning
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Switch-track confirmation for out-of-track topics */}
      <AlertDialog
        open={!!pendingSwitch}
        onOpenChange={(open) => !open && !switchBusy && setPendingSwitch(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              This topic is in the {pendingSwitch?.group.trackLabel} track
            </AlertDialogTitle>
            <AlertDialogDescription>
              {canUpgradeForTracks
                ? `“${pendingSwitch?.topic.title}” lives in ${pendingSwitch?.group.trackLabel}. Your plan includes ${cap} tracks. Upgrade to add more.`
                : canAddTrack
                  ? `“${pendingSwitch?.topic.title}” lives in ${pendingSwitch?.group.trackLabel}, which isn’t in your tracks yet. Add it and start the lesson?`
                  : `“${pendingSwitch?.topic.title}” lives in ${pendingSwitch?.group.trackLabel}. Switch your track to ${pendingSwitch?.group.trackLabel} and start the lesson?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={switchBusy}>Cancel</AlertDialogCancel>
            {canUpgradeForTracks ? (
              <AlertDialogAction
                onClick={() => {
                  setPendingSwitch(null);
                  navigate('/pricing');
                }}
              >
                See Pro plans
              </AlertDialogAction>
            ) : (
              <AlertDialogAction onClick={confirmSwitch} disabled={switchBusy}>
                {switchBusy ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRightLeft className="mr-1 h-4 w-4" />
                )}
                {canAddTrack
                  ? `Add ${pendingSwitch?.group.trackLabel} & start`
                  : `Switch to ${pendingSwitch?.group.trackLabel} & start`}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
