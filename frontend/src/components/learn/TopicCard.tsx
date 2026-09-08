import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Target,
  CheckCircle,
  Lock,
  ArrowRight,
  RefreshCw,
  Zap,
  BookOpen,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TierMenu } from './TierMenu';
import { LanguagePicker } from './LanguagePicker';
import { LevelBadge } from './LevelBadge';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { isArabic } from '@/lib/languages';
import type { LearningTopic } from '@/types';

const MASTERY_BADGE: Record<string, { label: string; emoji: string; className: string }> = {
  LEARNED: { label: 'Learned', emoji: '\u{1F949}', className: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
  REVIEWED: { label: 'Reviewed', emoji: '\u{1F948}', className: 'text-violet-500 bg-violet-500/10 border-violet-500/20' },
  MASTERED: { label: 'Mastered', emoji: '\u{1F947}', className: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
};

/**
 * Outline CTA that turns solid-primary while the whole CARD (`.group`) is
 * hovered, not just the button. shadcn's outline Button ships dark-mode
 * overrides (`dark:bg-input/30`, `dark:border-input`, `dark:hover:bg-input/50`)
 * that have the same specificity as plain `group-hover:*` but come later in the
 * stylesheet, so in dark mode they won: the text flipped to primary-foreground
 * (dark) while the background stayed dark — an invisible "Continue" / "Start".
 * Restating bg + border under `dark:group-hover:` / `dark:hover:` (and the
 * button's own `hover:` colours) keeps all three properties moving together in
 * both themes.
 */
const CTA_LIFT_CLASSES = [
  'transition-colors',
  'group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary',
  'hover:bg-primary/90 hover:text-primary-foreground hover:border-primary',
  'dark:group-hover:bg-primary dark:group-hover:border-primary',
  'dark:hover:bg-primary/90 dark:hover:border-primary',
].join(' ');

interface TopicCardProps {
  topic: LearningTopic;
  onStart: (language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean) => void;
  onStartGenerated?: (slug: string, language?: string) => void;
  onStartWalkthrough?: (slug: string, language: string) => Promise<void> | void;
  isStarting: boolean;
  /** Briefly ring + pulse this card (e.g. when arrived from dashboard search). */
  isHighlighted?: boolean;
  mastery?: { masteryLevel: string; nextReviewAt: string | null; reviewCount: number };
  categoryHex?: string;
}

export function TopicCard({ topic, onStart, onStartGenerated, onStartWalkthrough, isStarting, isHighlighted, mastery, categoryHex }: TopicCardProps) {
  const [isStartingWalkthrough, setIsStartingWalkthrough] = useState(false);
  const isLocked = topic.status === 'locked';
  const isCompleted = topic.status === 'completed';
  const masteryBadge = mastery ? MASTERY_BADGE[mastery.masteryLevel] : null;
  const isDueForReview = mastery?.nextReviewAt ? new Date(mastery.nextReviewAt) <= new Date() : false;

  const [selectedLang, setSelectedLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [selectedDialect, setSelectedDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

  const handleLangChange = (code: string) => {
    setSelectedLang(code);
    localStorage.setItem('preferred-learn-language', code);
    if (!isArabic(code)) {
      setSelectedDialect('ar');
      localStorage.setItem('preferred-learn-dialect', 'ar');
    }
  };

  const handleDialectChange = (code: string) => {
    setSelectedDialect(code);
    localStorage.setItem('preferred-learn-dialect', code);
  };

  const effectiveLang = isArabic(selectedLang) ? selectedDialect : selectedLang;

  const handleTierStart = (tier: string, forceNew = false) => {
    if (topic.isGenerated && onStartGenerated) {
      onStartGenerated(topic.slug, effectiveLang);
    } else {
      onStart(effectiveLang, forceNew, tier);
    }
  };

  const handleWalkthrough = async () => {
    if (!onStartWalkthrough || isStartingWalkthrough) return;
    setIsStartingWalkthrough(true);
    try {
      await onStartWalkthrough(topic.slug, effectiveLang);
    } finally {
      setIsStartingWalkthrough(false);
    }
  };

  const accentColor = categoryHex || 'var(--primary)';
  const spotColor = categoryHex
    ? `${categoryHex}22`
    : 'color-mix(in oklab, var(--primary) 20%, transparent)';

  return (
    <TiltCard className="h-full" disabled={isLocked} max={5}>
    <motion.div
      className="h-full"
      whileHover={!isLocked ? { y: -3 } : undefined}
      whileTap={!isLocked ? { scale: 0.995 } : undefined}
      animate={isHighlighted ? { scale: [1, 1.03, 1] } : undefined}
      transition={{ duration: 0.5 }}
    >
      {/* gap-3 overrides the shadcn Card default (gap-6): together with the header's
          pb-2 that default left 32px of dead space between the description and the
          progress / metadata rows on every card. */}
      <Card
        className={`relative h-full flex flex-col gap-3 overflow-hidden transition-all duration-300 group ${
          isHighlighted ? 'ring-2 ring-primary ring-offset-2 ring-offset-background shadow-lg shadow-primary/20 ' : ''
        }${
          isLocked
            ? 'opacity-50 border-border'
            : isCompleted
              ? 'border-border hover:shadow-lg hover:shadow-emerald-500/5'
              : 'border-border hover:shadow-lg'
        }`}
        style={!isLocked ? { borderLeftWidth: 3, borderLeftColor: accentColor } : undefined}
      >
        {!isLocked && <SpotlightOverlay color={spotColor} />}

        <CardHeader className="pb-2 relative">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm font-semibold leading-snug flex-1 group-hover:text-primary transition-colors">
              {topic.title}
            </CardTitle>
            <div className="flex items-center gap-1.5 shrink-0">
              {masteryBadge && (
                <Badge className={`text-[10px] border ${masteryBadge.className} px-1.5 py-0`}>
                  {masteryBadge.emoji} {masteryBadge.label}
                </Badge>
              )}
              {isLocked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
              {isCompleted && !masteryBadge && <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />}
            </div>
          </div>

          {isDueForReview && (
            <motion.div
              className="flex items-center gap-1 text-[11px] text-amber-500 font-medium mt-1"
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <RefreshCw className="h-3 w-3" /> Due for review
            </motion.div>
          )}

          <CardDescription className="text-xs line-clamp-1 mt-1">{topic.description}</CardDescription>
        </CardHeader>

        <CardContent className="relative mt-auto pt-0">
          {/* In-progress indicator */}
          {topic.inProgress && topic.progressData && (
            <div className="mb-3 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-amber-500" />
                  {topic.progressData.messageCount} exchanges
                </span>
                {topic.progressData.exercisesCompleted > 0 && (
                  <span className="flex items-center gap-1">
                    <Target className="h-3 w-3 text-emerald-500" />
                    {topic.progressData.exercisesCorrect}/{topic.progressData.exercisesCompleted}
                  </span>
                )}
              </div>
              <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: accentColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(Math.round((topic.progressData.messageCount / 20) * 100), 90)}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>
          )}

          {/* Metadata pills */}
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {topic.estimatedMinutes}m
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3 w-3" />
              {topic.learningObjectives.length} obj
            </span>
            <LevelBadge level={topic.level} size="sm" />
          </div>

          {/* Actions */}
          {!isLocked && (
            <div className="flex flex-col gap-2">
              {/* Language picker — own row so it never crowds the primary actions */}
              <div className="flex items-center">
                <LanguagePicker
                  selectedLang={selectedLang}
                  selectedDialect={selectedDialect}
                  onLangChange={handleLangChange}
                  onDialectChange={handleDialectChange}
                />
              </div>

              {/* Button row — Watch pinned left, primary actions clustered right. The
                  cluster wraps below Watch as ONE unit when the card is too narrow for
                  everything (the completed state — Watch + Revisit + Deep Dive — at the
                  300px rail width) instead of overflowing past the card padding, which
                  is what pushed Watch flush against the card's left border. */}
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {onStartWalkthrough && !topic.isGenerated && (
                  <button
                    type="button"
                    onClick={handleWalkthrough}
                    disabled={isStarting || isStartingWalkthrough}
                    title="Watch an interactive walkthrough of this topic"
                    aria-label="Watch walkthrough"
                    className="group/watch relative ml-0.5 mr-auto flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-2.5 text-[11px] font-medium text-primary transition-all hover:scale-[1.03] hover:border-primary/60 hover:bg-primary/10 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {isStartingWalkthrough ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Starting</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>Watch</span>
                        <span className="pointer-events-none absolute inset-0 rounded-full opacity-0 ring-2 ring-primary/40 transition-opacity group-hover/watch:opacity-100" />
                      </>
                    )}
                  </button>
                )}
                <div className="flex items-center gap-1.5">
                  {!isCompleted && (
                    <>
                      {topic.inProgress ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onStart()}
                            disabled={isStarting}
                            className={`text-xs h-7 px-2.5 ${CTA_LIFT_CLASSES}`}
                          >
                            Continue <ArrowRight className="size-3" />
                          </Button>
                          <TierMenu
                            onSelect={(tier) => handleTierStart(tier, true)}
                            disabled={isStarting}
                            label="Fresh"
                            variant="ghost"
                            className="text-xs h-7 px-2 text-muted-foreground"
                          />
                        </>
                      ) : (
                        <TierMenu
                          onSelect={(tier) => handleTierStart(tier)}
                          disabled={isStarting}
                          label="Start"
                          className={`text-xs h-7 px-3 ${CTA_LIFT_CLASSES}`}
                        />
                      )}
                    </>
                  )}
                  {isCompleted && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onStart(effectiveLang, true)}
                        disabled={isStarting}
                        className="text-xs h-7 px-2 text-muted-foreground hover:text-emerald-500"
                      >
                        <RefreshCw className="size-3" /> Revisit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onStart(effectiveLang, true, undefined, true)}
                        disabled={isStarting}
                        className="text-xs h-7 px-2 text-violet-500 border-violet-500/30 hover:bg-violet-500/10"
                      >
                        <BookOpen className="size-3" /> Deep Dive
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Locked because prerequisites aren't complete yet */}
          {isLocked && topic.lockedByPrerequisites && topic.missingPrerequisites?.length ? (
            <div className="flex items-start gap-1.5 rounded-md bg-muted/60 px-2.5 py-2 text-[11px] text-muted-foreground">
              <Lock className="mt-0.5 h-3 w-3 shrink-0" />
              <span>
                Complete first:{' '}
                <span className="font-medium text-foreground">
                  {topic.missingPrerequisites.map((p) => p.title).join(', ')}
                </span>
              </span>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
    </TiltCard>
  );
}
