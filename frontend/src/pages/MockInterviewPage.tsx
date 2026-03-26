import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { isEnterpriseUser } from '@/components/auth/EnterpriseRoute';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Loader2,
  Play,
  ArrowLeft,
  Clock,
  Users,
  Code2,
  Shield,
  Palette,
  Briefcase,
  Trophy,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  Globe,
  Building2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { MockTrackInfo, MockInterviewLevel, MockInterviewStats, MockInterview, CustomRoleValidation } from '@/types';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic as isArabicLang } from '@/lib/languages';

const CATEGORY_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  engineering: { label: 'Engineering', icon: Code2, color: 'text-blue-600' },
  management: { label: 'Management', icon: Users, color: 'text-purple-600' },
  product_agile: { label: 'Product & Agile', icon: Briefcase, color: 'text-green-600' },
  design_ux: { label: 'Design & UX', icon: Palette, color: 'text-pink-600' },
};

export default function MockInterviewPage() {
  const navigate = useNavigate();
  const { settings: teamSettings } = useTeamSettings();
  const user = useAuthStore((s) => s.user);
  const isEnterprise = isEnterpriseUser(user);
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);

  const [tracks, setTracks] = useState<MockTrackInfo[]>([]);
  const [pastInterviews, setPastInterviews] = useState<MockInterview[]>([]);
  const [stats, setStats] = useState<MockInterviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  // Selection state
  const [activeCategory, setActiveCategory] = useState<string>('engineering');
  const [selectedRole, setSelectedRole] = useState<MockTrackInfo | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<MockInterviewLevel | null>(null);

  const configPanelRef = useRef<HTMLDivElement>(null);
  const [panelHighlight, setPanelHighlight] = useState(false);

  function scrollToConfigPanel() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPanelHighlight(true);
    setTimeout(() => setPanelHighlight(false), 2000);
  }

  // Custom role state
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [validatingCustom, setValidatingCustom] = useState(false);
  const [customValidation, setCustomValidation] = useState<CustomRoleValidation | null>(null);
  const [customError, setCustomError] = useState('');

  // Language
  const [language, setLanguage] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [dialect, setDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [tracksData, interviewsData, statsData] = await Promise.all([
        mockInterviewService.getTracks(),
        mockInterviewService.getMockInterviews(),
        mockInterviewService.getMockInterviewStats(),
      ]);
      setTracks(tracksData);
      setPastInterviews(interviewsData);
      setStats(statsData);
    } catch {
      setError('Failed to load mock interview tracks');
    } finally {
      setLoading(false);
    }
  }

  async function handleValidateCustomRole() {
    if (!customRoleInput.trim()) return;
    try {
      setValidatingCustom(true);
      setCustomError('');
      setCustomValidation(null);
      const result = await mockInterviewService.validateCustomRole(customRoleInput.trim());
      if (result.valid && result.track) {
        setCustomValidation(result);
        // Build a MockTrackInfo-like object from validation result
        setSelectedRole({
          role: 'CUSTOM',
          label: result.track.label,
          category: result.track.category,
          description: result.track.description,
          validLevels: result.track.validLevels,
          phases: result.track.phases.map((p) => ({
            phaseType: p.phaseType,
            label: p.label,
            durationMinutes: p.durationMinutes,
          })),
        });
        setSelectedLevel(null);
        scrollToConfigPanel();
      } else {
        setCustomError(result.reason || 'This does not appear to be a valid professional role.');
      }
    } catch (err: any) {
      setCustomError(err.response?.data?.message || 'Validation failed. Please try again.');
    } finally {
      setValidatingCustom(false);
    }
  }

  async function handleStart() {
    if (!selectedRole || !selectedLevel) return;
    try {
      setStarting(true);
      setError('');

      const isCustom = selectedRole.role === 'CUSTOM';
      const effectiveLang = isArabicLang(language) ? dialect : language;
      const result = await mockInterviewService.startMockInterview(
        selectedRole.role,
        selectedLevel,
        effectiveLang,
        isCustom ? selectedRole.label : undefined,
        isCustom && customValidation?.track
          ? {
              label: customValidation.track.label,
              category: customValidation.track.category,
              description: customValidation.track.description,
              phases: customValidation.track.phases.map((p) => ({
                phaseType: p.phaseType,
                durationMinutes: p.durationMinutes,
                weight: p.weight,
              })),
            }
          : undefined,
      );
      navigate(`/interview/mock/${result.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to start mock interview');
      setStarting(false);
    }
  }

  if (teamSettings?.hideInterview) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Mock Interview mode is unavailable for your team.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const categoryTracks = tracks.filter((t) => t.category === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/interview')}
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Mock Interview Tracks</h1>
            <p className="text-muted-foreground mt-1">
              Simulate a full interview experience with multiple phases
            </p>
          </div>
        </div>

        {/* Stats Summary */}
        {stats && stats.totalCompleted > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-4 flex items-center gap-3">
                <Trophy className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">
                    {stats.averageScore?.toFixed(1) ?? '—'}
                  </p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 flex items-center gap-3">
                <Trophy className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">
                    {stats.bestScore?.toFixed(1) ?? '—'}
                  </p>
                  <p className="text-sm text-muted-foreground">Best Score</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Company-Specific Prep */}
        {isFeatureEnabled('company_prep') && (
          <Card
            className="mb-6 cursor-pointer border-dashed border-orange-500/30 bg-gradient-to-r from-orange-500/5 via-amber-500/5 to-transparent hover:border-orange-500/50 hover:shadow-md transition-all"
            onClick={() => navigate('/company-prep')}
          >
            <CardContent className="py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Company-Specific Interview Prep</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Target a specific company — get tailored questions, culture fit tips, and interview strategies
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        )}

        {/* Category Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {Object.entries(CATEGORY_CONFIG).filter(([key]) => isEnterprise || key === 'engineering').map(([key, config]) => {
            const Icon = config.icon;
            return (
              <Button
                key={key}
                variant={activeCategory === key ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setActiveCategory(key);
                  setSelectedRole(null);
                  setSelectedLevel(null);
                }}
              >
                <Icon className="w-4 h-4 mr-1.5" />
                {config.label}
              </Button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Role Selection */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">
              Select a Role
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categoryTracks.map((track) => {
                const isSelected = selectedRole?.role === track.role;
                return (
                  <Card
                    key={track.role}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 ring-1 ring-blue-500/30 bg-blue-50/50'
                        : 'hover:border-gray-400'
                    }`}
                    onClick={() => {
                      setSelectedRole(track);
                      setSelectedLevel(null);
                      scrollToConfigPanel();
                    }}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">
                        {track.label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        {track.description}
                      </p>
                      <div className="flex gap-1 flex-wrap">
                        {track.phases.map((phase) => (
                          <Badge
                            key={phase.phaseType}
                            variant="outline"
                            className="text-xs"
                          >
                            {phase.label}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Custom Role */}
            {!showCustomInput ? (
              <button
                onClick={() => {
                  setShowCustomInput(true);
                  setSelectedRole(null);
                  setSelectedLevel(null);
                  setCustomValidation(null);
                  setCustomError('');
                }}
                className="mt-4 text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Can't find your role? Create a custom one
              </button>
            ) : (
              <Card className="mt-4 border-dashed">
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Custom Role</label>
                    <button
                      onClick={() => {
                        setShowCustomInput(false);
                        setCustomRoleInput('');
                        setCustomValidation(null);
                        setCustomError('');
                        if (selectedRole?.role === 'CUSTOM') {
                          setSelectedRole(null);
                          setSelectedLevel(null);
                        }
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Back to list
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., DevRel Engineer, Solutions Architect..."
                      value={customRoleInput}
                      onChange={(e) => setCustomRoleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleValidateCustomRole();
                      }}
                      maxLength={100}
                      disabled={validatingCustom}
                    />
                    <Button
                      size="sm"
                      onClick={handleValidateCustomRole}
                      disabled={!customRoleInput.trim() || validatingCustom}
                    >
                      {validatingCustom ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Validate'
                      )}
                    </Button>
                  </div>
                  {customError && (
                    <p className="text-sm text-destructive">{customError}</p>
                  )}
                  {customValidation?.valid && selectedRole?.role === 'CUSTOM' && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Validated as <strong>{selectedRole.label}</strong> — configure and start in the panel →
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Configuration Panel */}
          <div ref={configPanelRef}>
            {selectedRole ? (
              <div className="sticky top-24 space-y-4">
                <Card
                  className={`transition-all duration-300 ${
                    panelHighlight
                      ? 'ring-2 ring-blue-500 bg-blue-50/50 animate-[shake_0.5s_ease-in-out_0s_2]'
                      : ''
                  }`}
                  style={panelHighlight ? {} : undefined}
                >
                  <CardHeader>
                    <CardTitle>{selectedRole.label}</CardTitle>
                    <CardDescription>{selectedRole.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Level Selection */}
                    <div>
                      <label className="text-sm font-medium block mb-2">
                        Select Level
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedRole.validLevels.map(({ level, label }) => (
                          <Button
                            key={level}
                            variant={selectedLevel === level ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedLevel(level)}
                          >
                            {label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Language */}
                    <div>
                      <label className="text-sm font-medium block mb-2">
                        <Globe className="w-3.5 h-3.5 inline mr-1" />
                        Language
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={language}
                          onChange={(e) => {
                            setLanguage(e.target.value);
                            localStorage.setItem('preferred-learn-language', e.target.value);
                            if (!isArabicLang(e.target.value)) {
                              setDialect('ar');
                              localStorage.setItem('preferred-learn-dialect', 'ar');
                            }
                          }}
                          className="flex-1 border border-input bg-background rounded-md px-3 py-2 text-sm"
                        >
                          {SUPPORTED_LANGUAGES.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                              {lang.nativeName} ({lang.name})
                            </option>
                          ))}
                        </select>
                        {isArabicLang(language) && (
                          <select
                            value={dialect}
                            onChange={(e) => {
                              setDialect(e.target.value);
                              localStorage.setItem('preferred-learn-dialect', e.target.value);
                            }}
                            className="flex-1 border border-input bg-background rounded-md px-3 py-2 text-sm"
                          >
                            {ARABIC_DIALECTS.map((d) => (
                              <option key={d.code} value={d.code}>{d.nativeName}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    {/* Phase Preview */}
                    {selectedLevel && (
                      <div>
                        <label className="text-sm font-medium block mb-2">
                          Interview Phases
                        </label>
                        <div className="space-y-2">
                          {selectedRole.phases.map((phase, idx) => (
                            <div
                              key={phase.phaseType}
                              className="flex items-center justify-between bg-muted/50 rounded-md px-3 py-2"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground font-mono w-5">
                                  {idx + 1}.
                                </span>
                                <span className="text-sm">
                                  {phase.label}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {phase.durationMinutes}m
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 text-right text-xs text-muted-foreground">
                          Total: ~{selectedRole.phases.reduce((s, p) => s + p.durationMinutes, 0)} min
                        </div>
                      </div>
                    )}

                    {/* Start Button */}
                    <Button
                      onClick={handleStart}
                      disabled={!selectedLevel || starting}
                      className="w-full"
                    >
                      {starting ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      Start Mock Interview
                    </Button>

                    {error && (
                      <p className="text-sm text-destructive text-center">{error}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="pt-6 text-center">
                  <ChevronRight className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">
                    Select a role to configure your mock interview
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Past Mock Interviews */}
        {pastInterviews.length > 0 && (
          <div className="mt-12">
            <h2 className="text-lg font-semibold mb-4">
              Past Mock Interviews
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pastInterviews.slice(0, 6).map((interview) => (
                <Card
                  key={interview.id}
                  className="cursor-pointer hover:border-gray-400 transition-all"
                  onClick={() =>
                    navigate(
                      interview.status === 'COMPLETED'
                        ? `/interview/mock/${interview.id}/results`
                        : `/interview/mock/${interview.id}`,
                    )
                  }
                >
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">
                        {interview.roleLabel}
                      </span>
                      <Badge
                        variant={
                          interview.status === 'COMPLETED'
                            ? 'default'
                            : interview.status === 'ABANDONED'
                              ? 'destructive'
                              : 'secondary'
                        }
                        className="text-xs"
                      >
                        {interview.status === 'COMPLETED' && (
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                        )}
                        {interview.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {interview.levelLabel} · Attempt #{interview.attemptNumber}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {interview.phases.map((p) => (
                          <div
                            key={p.id}
                            className={`w-2 h-2 rounded-full ${
                              p.status === 'COMPLETED'
                                ? 'bg-green-500'
                                : p.status === 'IN_PROGRESS'
                                  ? 'bg-yellow-500'
                                  : 'bg-gray-300'
                            }`}
                            title={`${p.phaseLabel}: ${p.status}`}
                          />
                        ))}
                      </div>
                      {interview.overallScore != null && (
                        <span className="text-sm font-semibold text-blue-600">
                          {interview.overallScore.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
