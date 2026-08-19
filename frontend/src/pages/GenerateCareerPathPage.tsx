import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { careerPathService } from '@/services/career-path.service';
import { getApiErrorMessage } from '@/lib/api-error';
import { teamService } from '@/services/team.service';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { getUserTier } from '@/hooks/useSubscription';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { GradientText } from '@/components/animations/GradientText';
import { CountUp } from '@/components/animations/CountUp';
import { RotatingText } from '@/components/animations/RotatingText';
import { GradientMesh } from '@/components/animations/GradientMesh';
import {
  Loader2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  Save,
  GraduationCap,
  Target,
  MessageSquare,
  Code2,
  Database,
  Server,
  Smartphone,
  Shield,
  Cloud,
  Brain,
  Layers,
  TestTube,
  Monitor,
  Cpu,
  Globe,
  Container,
  Users,
} from 'lucide-react';
import type { CareerLevel, LearnCategory, GeneratedPathPreview, Team } from '@/types';

// ─── Constants ──────────────────────────────────────────────────────

type CareerTrack = 'IC' | 'LEADERSHIP';

// Two ladders sharing one enum. `order` is WITHIN a track; progression is
// validated per-track plus a one-way crossover from a senior-enough IC into
// the leadership ladder (Senior/Staff/Lead → Engineering Manager+).
const CAREER_LEVELS: { value: CareerLevel; label: string; description: string; icon: string; track: CareerTrack; order: number }[] = [
  { value: 'JUNIOR', label: 'Junior', description: '0-2 years, learning the fundamentals', icon: '🌱', track: 'IC', order: 1 },
  { value: 'MID_LEVEL', label: 'Mid-Level', description: '2-4 years, building independently', icon: '🚀', track: 'IC', order: 2 },
  { value: 'SENIOR', label: 'Senior', description: '5-8 years, deep expertise & mentoring', icon: '⭐', track: 'IC', order: 3 },
  { value: 'STAFF', label: 'Staff', description: '8+ years, cross-team technical impact', icon: '🏗️', track: 'IC', order: 4 },
  { value: 'LEAD', label: 'Lead', description: 'Technical vision & leadership', icon: '👑', track: 'IC', order: 5 },
  { value: 'ENGINEERING_MANAGER', label: 'Engineering Manager', description: 'Leads a team — people & delivery', icon: '🧭', track: 'LEADERSHIP', order: 1 },
  { value: 'DIRECTOR', label: 'Director', description: 'Leads managers & a department', icon: '🎖️', track: 'LEADERSHIP', order: 2 },
  { value: 'VP_ENGINEERING', label: 'VP Engineering', description: 'Org-wide engineering leadership', icon: '🏛️', track: 'LEADERSHIP', order: 3 },
  { value: 'CTO', label: 'CTO', description: 'Executive tech vision & strategy', icon: '👔', track: 'LEADERSHIP', order: 4 },
];

// IC levels senior enough to fork into the leadership ladder.
const IC_LEADERSHIP_ENTRY: CareerLevel[] = ['SENIOR', 'STAFF', 'LEAD'];

const levelMeta = (value: CareerLevel) => CAREER_LEVELS.find((l) => l.value === value)!;

function isValidProgression(current: CareerLevel, target: CareerLevel): boolean {
  const c = levelMeta(current);
  const t = levelMeta(target);
  if (c.track === t.track) return t.order > c.order;
  if (c.track === 'IC' && t.track === 'LEADERSHIP') return IC_LEADERSHIP_ENTRY.includes(current);
  return false;
}

