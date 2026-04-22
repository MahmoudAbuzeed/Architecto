import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { LEARNING_TRACKS } from '@/lib/learning-tracks';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { cn } from '@/lib/utils';
import { Check, Loader2, ArrowRight, Component, Globe, Smartphone, BarChart3, Cloud, FlaskConical, RefreshCw, LayoutDashboard, Palette, BookOpen } from 'lucide-react';
import type { LearningTrack } from '@/types';
import { SEO } from '@/components/SEO';

const TRACK_ICONS: Record<string, React.ReactNode> = {
  Component: <Component className="h-5 w-5" />,
  Globe: <Globe className="h-5 w-5" />,
  Smartphone: <Smartphone className="h-5 w-5" />,
  BarChart3: <BarChart3 className="h-5 w-5" />,
  Cloud: <Cloud className="h-5 w-5" />,
  FlaskConical: <FlaskConical className="h-5 w-5" />,
  RefreshCw: <RefreshCw className="h-5 w-5" />,
  LayoutDashboard: <LayoutDashboard className="h-5 w-5" />,
  Palette: <Palette className="h-5 w-5" />,
  BookOpen: <BookOpen className="h-5 w-5" />,
};

const trackColorMap: Record<string, { border: string; bg: string; text: string }> = {
  blue: { border: 'border-blue-500', bg: 'bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400' },
  pink: { border: 'border-pink-500', bg: 'bg-pink-500/15', text: 'text-pink-600 dark:text-pink-400' },
  purple: { border: 'border-purple-500', bg: 'bg-purple-500/15', text: 'text-purple-600 dark:text-purple-400' },
  amber: { border: 'border-amber-500', bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400' },
  indigo: { border: 'border-indigo-500', bg: 'bg-indigo-500/15', text: 'text-indigo-600 dark:text-indigo-400' },
  violet: { border: 'border-violet-500', bg: 'bg-violet-500/15', text: 'text-violet-600 dark:text-violet-400' },
  emerald: { border: 'border-emerald-500', bg: 'bg-emerald-500/15', text: 'text-emerald-600 dark:text-emerald-400' },
  fuchsia: { border: 'border-fuchsia-500', bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-600 dark:text-fuchsia-400' },
  orange: { border: 'border-orange-500', bg: 'bg-orange-500/15', text: 'text-orange-600 dark:text-orange-400' },
};

export function OnboardingTrackPage() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuthStore();
  const [selectedTrack, setSelectedTrack] = useState<LearningTrack>('SYSTEM_DESIGN');
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    setSaving(true);
    try {
      await updateProfile({ primaryTrack: selectedTrack });
      navigate('/dashboard', { replace: true });
    } catch {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <SEO title="Pick your track" description="Choose your primary learning track on Architecto." path="/onboarding/track" />
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <OjitectoLogo size={64} />
          </div>
          <h1 className="text-2xl font-semibold leading-none">
            Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! What do you want to master?
          </h1>
          <CardDescription>
            Pick your primary learning track. You can always change this later or explore other tracks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {LEARNING_TRACKS.map((track) => {
              const colors = trackColorMap[track.color] ?? trackColorMap.blue;
              const selected = selectedTrack === track.value;
              return (
                <button
                  key={track.value}
                  type="button"
                  onClick={() => setSelectedTrack(track.value)}
                  className={cn(
                    'relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all hover:shadow-md',
                    selected
                      ? `${colors.border} bg-${track.color}-500/5`
                      : 'border-border hover:border-muted-foreground/30',
                  )}
                >
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', colors.bg, colors.text)}>
                    {TRACK_ICONS[track.icon]}
                  </div>
                  <span className="text-xs font-semibold leading-tight">{track.label}</span>
                  {selected && (
                    <div className={cn('absolute top-1.5 right-1.5 h-4 w-4 rounded-full flex items-center justify-center', `bg-${track.color}-500`)}>
                      <Check className="h-2.5 w-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3">
            <Button className="w-full max-w-xs" size="lg" onClick={handleContinue} disabled={saving}>
              {saving ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
              ) : (
                <>Continue <ArrowRight className="ml-2 h-4 w-4" /></>
              )}
            </Button>
            <button
              type="button"
              onClick={() => navigate('/dashboard', { replace: true })}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Skip for now
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
