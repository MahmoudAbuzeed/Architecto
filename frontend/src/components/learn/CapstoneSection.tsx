import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Lock, CheckCircle2, Circle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightCard } from '@/components/animations/SpotlightCard';
import { fadeUp, staggerContainer } from '@/lib/motion';
import { learnService, type Capstone } from '@/services/learn.service';
import { chatService } from '@/services/chat.service';
import { buildChallengeSeedPrompt } from '@/lib/challenge';
import { log } from '@/lib/log';

interface CapstoneSectionProps {
  category: string;
}

/**
 * Capstone projects for a category: bundles of topics that, once all completed,
 * unlock a portfolio-grade design build (a Phase-2 challenge). The payoff of the
 * "learn it, then build it" loop.
 */
export function CapstoneSection({ category }: CapstoneSectionProps) {
  const navigate = useNavigate();
  const [capstones, setCapstones] = useState<Capstone[]>([]);
  const [launchingId, setLaunchingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    learnService
      .getCapstones(category)
      .then((data) => {
        if (active) setCapstones(data);
      })
      .catch((e) => log.error('Failed to load capstones', e));
    return () => {
      active = false;
    };
  }, [category]);

  const handleBuild = async (capstone: Capstone) => {
    if (!capstone.challenge || launchingId) return;
    setLaunchingId(capstone.id);
    try {
      const { sessionId } = await chatService.createSession(
        capstone.challenge.title,
        buildChallengeSeedPrompt(capstone.challenge),
        undefined,
        'DESIGN',
        undefined,
        {
          topicSlug: capstone.challenge.relatedTopicSlugs[0],
          difficultyTier: capstone.challenge.difficultyTier,
        },
      );
      navigate(`/session/${sessionId}`);
    } catch (e) {
      log.error('Failed to launch capstone build', e);
      setLaunchingId(null);
    }
  };

  if (capstones.length === 0) return null;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex items-center gap-2">
        <Trophy className="h-4 w-4 text-amber-500" />
        <h3 className="text-sm font-semibold">Capstone projects</h3>
        <span className="text-xs text-muted-foreground">
          Complete the topics, then build the real thing
        </span>
      </div>

      <motion.div
        className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {capstones.map((c) => {
          const pct = c.totalTopics > 0 ? Math.round((c.completedCount / c.totalTopics) * 100) : 0;
          return (
            <motion.div key={c.id} variants={fadeUp} className="h-full">
            <TiltCard className="h-full" max={4}>
            <SpotlightCard className="h-full rounded-xl border bg-card p-4 transition-shadow duration-300 hover:shadow-lg">
              <div className="relative z-10 flex h-full flex-col">
              <p className="text-sm font-semibold">{c.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.description}</p>

              {/* Progress */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{c.completedCount}/{c.totalTopics} topics</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Member topics */}
              <ul className="mt-3 space-y-1">
                {c.topics.map((t) => (
                  <li key={t.slug} className="flex items-center gap-1.5 text-[11px]">
                    {t.completed ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0 text-muted-foreground/40" />
                    )}
                    <span className={t.completed ? 'text-foreground' : 'text-muted-foreground'}>
                      {t.title}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex-1" />
              <Button
                size="sm"
                className="w-full gap-2 text-xs"
                disabled={!c.unlocked || !c.challenge || launchingId === c.id}
                onClick={() => handleBuild(c)}
              >
                {launchingId === c.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : c.unlocked ? (
                  <ArrowRight className="h-3.5 w-3.5" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
                {c.unlocked ? 'Build the capstone' : 'Complete topics to unlock'}
              </Button>
              </div>
            </SpotlightCard>
            </TiltCard>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