const TRACKS: { value: LearnCategory; label: string; icon: React.ElementType; color: string; description: string }[] = [
  { value: 'FRONTEND', label: 'Frontend', icon: Monitor, color: 'text-blue-500 bg-blue-50 border-blue-200', description: 'React, TypeScript, CSS, Web APIs' },
  { value: 'BACKEND', label: 'Backend', icon: Server, color: 'text-green-500 bg-green-50 border-green-200', description: 'APIs, Databases, Microservices' },
  { value: 'FULLSTACK', label: 'Fullstack', icon: Layers, color: 'text-violet-500 bg-violet-50 border-violet-200', description: 'End-to-end development' },
  { value: 'MOBILE', label: 'Mobile', icon: Smartphone, color: 'text-orange-500 bg-orange-50 border-orange-200', description: 'iOS, Android, React Native, Flutter' },
  { value: 'DEVOPS', label: 'DevOps', icon: Container, color: 'text-cyan-500 bg-cyan-50 border-cyan-200', description: 'CI/CD, Docker, Kubernetes' },
  { value: 'CLOUD_ARCHITECTURE', label: 'Cloud Architecture', icon: Cloud, color: 'text-sky-500 bg-sky-50 border-sky-200', description: 'AWS, GCP, Azure, Cloud-native' },
  { value: 'DATA_ENGINEERING', label: 'Data Engineering', icon: Database, color: 'text-amber-500 bg-amber-50 border-amber-200', description: 'Pipelines, ETL, Warehousing' },
  { value: 'AI_ML', label: 'AI / ML', icon: Brain, color: 'text-pink-500 bg-pink-50 border-pink-200', description: 'Machine Learning, Deep Learning, MLOps' },
  { value: 'SECURITY', label: 'Security', icon: Shield, color: 'text-red-500 bg-red-50 border-red-200', description: 'AppSec, Threat Modeling, Compliance' },
  { value: 'SYSTEM_DESIGN', label: 'System Design', icon: Cpu, color: 'text-indigo-500 bg-indigo-50 border-indigo-200', description: 'Scalability, Distributed Systems' },
  { value: 'MICROSERVICES', label: 'Microservices', icon: Globe, color: 'text-teal-500 bg-teal-50 border-teal-200', description: 'Service architecture, gRPC, Messaging' },
  { value: 'TESTING', label: 'Testing & QA', icon: TestTube, color: 'text-emerald-500 bg-emerald-50 border-emerald-200', description: 'Test strategy, Automation, TDD' },
  { value: 'DATA_STRUCTURES', label: 'Data Structures', icon: Code2, color: 'text-fuchsia-500 bg-fuchsia-50 border-fuchsia-200', description: 'Algorithms, Problem Solving' },
  { value: 'KUBERNETES', label: 'Kubernetes', icon: Container, color: 'text-blue-600 bg-blue-50 border-blue-200', description: 'K8s, Orchestration, Helm' },
  { value: 'SRE', label: 'SRE', icon: Server, color: 'text-yellow-600 bg-yellow-50 border-yellow-200', description: 'Reliability, SLOs, Incident Response' },
  { value: 'DISTRIBUTED_SYSTEMS', label: 'Distributed Systems', icon: Globe, color: 'text-purple-500 bg-purple-50 border-purple-200', description: 'Consensus, CAP, Replication' },
];

const STEPS = ['Track', 'Level', 'Goal', 'Preview'] as const;

// ─── Component ──────────────────────────────────────────────────────

