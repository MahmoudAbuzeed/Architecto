import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { Loader2, Camera, User, Mail, Award, ChevronRight, CheckCircle2, AlertCircle, ShieldCheck, ArrowLeft, ScrollText, Download, ExternalLink, Trash2, Volume2, Lock } from 'lucide-react';
import { AxiosError } from 'axios';
import { AvatarCropModal } from '@/components/profile/AvatarCropModal';
import { useCategoriesStore } from '@/store/categories.store';
import { cn } from '@/lib/utils';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { LEARNING_TRACKS } from '@/lib/learning-tracks';
import { tokenStorage } from '@/lib/tokenStorage';
import { LearningRhythmSettings } from '@/components/learn/LearningRhythmSettings';
import { SEO } from '@/components/SEO';

interface CertificateRecord {
  id: string;
  topicSlug: string;
  topicTitle: string;
  category: string;
  imageUrl: string;
  certId: string;
  xpEarned: number;
  performanceRating: number | null;
  createdAt: string;
}

/** Convert old absolute S3 URLs to backend proxy URLs */
function resolveCertUrl(url: string): string {
  if (!url) return url;
  // Already a relative proxy URL
  if (url.startsWith('/api/')) return url;
  // Extract S3 key from absolute URL (e.g. https://bucket.s3.region.amazonaws.com/certificates/uuid.png)
  try {
    const u = new URL(url);
    const key = u.pathname.replace(/^\//, '');
    if (key) return `/api/upload/file/${key}`;
  } catch { /* not a valid URL, return as-is */ }
  return url;
}

const MAX_AVATAR_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

async function uploadAvatarToS3(file: File): Promise<string> {
  const token = tokenStorage.getAccessToken() ?? '';
  const res = await fetch('/api/upload/image', {
    method: 'POST',
    headers: {
      'Content-Type': file.type,
      Authorization: `Bearer ${token}`,
    },
    body: file,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message ?? 'Upload failed');
  }
  const data = await res.json() as { url: string };
  return data.url;
}

export function ProfilePage() {
  const { labels: categoryLabels, fetchCategories, invalidate: invalidateCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const { user, updateProfile, logout } = useAuthStore();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  // Payments gated while migrating payout providers — hide upgrade prompts (fail-closed for all).
  const paymentsEnabled = isFeatureEnabled('subscription');
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [savingGender, setSavingGender] = useState(false);
  const [arabicVoiceStyle, setArabicVoiceStyle] = useState<'dialect' | 'multilingual' | null>(null);
  const [savingVoiceStyle, setSavingVoiceStyle] = useState(false);
  const isFreeUser = useIsFreeUser();
  const [savingTrack, setSavingTrack] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const token = tokenStorage.getAccessToken() ?? '';
    fetch('/api/learn/certificates', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setCertificates(data as CertificateRecord[]))
      .catch(() => {})
      .finally(() => setLoadingCerts(false));
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatarPreview(user.avatarUrl ?? null);
      setGender(user.gender ?? null);
      setArabicVoiceStyle(user.arabicVoiceStyle ?? null);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!ALLOWED_TYPES.includes(file.type)) {
      showMessage('error', 'Please select an image file (PNG, JPEG, WebP, or GIF)');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
      showMessage('error', `Image must be under ${MAX_AVATAR_SIZE_MB}MB`);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setCropImageSrc(objectUrl);
    setCropModalOpen(true);
  };

  const handleCropApply = async (blob: Blob) => {
    if (!cropImageSrc) return;
    URL.revokeObjectURL(cropImageSrc);
    setCropImageSrc(null);

    const file = new File([blob], 'avatar.png', { type: 'image/png' });
    setAvatarPreview(URL.createObjectURL(blob));
    setUploadingAvatar(true);
    try {
      const url = await uploadAvatarToS3(file);
      await updateProfile({ avatarUrl: url });
      setAvatarPreview(url);
      showMessage('success', 'Profile picture updated');
    } catch (err) {
      setAvatarPreview(user.avatarUrl ?? null);
      showMessage('error', err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarPreview(null);
    setUploadingAvatar(true);
    try {
      await updateProfile({ avatarUrl: null });
      showMessage('success', 'Profile picture removed');
    } catch {
      showMessage('error', 'Failed to remove profile picture');
      setAvatarPreview(user.avatarUrl ?? null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === user.name) return;
    setSaving(true);
    try {
      await updateProfile({ name: trimmed });
      showMessage('success', 'Profile updated');
    } catch {
      showMessage('error', 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE MY ACCOUNT') return;
    setDeleting(true);
    try {
      await authService.deleteAccount();
      logout();
      navigate('/login');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete account';
      showMessage('error', msg);
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <SEO title="Profile" description="Manage your Architecto profile, learning tracks, and preferences." path="/profile" />
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="mb-2 gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <h1 className="text-2xl font-bold">Profile</h1>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20'
              : 'bg-destructive/10 text-destructive border border-destructive/20'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <p className="text-sm font-medium">{message.text}</p>
        </div>
      )}

      {/* Profile Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <User className="h-4 w-4" />
            Account Info
          </CardTitle>
          <CardDescription>Update your display name and profile picture</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={uploadingAvatar}
              className="relative group disabled:cursor-not-allowed"
              aria-label="Change profile picture"
            >
              <Avatar className="h-24 w-24 border-2 border-muted">
                <AvatarImage src={avatarPreview ?? undefined} alt={user.name} />
                <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 group-disabled:opacity-100 transition-opacity">
                {uploadingAvatar ? (
                  <Loader2 className="h-8 w-8 text-white animate-spin" />
                ) : (
                  <Camera className="h-8 w-8 text-white" />
                )}
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Profile picture</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleAvatarClick} disabled={uploadingAvatar}>
                  {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                  Upload
                </Button>
                {avatarPreview && !uploadingAvatar && (
                  <Button variant="ghost" size="sm" onClick={handleRemoveAvatar}>
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Max {MAX_AVATAR_SIZE_MB}MB. PNG, JPEG, WebP, or GIF.
              </p>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4" />
              Display Name
            </label>
            <div className="flex gap-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="max-w-xs"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              />
              <Button onClick={handleSaveName} disabled={saving || name.trim() === user.name}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
              </Button>
            </div>
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email
            </label>
            <Input value={user.email} readOnly className="max-w-xs bg-muted" />
            <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
          </div>

          {/* Voice Gender */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              Voice preference
            </label>
            <p className="text-xs text-muted-foreground">
              Pick a voice for the AI "Listen" feature. Choose "Default" if you don't want to say.
            </p>
            <div className="flex gap-2 max-w-md">
              <button
                type="button"
                aria-label="Use male voice"
                aria-pressed={gender === 'male'}
                onClick={async () => {
                  setGender('male');
                  setSavingGender(true);
                  try {
                    await updateProfile({ gender: 'male' });
                    showMessage('success', 'Voice set to male');
                  } catch { showMessage('error', 'Failed to update'); }
                  finally { setSavingGender(false); }
                }}
                disabled={savingGender}
                className={cn(
                  'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                  gender === 'male'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                )}
              >
                {savingGender && gender === 'male' ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : '♂ Male'}
              </button>
              <button
                type="button"
                aria-label="Use female voice"
                aria-pressed={gender === 'female'}
                onClick={async () => {
                  setGender('female');
                  setSavingGender(true);
                  try {
                    await updateProfile({ gender: 'female' });
                    showMessage('success', 'Voice set to female');
                  } catch { showMessage('error', 'Failed to update'); }
                  finally { setSavingGender(false); }
                }}
                disabled={savingGender}
                className={cn(
                  'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                  gender === 'female'
                    ? 'border-pink-500 bg-pink-500/10 text-pink-500'
                    : 'border-border bg-background text-muted-foreground hover:border-pink-500/40',
                )}
              >
                {savingGender && gender === 'female' ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : '♀ Female'}
              </button>
              <button
                type="button"
                aria-label="Use default voice"
                aria-pressed={!gender}
                onClick={async () => {
                  setGender(null);
                  setSavingGender(true);
                  try {
                    await updateProfile({ gender: null });
                    showMessage('success', 'Voice set to default');
                  } catch { showMessage('error', 'Failed to update'); }
                  finally { setSavingGender(false); }
                }}
                disabled={savingGender}
                className={cn(
                  'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                  !gender
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                )}
              >
                {savingGender && !gender ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'Default'}
              </button>
            </div>
          </div>

          {/* Arabic voice style (Pro) */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              Arabic voice style
              {isFreeUser && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Lock className="h-3 w-3" /> Pro
                </span>
              )}
            </label>
            <p className="text-xs text-muted-foreground">
              For Arabic "Listen" playback. "Authentic dialect" uses a native Egyptian/Gulf/Levantine
              voice (recommended). "Clear" uses a code-switching voice that pronounces embedded English
              terms more smoothly but sounds less dialectal (English-accented).
            </p>
            <div className="flex gap-2 max-w-md">
              {([
                { value: 'dialect' as const, label: 'Authentic dialect' },
                { value: 'multilingual' as const, label: 'Clear (English terms)' },
              ]).map((opt) => {
                const selected = (arabicVoiceStyle ?? 'dialect') === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-label={`Arabic voice: ${opt.label}`}
                    aria-pressed={selected}
                    disabled={savingVoiceStyle || isFreeUser}
                    onClick={async () => {
                      setArabicVoiceStyle(opt.value);
                      setSavingVoiceStyle(true);
                      try {
                        await updateProfile({ arabicVoiceStyle: opt.value });
                        showMessage('success', 'Arabic voice style updated');
                      } catch { showMessage('error', 'Failed to update'); }
                      finally { setSavingVoiceStyle(false); }
                    }}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed',
                      selected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                    )}
                  >
                    {savingVoiceStyle && selected ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Tracks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            Learning Tracks
          </CardTitle>
          <CardDescription>
            Your primary track plus additional tracks. Click to set primary, or toggle secondary tracks.
            {user.subscription?.planSlug === 'free' || !user.subscription
              ? ' Upgrade to Pro for 3 tracks, or Pro+ for all.'
              : ''}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(() => {
            const planSlug = user.subscription?.planSlug;
            const isEnterprise = user.accountType === 'ENTERPRISE' || planSlug === 'enterprise';
            const isTeamOrHigher = isEnterprise || planSlug === 'team' || planSlug === 'pro-plus';
            const isPro = planSlug === 'pro';
            const isFree = !isTeamOrHigher && !isPro && (!planSlug || planSlug === 'free');
            // Pro = 3 tracks (primary + 2 additional), Pro+/Team/Enterprise = unlimited
            const maxAdditional = isFree ? 0 : isPro ? 2 : Infinity;
            const currentAdditionalCount = (user.additionalTracks ?? []).length;

            return (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {LEARNING_TRACKS.map((track) => {
                    const isPrimary = user.primaryTrack === track.value;
                    const isAdditional = (user.additionalTracks ?? []).includes(track.value);
                    const isLocked = !isPrimary && !isAdditional && currentAdditionalCount >= maxAdditional;

                    return (
                      <button
                        key={track.value}
                        type="button"
                        disabled={savingTrack}
                        onClick={async () => {
                          if (isPrimary) return;
                          if (isLocked) {
                            showMessage('error', isFree
                              ? 'Free plan includes 1 track only. Upgrade to Pro for 3 tracks, or Pro+ for all.'
                              : `Your plan allows ${maxAdditional + 1} tracks. Upgrade to add more.`);
                            return;
                          }
                          setSavingTrack(true);
                          try {
                            if (isAdditional) {
                              const next = (user.additionalTracks ?? []).filter((t: string) => t !== track.value);
                              await updateProfile({ additionalTracks: next });
                              showMessage('success', `Removed ${track.label}`);
                              invalidateCategories();
                            } else {
                              const next = [...(user.additionalTracks ?? []), track.value];
                              await updateProfile({ additionalTracks: next });
                              showMessage('success', `Added ${track.label}`);
                              invalidateCategories();
                            }
                          } catch (err) {
                            const msg = err instanceof AxiosError
                              ? err.response?.data?.message ?? 'Failed to update tracks'
                              : 'Failed to update tracks';
                            const text = Array.isArray(msg) ? msg[0] : msg;
                            showMessage('error', text);
                          } finally { setSavingTrack(false); }
                        }}
                        className={cn(
                          'relative flex flex-col items-center gap-1.5 rounded-lg border p-3 text-center transition-all text-xs',
                          isPrimary
                            ? 'border-primary bg-primary/10 text-primary font-semibold ring-1 ring-primary/30'
                            : isAdditional
                              ? 'border-emerald-500 bg-emerald-500/5 text-emerald-700 font-medium'
                              : isLocked
                                ? 'border-border bg-muted/50 text-muted-foreground/60 cursor-not-allowed'
                                : 'border-border hover:border-primary/30 text-muted-foreground',
                          savingTrack && 'opacity-50 cursor-not-allowed',
                        )}
                      >
                        <span className="font-medium leading-tight">{track.label}</span>
                        {isPrimary && (
                          <span className="text-[9px] uppercase tracking-wider text-primary/70">Primary</span>
                        )}
                        {isAdditional && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                        {isLocked && <Lock className="h-3 w-3 text-muted-foreground/50" />}
                      </button>
                    );
                  })}
                </div>

                {isFree && paymentsEnabled && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <p className="text-xs">
                      Free plan includes your primary track only.{' '}
                      <button onClick={() => navigate('/pricing')} className="underline font-medium hover:text-amber-800 dark:hover:text-amber-300">
                        Upgrade to Pro
                      </button>{' '}
                      for 3 tracks, or Pro+ for all.
                    </p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  To change your primary track, click below:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {LEARNING_TRACKS.filter((t) => t.value !== user.primaryTrack).map((track) => (
                    <button
                      key={track.value}
                      type="button"
                      disabled={savingTrack}
                      onClick={async () => {
                        setSavingTrack(true);
                        try {
                          const currentAdditional = user.additionalTracks ?? [];
                          const next = currentAdditional
                            .filter((t: string) => t !== track.value)
                            .concat(user.primaryTrack && user.primaryTrack !== track.value ? [user.primaryTrack] : []);
                          // If moving primary to additional would exceed the limit, just swap without keeping old primary
                          const effectiveNext = next.length > maxAdditional
                            ? currentAdditional.filter((t: string) => t !== track.value)
                            : next;
                          await updateProfile({ primaryTrack: track.value, additionalTracks: effectiveNext });
                          showMessage('success', `Primary track set to ${track.label}`);
                          invalidateCategories();
                        } catch (err) {
                          const msg = err instanceof AxiosError
                            ? err.response?.data?.message ?? 'Failed to update'
                            : 'Failed to update';
                          const text = Array.isArray(msg) ? msg[0] : msg;
                          showMessage('error', text);
                        } finally { setSavingTrack(false); }
                      }}
                      className="px-2.5 py-1 rounded-md border text-[11px] font-medium hover:border-primary/40 hover:bg-primary/5 transition-colors disabled:opacity-50"
                    >
                      Set {track.label} as primary
                    </button>
                  ))}
                </div>
              </>
            );
          })()}
        </CardContent>
      </Card>

      {cropImageSrc && (
        <AvatarCropModal
          open={cropModalOpen}
          onOpenChange={(open) => {
            setCropModalOpen(open);
            if (!open && cropImageSrc) {
              URL.revokeObjectURL(cropImageSrc);
              setCropImageSrc(null);
            }
          }}
          imageSrc={cropImageSrc}
          onApply={handleCropApply}
        />
      )}

      {/* Certificates */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-yellow-500" />
            Certificates
          </CardTitle>
          <CardDescription>Your earned certificates of completion</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingCerts ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : certificates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No certificates yet. Complete topics in Learn mode to earn certificates.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="group relative rounded-lg border bg-muted/30 overflow-hidden hover:border-primary/30 transition-colors"
                >
                  <a href={resolveCertUrl(cert.imageUrl)} target="_blank" rel="noopener noreferrer" className="block">
                    <img
                      src={resolveCertUrl(cert.imageUrl)}
                      alt={`Certificate: ${cert.topicTitle}`}
                      className="w-full aspect-[960/680] object-cover"
                      loading="lazy"
                    />
                  </a>
                  <div className="p-2.5">
                    <p className="text-sm font-medium leading-tight truncate">{cert.topicTitle}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        {categoryLabels[cert.category] ?? cert.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(cert.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2">
                      <a
                        href={resolveCertUrl(cert.imageUrl)}
                        download={`certificate-${cert.topicSlug}.png`}
                        className="text-[10px] text-primary hover:underline flex items-center gap-0.5"
                      >
                        <Download className="h-3 w-3" /> Download
                      </a>
                      <a
                        href={resolveCertUrl(cert.imageUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-primary hover:underline flex items-center gap-0.5"
                      >
                        <ExternalLink className="h-3 w-3" /> View
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Learning Rhythm / Reminders */}
      <LearningRhythmSettings />

      {/* Security & Integrations Link */}
      <Card className="hover:border-primary/30 transition-colors">
        <button
          type="button"
          onClick={() => navigate('/settings/security')}
          className="w-full text-left p-0"
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Security & Integrations</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardDescription>
              Two-factor authentication, API keys, and webhooks
            </CardDescription>
          </CardHeader>
        </button>
      </Card>

      {/* Badges / Achievements Link */}
      <Card className="hover:border-primary/30 transition-colors">
        <button
          type="button"
          onClick={() => navigate('/learn/progress?tab=achievements')}
          className="w-full text-left p-0"
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-yellow-500" />
                <CardTitle className="text-base">Achievements & Badges</CardTitle>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardDescription>
              View your learn mode achievements, XP, and leaderboard rank
            </CardDescription>
          </CardHeader>
        </button>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-destructive">
            <Trash2 className="h-4 w-4" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Once you delete your account, all your data including design sessions, learning progress, certificates, and subscriptions will be permanently removed. This action cannot be undone.
          </p>
          <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
            Delete Account
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={(open) => { setDeleteDialogOpen(open); if (!open) setDeleteConfirmation(''); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All your data will be permanently deleted. Type <span className="font-mono font-semibold text-destructive">DELETE MY ACCOUNT</span> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Input
              type="text"
              placeholder="DELETE MY ACCOUNT"
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleDeleteAccount()}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeleteAccount}
              disabled={deleting || deleteConfirmation !== 'DELETE MY ACCOUNT'}
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
