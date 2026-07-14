import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mock-interview.service';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useChatStore } from '@/store/chat.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { isEnterpriseUser } from '@/components/auth/EnterpriseRoute';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Loader2, Play, ArrowLeft, Clock, Users, Code2, Shield, Palette,
  Briefcase, Trophy, TrendingUp, CheckCircle2, ChevronRight, Building2, Lock,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { LanguagePicker } from '@/components/learn/LanguagePicker';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import type { MockTrackInfo, MockInterviewLevel, MockInterviewStats, MockInterview, CustomRoleValidation } from '@/types';
import { isArabic as isArabicLang } from '@/lib/languages';
import { getApiErrorMessage } from '@/lib/api-error';

const CATEGORY_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; hex: string }> = {
  engineering: { label: 'Engineering', icon: Code2, color: 'text-blue-500', hex: '#3b82f6' },
  management: { label: 'Management', icon: Users, color: 'text-violet-500', hex: '#8b5cf6' },
  product_agile: { label: 'Product & Agile', icon: Briefcase, color: 'text-emerald-500', hex: '#10b981' },
  design_ux: { label: 'Design & UX', icon: Palette, color: 'text-pink-500', hex: '#ec4899' },
};

export default function MockInterviewPage() {
  const navigate = useNavigate();
  const { settings: teamSettings } = useTeamSettings();
  const user = useAuthStore((s) => s.user);
  const isEnterprise = isEnterpriseUser(user);
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const isFreeUser = useIsFreeUser();
  const mockLocked = !!user?.freeMockInterviewLocked;
  const lockFreeMockInterview = useAuthStore((s) => s.lockFreeMockInterview);

  const [tracks, setTracks] = useState<MockTrackInfo[]>([]);
  const [pastInterviews, setPastInterviews] = useState<MockInterview[]>([]);
  const [stats, setStats] = useState<MockInterviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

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

  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [validatingCustom, setValidatingCustom] = useState(false);
  const [customValidation, setCustomValidation] = useState<CustomRoleValidation | null>(null);
  const [customError, setCustomError] = useState('');

  const [language, setLanguage] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [dialect, setDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

  useEffect(() => { loadData(); }, []);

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
      const result = await mockInterviewService.validateCustomRole(customRoleInput.trim(), { suppressErrorToast: true });
      if (result.valid && result.track) {
        setCustomValidation(result);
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
    } catch (err: unknown) {
      setCustomError(getApiErrorMessage(err).message);
    } finally {
      setValidatingCustom(false);
    }
  }

  async function handleStart() {
    if (!selectedRole || !selectedLevel) return;
    // Proactive "one free try, then locked": a free user who has spent their one
    // mock interview gets the upgrade prompt without a doomed request.
    if (mockLocked) {
      useChatStore.getState().setShowUpgradeToPro(true, 'mock');
      return;
    }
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
        { suppressErrorToast: true },
      );
      // Free user just spent their one free mock interview — lock optimistically
      // so it's gated immediately (the server confirms on next profile load).
      if (isFreeUser) lockFreeMockInterview();
      navigate(`/interview/mock/${result.id}`);
    } catch (err: unknown) {
      // Free-taste spent / Pro gate → show the upgrade prompt instead of a generic error.
      const data = (err as { response?: { data?: { message?: string; code?: string } } })?.response?.data;
      if (data?.code === 'UPGRADE_REQUIRED') {
        lockFreeMockInterview();
        useChatStore.getState().setShowUpgradeToPro(true, 'mock');
      } else {
        setError(getApiErrorMessage(err).message);
      }
      setStarting(false);
    }
  }

  if (teamSettings?.hideInterview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md border-border/40">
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const categoryTracks = tracks.filter((t) => t.category === activeCategory);
  const activeCatConfig = CATEGORY_CONFIG[activeCategory];

  return (
    <div className="interview-page min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button variant="ghost" size="sm" onClick={() => navigate('/interview')} className="text-xs">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mock Interview Tracks</h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">Simulate a full interview with multiple phases</p>
          </div>
        </motion.div>

        {/* Free-taste spent → subscribe-first banner */}
        {mockLocked && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Lock className="h-4 w-4 text-amber-500 shrink-0" />
              <p className="text-xs sm:text-sm text-muted-foreground">
                You've used your free mock interview.{' '}
                <span className="text-foreground font-medium">Go Pro to keep the reps coming.</span>
              </p>
            </div>
            <Button size="sm" className="h-7 text-xs shrink-0" onClick={() => useChatStore.getState().setShowUpgradeToPro(true, 'mock')}>
              Upgrade
            </Button>
          </div>
        )}

        {/* Stats Ribbon */}
        {stats && stats.totalCompleted > 0 && (
          <motion.div
            className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-card/60 backdrop-blur-xl mb-8"
            style={{ borderTopWidth: 2, borderTopColor: activeCatConfig?.hex || '#6366f1' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center divide-x divide-border/50">
              {[
                { icon: Trophy, label: 'Completed', value: stats.totalCompleted, iconColor: 'text-amber-500' },
                { icon: TrendingUp, label: 'Avg Score', value: stats.averageScore?.toFixed(1) ?? '—', suffix: '/10', iconColor: 'text-emerald-500' },
                { icon: Trophy, label: 'Best Score', value: stats.bestScore?.toFixed(1) ?? '—', suffix: '/10', iconColor: 'text-blue-500' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="flex-1 flex items-center gap-3 px-5 py-5 sm:px-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08 }}
                >
                  <stat.icon className={`h-5 w-5 ${stat.iconColor} shrink-0 hidden sm:block`} />
                  <div>
                    <p className="text-2xl font-bold tabular-nums tracking-tight">
                      {stat.value}<span className="text-sm font-normal text-muted-foreground">{stat.suffix || ''}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground tracking-wide uppercase">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Company-Specific Prep */}
        {isFeatureEnabled('company_prep') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <Card
              className="mb-6 cursor-pointer border-orange-500/20 bg-gradient-to-r from-orange-500/5 via-amber-500/5 to-transparent hover:border-orange-500/40 hover:shadow-md transition-all"
              onClick={() => navigate('/company-prep')}
            >
              <CardContent className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">Company-Specific Prep</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Tailored questions, culture fit tips, and interview strategies</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Category Tabs */}
        <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1 scrollbar-hide">
          {Object.entries(CATEGORY_CONFIG).filter(([key]) => isEnterprise || key === 'engineering').map(([key, config]) => {
            const Icon = config.icon;
            const isActive = activeCategory === key;
            return (
              <motion.button
                key={key}
                onClick={() => { setActiveCategory(key); setSelectedRole(null); setSelectedLevel(null); }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                  isActive ? 'text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-accent/40'
                }`}
                style={isActive ? { background: `${config.hex}18`, color: config.hex } : undefined}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="h-3.5 w-3.5" />
                {config.label}
              </motion.button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Role Selection */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Select a Role</h2>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {categoryTracks.map((track, i) => {
                  const isSelected = selectedRole?.role === track.role;
                  return (
                    <motion.div
                      key={track.role}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <TiltCard className="h-full" max={5}>
                      <Card
                        className={`group relative overflow-hidden cursor-pointer transition-all duration-200 h-full ${
                          isSelected
                            ? 'border-transparent shadow-md'
                            : 'border-border/40 hover:border-border/60 hover:shadow-sm'
                        }`}
                        style={isSelected ? { borderLeftWidth: 3, borderLeftColor: activeCatConfig?.hex, boxShadow: `0 4px 20px ${activeCatConfig?.hex}15` } : { borderLeftWidth: 3, borderLeftColor: 'transparent' }}
                        onClick={() => { setSelectedRole(track); setSelectedLevel(null); scrollToConfigPanel(); }}
                      >
                        <SpotlightOverlay color={`${activeCatConfig?.hex ?? '#6366f1'}22`} />
                        <CardHeader className="pb-2 relative">
                          <CardTitle className="text-sm">{track.label}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{track.description}</p>
                          <div className="flex gap-1 flex-wrap">
                            {track.phases.map((phase) => (
                              <Badge key={phase.phaseType} variant="outline" className="text-[10px] py-0">{phase.label}</Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      </TiltCard>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Custom Role */}
            {!showCustomInput ? (
              <button
                onClick={() => { setShowCustomInput(true); setSelectedRole(null); setSelectedLevel(null); setCustomValidation(null); setCustomError(''); }}
                className="mt-4 text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Can't find your role? Create a custom one
              </button>
            ) : (
              <Card className="mt-4 border-dashed border-border/40">
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium">Custom Role</label>
                    <button
                      onClick={() => { setShowCustomInput(false); setCustomRoleInput(''); setCustomValidation(null); setCustomError(''); if (selectedRole?.role === 'CUSTOM') { setSelectedRole(null); setSelectedLevel(null); } }}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Back to list
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., DevRel Engineer, Solutions Architect..."
                      value={customRoleInput}
                      onChange={(e) => setCustomRoleInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleValidateCustomRole(); }}
                      maxLength={100}
                      disabled={validatingCustom}
                      className="text-sm"
                    />
                    <Button size="sm" onClick={handleValidateCustomRole} disabled={!customRoleInput.trim() || validatingCustom} className="text-xs h-9">
                      {validatingCustom ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Validate'}
                    </Button>
                  </div>
                  {customError && <p className="text-xs text-destructive">{customError}</p>}
                  {customValidation?.valid && selectedRole?.role === 'CUSTOM' && (
                    <div className="flex items-center gap-2 text-xs text-emerald-500">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Validated as <strong>{selectedRole.label}</strong> — configure in the panel
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Configuration Panel */}
          <div ref={configPanelRef}>
            {selectedRole ? (
              <motion.div
                className="sticky top-24 space-y-4"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card
                  className={`transition-all duration-300 border-border/40 overflow-hidden ${
                    panelHighlight ? 'ring-2 ring-blue-500 animate-[shake_0.5s_ease-in-out_0s_2]' : ''
                  }`}
                  style={{ borderTopWidth: 3, borderTopColor: activeCatConfig?.hex }}
                >
                  <CardHeader>
                    <CardTitle className="text-base">{selectedRole.label}</CardTitle>
                    <CardDescription className="text-xs">{selectedRole.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Level Selection */}
                    <div>
                      <label className="text-xs font-medium block mb-2">Select Level</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {selectedRole.validLevels.map(({ level, label }) => (
                          <Button
                            key={level}
                            variant={selectedLevel === level ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedLevel(level)}
                            className="text-xs h-8"
                          >
                            {label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Language */}
                    <div>
                      <label className="text-xs font-medium block mb-2">Language</label>
                      <LanguagePicker
                        selectedLang={language}
                        selectedDialect={dialect}
                        onLangChange={(code) => {
                          setLanguage(code);
                          localStorage.setItem('preferred-learn-language', code);
                          if (!isArabicLang(code)) { setDialect('ar'); localStorage.setItem('preferred-learn-dialect', 'ar'); }
                        }}
                        onDialectChange={(code) => { setDialect(code); localStorage.setItem('preferred-learn-dialect', code); }}
                      />
                    </div>

                    {/* Phase Preview */}
                    {selectedLevel && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <label className="text-xs font-medium block mb-2">Interview Phases</label>
                        <div className="space-y-1.5">
                          {selectedRole.phases.map((phase, idx) => (
                            <div key={phase.phaseType} className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-muted-foreground font-mono w-4 tabular-nums">{idx + 1}.</span>
                                <span className="text-xs">{phase.label}</span>
                              </div>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" />{phase.durationMinutes}m
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 text-right text-[11px] text-muted-foreground">
                          Total: ~{selectedRole.phases.reduce((s, p) => s + p.durationMinutes, 0)} min
                        </div>
                      </motion.div>
                    )}

                    {/* Start Button */}
                    <Button onClick={handleStart} disabled={!selectedLevel || starting} className="w-full relative overflow-hidden group">
                      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                      {starting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                      Start Mock Interview
                    </Button>
                    {error && <p className="text-xs text-destructive text-center">{error}</p>}
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card className="border-dashed border-border/30">
                <CardContent className="pt-6 text-center">
                  <ChevronRight className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-muted-foreground text-xs">Select a role to configure</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Past Mock Interviews */}
        {pastInterviews.length > 0 && (
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-lg font-semibold mb-4">Past Mock Interviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {pastInterviews.slice(0, 6).map((interview, i) => (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ y: -2 }}
                >
                  <Card
                    className="cursor-pointer hover:shadow-md transition-all border-border/40 h-full"
                    onClick={() => navigate(interview.status === 'COMPLETED' ? `/interview/mock/${interview.id}/results` : `/interview/mock/${interview.id}`)}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{interview.roleLabel}</span>
                        <Badge
                          variant={interview.status === 'COMPLETED' ? 'default' : interview.status === 'ABANDONED' ? 'destructive' : 'secondary'}
                          className="text-[10px]"
                        >
                          {interview.status === 'COMPLETED' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                          {interview.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground mb-2">{interview.levelLabel} · Attempt #{interview.attemptNumber}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          {interview.phases.map((p) => (
                            <div
                              key={p.id}
                              className={`w-2 h-2 rounded-full ${
                                p.status === 'COMPLETED' ? 'bg-emerald-500' : p.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-muted-foreground/20'
                              }`}
                              title={`${p.phaseLabel}: ${p.status}`}
                            />
                          ))}
                        </div>
                        {interview.overallScore != null && (
                          <span className="text-sm font-semibold text-blue-500 tabular-nums">{interview.overallScore.toFixed(1)}/10</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