export default function GenerateCareerPathPage() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const user = useAuthStore((s) => s.user);
  const lockFreeCareerPath = useAuthStore((s) => s.lockFreeCareerPath);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const setAiOutage = useChatStore((s) => s.setAiOutage);
  const teamsEnabled = useFeatureFlagStore((s) => s.isEnabled('teams'));
  const isFreeUser = getUserTier(user) === 'free';

  const [step, setStep] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState<LearnCategory | null>(null);
  const [pathType, setPathType] = useState<CareerTrack>('IC');
  const [currentLevel, setCurrentLevel] = useState<CareerLevel | null>(null);
  const [targetLevel, setTargetLevel] = useState<CareerLevel | null>(null);
  const [goal, setGoal] = useState('');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<GeneratedPathPreview | null>(null);

  // Team state
  const [teams, setTeams] = useState<Team[]>([]);
  const [isTeamMode, setIsTeamMode] = useState(false);
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const selectedTrackInfo = TRACKS.find((t) => t.value === selectedTrack);

  // Level options depend on the chosen ladder. On the leadership ladder, a
  // senior-enough IC can appear as a "current" level (the crossover), while
  // targets are always leadership roles more senior than the current one.
  const currentLevelOptions = CAREER_LEVELS.filter((l) =>
    pathType === 'IC'
      ? l.track === 'IC'
      : l.track === 'LEADERSHIP' || IC_LEADERSHIP_ENTRY.includes(l.value),
  );
  const targetLevelOptions = CAREER_LEVELS.filter(
    (l) => l.track === pathType && (!currentLevel || isValidProgression(currentLevel, l.value)),
  );

  // Switching ladders invalidates prior level picks.
  function selectPathType(next: CareerTrack) {
    if (next === pathType) return;
    setPathType(next);
    setCurrentLevel(null);
    setTargetLevel(null);
  }

  const selectedTeams = teams.filter((t) => selectedTeamIds.includes(t.id));
  // Full team details (with members) — fetched when teams are selected
  const [teamDetails, setTeamDetails] = useState<Record<string, Team>>({});

  // Aggregate all members across selected teams (deduplicated by userId)
  const allSelectedTeamMembers = (() => {
    const seen = new Set<string>();
    const members: Team['members'][number][] = [];
    for (const teamId of selectedTeamIds) {
      const team = teamDetails[teamId];
      if (!team?.members) continue;
      for (const member of team.members) {
        if (!seen.has(member.userId)) {
          seen.add(member.userId);
          members.push(member);
        }
      }
    }
    return members;
  })();

  useEffect(() => {
    // Teams are optional here (they only enable "team mode"), and the feature
    // is flag-gated on the backend — so skip the fetch entirely while the flag
    // is off, and ignore ?teamId= deep links so team mode can't half-activate.
    if (!teamsEnabled) return;
    teamService.getMyTeams({ suppressErrorToast: true }).then(setTeams).catch(() => {});
    const teamId = searchParams.get('teamId');
    if (teamId) {
      setIsTeamMode(true);
      setSelectedTeamIds([teamId]);
    }
  }, [searchParams, teamsEnabled]);

  // Entry gate: a free user who already spent their one AI career path can't
  // open the generator — surface the upgrade modal and bounce to the list.
  useEffect(() => {
    if (user?.freeCareerPathLocked) {
      setShowUpgradeToPro(true, 'career');
      navigate('/career-paths');
    }
  }, [user?.freeCareerPathLocked, setShowUpgradeToPro, navigate]);

  // Fetch full team details (with members) when selection changes
  useEffect(() => {
    for (const teamId of selectedTeamIds) {
      if (!teamDetails[teamId]) {
        teamService.getTeam(teamId).then((team) => {
          setTeamDetails((prev) => ({ ...prev, [teamId]: team }));
        }).catch(() => {});
      }
    }
   
  }, [selectedTeamIds, teamDetails]);

  // Streamed so the request survives a long generation: a non-streaming POST
  // for a big (esp. leadership) curriculum outlasts CloudFront's 60s origin
  // idle timeout and 504s. The SSE endpoint heartbeats until the parsed path
  // arrives in a `done` frame.
  function handleGenerate() {
    if (!selectedTrack || !currentLevel || !targetLevel) return;
    setGenerating(true);
    setError('');
    careerPathService.generatePathStream(
      selectedTrack,
      currentLevel,
      targetLevel,
      goal || undefined,
      (path) => {
        setPreview(path);
        setStep(3);
        setGenerating(false);
      },
      (message, code) => {
        if (code === 'UPGRADE_REQUIRED') {
          lockFreeCareerPath();
          setShowUpgradeToPro(true, 'career');
          navigate('/career-paths');
          return;
        }
        if (code === 'AI_UNAVAILABLE') {
          // Platform AI outage — raise the app-wide banner; the honest sanitized
          // message also shows inline below.
          setAiOutage(true);
        }
        setError(message || 'Failed to generate path. Please try again.');
        setGenerating(false);
      },
    );
  }

  async function handleSave() {
    if (!preview) return;
    try {
      setSaving(true);
      setError('');
      await careerPathService.saveGeneratedPath(
        preview,
        isTeamMode && selectedTeamIds.length > 0 ? selectedTeamIds[0] : undefined,
        isTeamMode && selectedMemberIds.length > 0 ? selectedMemberIds : undefined,
        { suppressErrorToast: true },
      );
      // Free user just spent their one free AI career path — lock optimistically
      // so the generator is gated immediately (server confirms on next load).
      if (isFreeUser) lockFreeCareerPath();
      navigate('/career-paths');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; code?: string } } };
      if (axiosErr.response?.data?.code === 'UPGRADE_REQUIRED') {
        lockFreeCareerPath();
        setShowUpgradeToPro(true, 'career');
        navigate('/career-paths');
        return;
      }
      setError(getApiErrorMessage(err).message);
      setSaving(false);
    }
  }

  function toggleMember(userId: string) {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  function toggleAllMembers() {
    if (allSelectedTeamMembers.length === 0) return;
    if (selectedMemberIds.length === allSelectedTeamMembers.length) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(allSelectedTeamMembers.map((m) => m.userId));
    }
  }

  function canGoNext(): boolean {
    switch (step) {
      case 0: return !!selectedTrack;
      case 1: return !!currentLevel && !!targetLevel;
      case 2: return true; // goal is optional
      default: return false;
    }
  }

  function handleNext() {
    if (step === 2) {
      handleGenerate();
    } else if (canGoNext()) {
      setStep(step + 1);
    }
  }

  function handleBack() {
    if (step === 3) {
      setPreview(null);
      setStep(2);
    } else if (step > 0) {
      setStep(step - 1);
    } else {
      navigate('/career-paths');
    }
  }

  const totalTopics = preview
    ? preview.phases.reduce((sum, p) => sum + p.topics.length, 0)
    : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            {step === 0 ? 'Back' : 'Previous'}
          </Button>

          {/* Stepper */}
          <div className="flex items-center gap-1 sm:gap-2">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center">
                <div
                  className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    i === step
                      ? 'bg-primary text-primary-foreground'
                      : i < step
                        ? 'bg-green-500/15 text-green-700 dark:text-green-300'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {i < step ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <span className="w-3.5 text-center">{i + 1}</span>
                  )}
                  <span className="hidden sm:inline">{label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-4 sm:w-8 h-0.5 mx-0.5 ${i < step ? 'bg-green-300' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          <div className="w-20" /> {/* spacer for symmetry */}
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 flex flex-col">
        {/* Step 0: Track Selection */}
        {step === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
            <div className="max-w-3xl w-full">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold mb-2">What do you want to master?</h1>
                <p className="text-muted-foreground text-lg">
                  Choose your learning track and we'll build a personalized path
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {TRACKS.map((track) => {
                  const Icon = track.icon;
                  const isSelected = selectedTrack === track.value;
                  const colorParts = track.color.split(' ');
                  return (
                    <TiltCard key={track.value} className="h-full" max={5}>
                    <Card
                      className={`group relative h-full overflow-hidden cursor-pointer transition-all hover:shadow-md ${
                        isSelected
                          ? `ring-2 ring-primary border-primary shadow-md`
                          : 'hover:border-gray-300'
                      }`}
                      onClick={() => {
                        setSelectedTrack(track.value);
                      }}
                    >
                      <SpotlightOverlay color="color-mix(in oklab, var(--primary) 16%, transparent)" />
                      <CardContent className="relative pt-5 pb-4 text-center">
                        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${colorParts[1]} ${colorParts[2]} border mb-3`}>
                          <Icon className={`w-6 h-6 ${colorParts[0]}`} />
                        </div>
                        <p className="font-semibold text-sm">{track.label}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {track.description}
                        </p>
                        {isSelected ? (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleNext();
                            }}
                            className="mt-3 w-full"
                          >
                            Continue
                            <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        ) : null}
                      </CardContent>
                    </Card>
                    </TiltCard>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Level Selection */}
        {step === 1 && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
            <div className="max-w-2xl w-full">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-muted text-sm text-muted-foreground mb-4">
                  {selectedTrackInfo && <selectedTrackInfo.icon className="w-4 h-4" />}
                  {selectedTrackInfo?.label}
                </div>
                <h1 className="text-3xl font-bold mb-2">Where are you now & where do you want to go?</h1>
                <p className="text-muted-foreground">Select your current level and target level</p>
              </div>

              {/* Track type: technical (IC) vs leadership ladder */}
              <div className="flex justify-center mb-8">
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-muted">
                  {([
                    { value: 'IC' as const, label: 'Technical (IC)', icon: Code2 },
                    { value: 'LEADERSHIP' as const, label: 'Leadership', icon: Users },
                  ]).map((opt) => {
                    const Icon = opt.icon;
                    const active = pathType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => selectPathType(opt.value)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          active
                            ? 'bg-background shadow-sm text-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {pathType === 'LEADERSHIP' && (
                <p className="text-xs text-muted-foreground text-center -mt-4 mb-6">
                  Already an individual contributor? Pick your current IC level — we'll map the jump into leadership.
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Current Level */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-600">
                    <GraduationCap className="w-5 h-5" />
                    I'm currently
                  </h3>
                  <div className="space-y-2">
                    {currentLevelOptions.map((level) => {
                      const isSelected = currentLevel === level.value;
                      return (
                        <button
                          key={level.value}
                          onClick={() => {
                            setCurrentLevel(level.value);
                            if (targetLevel && !isValidProgression(level.value, targetLevel)) {
                              setTargetLevel(null);
                            }
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-sm'
                              : 'border-transparent bg-muted/50 hover:bg-muted'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{level.icon}</span>
                            <div className="flex-1">
                              <p className="font-medium">{level.label}</p>
                              <p className="text-xs text-muted-foreground">{level.description}</p>
                            </div>
                            {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Target Level */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-600">
                    <Target className="w-5 h-5" />
                    I want to become
                  </h3>
                  <div className="space-y-2">
                    {targetLevelOptions.map((level) => {
                      const isSelected = targetLevel === level.value;
                      return (
                        <button
                          key={level.value}
                          onClick={() => setTargetLevel(level.value)}
                          className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-green-500 bg-green-50 shadow-sm'
                              : 'border-transparent bg-muted/50 hover:bg-muted'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{level.icon}</span>
                            <div className="flex-1">
                              <p className="font-medium">{level.label}</p>
                              <p className="text-xs text-muted-foreground">{level.description}</p>
                            </div>
                            {isSelected && <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                    {currentLevel && targetLevelOptions.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-6">
                        You're already at the highest level!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Arrow visualization */}
              {currentLevel && targetLevel && (
                <div className="flex items-center justify-center gap-3 mt-8 py-3 px-6 rounded-xl bg-muted/50">
                  <span className="text-xl">{CAREER_LEVELS.find((l) => l.value === currentLevel)?.icon}</span>
                  <span className="font-medium">{CAREER_LEVELS.find((l) => l.value === currentLevel)?.label}</span>
                  <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  <span className="text-xl">{CAREER_LEVELS.find((l) => l.value === targetLevel)?.icon}</span>
                  <span className="font-medium">{CAREER_LEVELS.find((l) => l.value === targetLevel)?.label}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    {selectedTrackInfo?.label}
                  </span>
                </div>
              )}

              <div className="flex justify-center mt-8">
                <Button size="lg" onClick={handleNext} disabled={!canGoNext()} className="px-10">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Goal + Generate */}
        {step === 2 && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
            <div className="max-w-lg w-full">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                  <MessageSquare className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Any specific goals?</h1>
                <p className="text-muted-foreground">
                  Tell us more so AI can tailor the path to your needs (optional)
                </p>
              </div>

              {/* Summary card */}
              <Card className="mb-6">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {selectedTrackInfo && (
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedTrackInfo.color.split(' ')[1]} border ${selectedTrackInfo.color.split(' ')[2]}`}>
                          <selectedTrackInfo.icon className={`w-5 h-5 ${selectedTrackInfo.color.split(' ')[0]}`} />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold">{selectedTrackInfo?.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {CAREER_LEVELS.find((l) => l.value === currentLevel)?.label} → {CAREER_LEVELS.find((l) => l.value === targetLevel)?.label}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setStep(0)} className="text-xs">
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3 mb-8">
                <Input
                  placeholder="e.g., Prepare for FAANG interviews..."
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  maxLength={200}
                  className="h-12 text-base"
                />
                <div className="flex flex-wrap gap-2">
                  {['Career switch', 'FAANG prep', 'Lead a team', 'Go freelance'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setGoal(suggestion)}
                      className="px-3 py-1 rounded-full border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {/* Team toggle */}
              {teams.length > 0 && (
                <Card className={`${isTeamMode ? 'border-violet-300 bg-violet-50/30' : ''}`}>
                  <CardContent className="py-4 space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isTeamMode}
                        onChange={(e) => {
                          setIsTeamMode(e.target.checked);
                          if (!e.target.checked) {
                            setSelectedTeamIds([]);
                            setSelectedMemberIds([]);
                          }
                        }}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-violet-500" />
                        <span className="font-medium text-sm">Generate for my team</span>
                      </div>
                    </label>

                    {isTeamMode && (
                      <div className="space-y-2 pl-7">
                        <p className="text-xs text-muted-foreground mb-1">Select teams to assign this path to:</p>
                        {teams.map((team) => {
                          const isChecked = selectedTeamIds.includes(team.id);
                          return (
                            <label
                              key={team.id}
                              className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                                isChecked ? 'bg-violet-50 border border-violet-200' : 'hover:bg-muted/50 border border-transparent'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  setSelectedTeamIds((prev) =>
                                    isChecked ? prev.filter((id) => id !== team.id) : [...prev, team.id],
                                  );
                                  setSelectedMemberIds([]);
                                }}
                                className="w-4 h-4 rounded border-gray-300"
                              />
                              <div className="flex-1">
                                <span className="text-sm font-medium">{team.name}</span>
                                <span className="text-xs text-muted-foreground ml-2">
                                  ({team._count.members} members)
                                </span>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {generating ? (
                <div className="relative mt-6 overflow-hidden rounded-2xl border bg-card p-8 text-center">
                  <GradientMesh />
                  <div className="relative flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-lg font-semibold">
                      <RotatingText
                        interval={2200}
                        words={[
                          'Mapping your milestones…',
                          'Sequencing the phases…',
                          'Filling curriculum gaps…',
                          'Matching topics to your level…',
                          'Almost there…',
                        ]}
                      />
                    </p>
                    <p className="text-xs text-muted-foreground max-w-sm">
                      Designing your curriculum — this can take up to a minute for senior and
                      leadership paths. Please keep this tab open.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={handleGenerate}
                    disabled={isTeamMode && selectedTeamIds.length === 0}
                    className="w-full h-14 text-base mt-6"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate My Learning Path
                  </Button>

                  {error && (
                    <p className="text-sm text-destructive text-center mt-3">{error}</p>
                  )}

                  <p className="text-xs text-muted-foreground text-center mt-3">
                    AI will create a personalized curriculum using existing topics and generating
                    new ones to fill gaps
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 3 && preview && (
          <div className="flex-1 px-4 py-8">
            <div className="max-w-3xl mx-auto">
              {/* Header Card */}
              <Card className="mb-8 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl">
                        <GradientText>{preview.pathName}</GradientText>
                      </CardTitle>
                      <CardDescription className="mt-2 text-base">
                        {preview.description}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-4">
                    <Badge variant="outline" className="py-1">
                      <Clock className="w-3.5 h-3.5 mr-1.5" />
                      ~<CountUp value={preview.estimatedWeeks} />&nbsp;weeks
                    </Badge>
                    <Badge variant="outline" className="py-1">
                      <CountUp value={totalTopics} />&nbsp;topics
                    </Badge>
                    <Badge variant="outline" className="py-1">
                      <CountUp value={preview.phases.length} />&nbsp;phases
                    </Badge>
                  </div>
                </CardHeader>
              </Card>

              {/* Phases Timeline */}
              <div className="relative">
                {preview.phases.map((phase, phaseIdx) => (
                  <motion.div
                    key={phaseIdx}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: phaseIdx * 0.08 }}
                    className="relative pl-10 pb-8 last:pb-0"
                  >
                    {/* Timeline line */}
                    {phaseIdx < preview.phases.length - 1 && (
                      <div className="absolute left-[18px] top-10 bottom-0 w-0.5 bg-border" />
                    )}
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-0 w-9 h-9 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">{phaseIdx + 1}</span>
                    </div>

                    <div className="mb-3">
                      <h3 className="font-bold text-lg">{phase.name}</h3>
                      {phase.description && (
                        <p className="text-sm text-muted-foreground">{phase.description}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      {phase.topics.map((topic, topicIdx) => (
                        <div
                          key={topicIdx}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg border bg-card hover:shadow-sm transition-shadow"
                        >
                          <span className="text-xs text-muted-foreground font-mono w-5 flex-shrink-0">
                            {topicIdx + 1}.
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{topic.title}</p>
                            {topic.description && (
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                {topic.description}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {topic.estimatedMinutes && (
                              <span className="text-xs text-muted-foreground">
                                {topic.estimatedMinutes}m
                              </span>
                            )}
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${
                                topic.isExisting
                                  ? 'border-green-200 text-green-600 bg-green-50'
                                  : 'border-blue-200 text-blue-600 bg-blue-50'
                              }`}
                            >
                              {topic.isExisting ? 'Curriculum' : 'AI'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Team member assignment */}
              {isTeamMode && allSelectedTeamMembers.length > 0 && (
                <Card className="mt-8 border-violet-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Users className="w-4 h-4 text-violet-500" />
                        Assign to team members
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={toggleAllMembers} className="text-xs">
                        {selectedMemberIds.length === allSelectedTeamMembers.length ? 'Deselect all' : 'Select all'}
                      </Button>
                    </div>
                    <CardDescription>
                      Choose which members from {selectedTeams.map((t) => t.name).join(', ')} should be assigned this path
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* All members shortcut */}
                    <label
                      className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors mb-2 border ${
                        selectedMemberIds.length === allSelectedTeamMembers.length
                          ? 'bg-violet-100 border-violet-300'
                          : 'bg-muted/30 border-transparent hover:bg-muted/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMemberIds.length === allSelectedTeamMembers.length}
                        onChange={toggleAllMembers}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-semibold">All members</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          ({allSelectedTeamMembers.length} members)
                        </span>
                      </div>
                    </label>

                    <div className="space-y-1">
                      {allSelectedTeamMembers.map((member) => (
                        <label
                          key={member.userId}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                            selectedMemberIds.includes(member.userId)
                              ? 'bg-violet-50 border border-violet-200'
                              : 'hover:bg-muted/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedMemberIds.includes(member.userId)}
                            onChange={() => toggleMember(member.userId)}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{member.user?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground truncate">{member.user?.email}</p>
                          </div>
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {member.role.toLowerCase()}
                          </Badge>
                        </label>
                      ))}
                    </div>
                    {selectedMemberIds.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-3">
                        {selectedMemberIds.length} member{selectedMemberIds.length > 1 ? 's' : ''} will be assigned this path
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="sticky bottom-0 bg-background/95 backdrop-blur border-t mt-8 -mx-4 px-4 py-4">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                  {isFreeUser ? (
                    <Button variant="outline" onClick={() => setShowUpgradeToPro(true, 'career')}>
                      <Sparkles className="w-4 h-4 mr-1" />
                      Upgrade to refine
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => { setPreview(null); setStep(2); }}>
                      <ArrowLeft className="w-4 h-4 mr-1" />
                      Regenerate
                    </Button>
                  )}
                  <div className="flex items-center gap-3">
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <Button size="lg" onClick={handleSave} disabled={saving || (isTeamMode && selectedMemberIds.length === 0)}>
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      {isTeamMode
                        ? `Save & Assign to ${selectedMemberIds.length} Member${selectedMemberIds.length !== 1 ? 's' : ''}`
                        : 'Save & Start Learning'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
