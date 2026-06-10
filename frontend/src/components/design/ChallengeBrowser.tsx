import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dumbbell, ClipboardCheck, ArrowRight, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { learnService, type SuggestedChallenge } from '@/services/learn.service';
import { chatService } from '@/services/chat.service';
import { buildChallengeSeedPrompt } from '@/lib/challenge';
import { log } from '@/lib/log';

const TIER_LABELS: Record<SuggestedChallenge['difficultyTier'], string> = {
  learn: 'Starter',
  challenge: 'Challenge',
  expert: 'Expert',
};

const TIER_STYLES: Record<SuggestedChallenge['difficultyTier'], string> = {
  learn: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  challenge: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  expert: 'bg-red-500/10 text-red-600 border-red-500/20',
};

const TIER_ORDER: SuggestedChallenge['difficultyTier'][] = ['learn', 'challenge', 'expert'];

export function ChallengeBrowser() {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState<SuggestedChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [launchingId, setLaunchingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    learnService
      .getDesignChallenges()
      .then((data) => {
        if (active) setChallenges(data);
      })
      .catch((e) => log.error('Failed to load design challenges', e))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStart = async (challenge: SuggestedChallenge) => {
    if (launchingId) return;
    setLaunchingId(challenge.id);
    try {
      const { sessionId } = await chatService.createSession(
        challenge.title,
        buildChallengeSeedPrompt(challenge),
        undefined,
        'DESIGN',
        undefined,
        // Provenance so the rubric-aware scorer can grade this design against
        // the same challenge (resolved via getChallengeForTopic on the slug).
        {
          topicSlug: challenge.relatedTopicSlugs[0],
          difficultyTier: challenge.difficultyTier,
        },
      );
      navigate(`/session/${sessionId}`);
    } catch (e) {
      log.error('Failed to start challenge', e);
      setLaunchingId(null);
    }
  };

  if (loading || challenges.length === 0) return null;

  return (
    <div className="mb-8 rounded-xl border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Dumbbell className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Practice challenges</p>
          <p className="text-xs text-muted-foreground">
            Sharpen the skill that gets you promoted — design a real system against a rubric.
          </p>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {open && (
        <div className="space-y-5 border-t px-5 py-4">
          {TIER_ORDER.map((tier) => {
            const tierChallenges = challenges.filter((c) => c.difficultyTier === tier);
            if (tierChallenges.length === 0) return null;
            return (
              <div key={tier}>
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="outline" className={TIER_STYLES[tier]}>
                    {TIER_LABELS[tier]}
                  </Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tierChallenges.map((challenge) => (
                    <div
                      key={challenge.id}
                      className="flex flex-col rounded-lg border bg-background p-4"
                    >
                      <p className="text-sm font-semibold">{challenge.title}</p>
                      <p className="mt-1 line-clamp-3 flex-1 text-xs text-muted-foreground">
                        {challenge.prompt}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <ClipboardCheck className="h-3 w-3" />
                          {challenge.rubric.length} requirements
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 gap-1 text-xs"
                          disabled={launchingId === challenge.id}
                          onClick={() => handleStart(challenge)}
                        >
                          {launchingId === challenge.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <ArrowRight className="h-3 w-3" />
                          )}
                          Start
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
