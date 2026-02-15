import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { learnService } from '@/services/learn.service';
import type { LearnerProgress, LearningTopic } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  GraduationCap,
  BookOpen,
  Trophy,
  Star,
  Clock,
  Lock,
  CheckCircle,
  Play,
  ArrowRight,
  Loader2,
  RefreshCw,
  Zap,
  Target,
} from 'lucide-react';

export function LearnPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<LearnerProgress | null>(null);
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [progressData, topicsData] = await Promise.all([
        learnService.getProfile(),
        learnService.getTopics(),
      ]);
      setProgress(progressData);
      setTopics(topicsData);
    } catch (error) {
      console.error('Failed to load learn data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartAssessment = async () => {
    try {
      setIsStarting(true);
      const { sessionId } = await learnService.startAssessment();
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to start assessment:', error);
    } finally {
      setIsStarting(false);
    }
  };

  const handleStartTopic = async (slug: string) => {
    try {
      setIsStarting(true);
      const { sessionId } = await learnService.startTopic(slug);
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to start topic:', error);
    } finally {
      setIsStarting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const assessmentDone = progress?.profile.assessmentCompleted;

  // If no assessment done, show welcome screen
  if (!assessmentDone) {
    return <AssessmentWelcome onStart={handleStartAssessment} isStarting={isStarting} />;
  }

  // After assessment: show full learn dashboard
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Header with Level + XP */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <GraduationCap className="h-6 sm:h-8 w-6 sm:w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold">Learn Mode</h1>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base">
            Master system design through AI-guided lessons
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <LevelBadge level={progress!.profile.level} />
          <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-yellow-500/10 text-yellow-600 text-xs sm:text-sm font-medium">
            <Star className="h-3.5 sm:h-4 w-3.5 sm:w-4" />
            {progress!.profile.xp} XP
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleStartAssessment}
            disabled={isStarting}
            className="text-xs sm:text-sm"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            <span className="hidden sm:inline">Retake </span>Assessment
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.topicsCompleted}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.topicsAvailable}</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-500/10 p-2">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.profile.xp}</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-500/10 p-2">
                <Trophy className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress!.stats.percentComplete}%</p>
                <p className="text-xs text-muted-foreground">Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* XP Progress Bar */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-muted-foreground">
              {progress!.stats.topicsCompleted} / {progress!.stats.topicsTotal} topics
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className="bg-primary rounded-full h-3 transition-all duration-500"
              style={{ width: `${progress!.stats.percentComplete}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Assessment Summary */}
      {progress!.profile.assessmentSummary && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Your Assessment Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {progress!.profile.assessmentSummary.notes}
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-sm mb-2 text-green-600">Strengths</h4>
                <ul className="space-y-1">
                  {progress!.profile.assessmentSummary.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-2 text-orange-600">Areas to Improve</h4>
                <ul className="space-y-1">
                  {progress!.profile.assessmentSummary.weaknesses.map((w, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Curriculum Grid */}
      {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((level) => {
        const levelTopics = topics.filter((t) => t.level === level);
        if (levelTopics.length === 0) return null;

        return (
          <div key={level} className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <LevelBadge level={level} size="sm" />
              <h2 className="text-xl font-semibold">
                {level === 'BEGINNER'
                  ? 'Beginner'
                  : level === 'INTERMEDIATE'
                    ? 'Intermediate'
                    : 'Advanced'}{' '}
                Topics
              </h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {levelTopics.map((topic) => (
                <TopicCard
                  key={topic.slug}
                  topic={topic}
                  onStart={() => handleStartTopic(topic.slug)}
                  isStarting={isStarting}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────

function AssessmentWelcome({
  onStart,
  isStarting,
}: {
  onStart: () => void;
  isStarting: boolean;
}) {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="text-center space-y-6">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <GraduationCap className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Welcome to Learn Mode</h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Master system design and architecture through AI-guided lessons,
          real-world examples, and hands-on design challenges. Let's start by
          understanding where you are.
        </p>

        <Card className="text-left max-w-lg mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                1
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Quick Assessment</strong> — The AI asks
                5-8 open-ended questions to gauge your system design knowledge.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                2
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Personalized Curriculum</strong> — Based
                on your level, you get a structured learning path with 18 topics.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                3
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Learn & Practice</strong> — Each topic
                includes AI explanations, diagrams, examples, and a mini design challenge.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button size="lg" onClick={onStart} disabled={isStarting}>
          {isStarting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Starting...
            </>
          ) : (
            <>
              Start Assessment
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
        <p className="text-xs text-muted-foreground">
          Takes about 5-10 minutes. No wrong answers — it's a conversation, not an exam.
        </p>
      </div>
    </div>
  );
}

function LevelBadge({
  level,
  size = 'default',
}: {
  level: string;
  size?: 'sm' | 'default';
}) {
  const config = {
    BEGINNER: {
      label: 'Beginner',
      className: 'bg-green-500/10 text-green-600 border-green-500/20',
    },
    INTERMEDIATE: {
      label: 'Intermediate',
      className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    },
    ADVANCED: {
      label: 'Advanced',
      className: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    },
  }[level] ?? { label: level, className: '' };

  return (
    <Badge className={`${config.className} ${size === 'sm' ? 'text-xs' : ''}`}>
      {config.label}
    </Badge>
  );
}

function TopicCard({
  topic,
  onStart,
  isStarting,
}: {
  topic: LearningTopic;
  onStart: () => void;
  isStarting: boolean;
}) {
  const isLocked = topic.status === 'locked';
  const isCompleted = topic.status === 'completed';

  return (
    <Card
      className={`transition-shadow ${
        isLocked
          ? 'opacity-60'
          : isCompleted
            ? 'border-green-500/30 bg-green-500/5'
            : 'hover:shadow-md cursor-pointer'
      }`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{topic.title}</CardTitle>
          {isLocked && <Lock className="h-4 w-4 text-muted-foreground shrink-0" />}
          {isCompleted && <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />}
        </div>
        <CardDescription className="text-xs line-clamp-2">
          {topic.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {topic.estimatedMinutes}m
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              {topic.learningObjectives.length} objectives
            </span>
          </div>
          {!isLocked && !isCompleted && (
            <Button
              size="sm"
              variant="outline"
              onClick={onStart}
              disabled={isStarting}
            >
              <Play className="h-3.5 w-3.5 mr-1" />
              Start
            </Button>
          )}
          {isCompleted && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onStart}
              disabled={isStarting}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Revisit
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
