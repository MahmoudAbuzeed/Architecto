import { useEffect, useState, useCallback } from 'react';
import QRCode from 'qrcode';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  ShieldCheck,
  Key,
  Webhook,
  Plus,
  Trash2,
  Copy,
  Check,
  AlertTriangle,
  Eye,
  EyeOff,
  ArrowLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '@/components/SEO';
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
import type { ApiKey, ApiKeyCreated, WebhookEndpoint, TwoFactorSetup } from '@/types';

// ─── Two-Factor Section ──────────────────────────────────────────────

function TwoFactorSection() {
  const { user, loadUser } = useAuthStore();
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isTwoFactorEnabled = (user as unknown as { twoFactorEnabled?: boolean })?.twoFactorEnabled;

  const generateQr = useCallback(async (uri: string) => {
    try {
      const dataUrl = await QRCode.toDataURL(uri, { width: 200, margin: 2 });
      setQrDataUrl(dataUrl);
    } catch {
      setError('Failed to generate QR code');
    }
  }, []);

  const handleEnable = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await authService.enableTwoFactor();
      setSetup(data);
      await generateQr(data.otpauthUri);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (verifyCode.length !== 6) return;
    setLoading(true);
    setError('');
    try {
      await authService.verifyTwoFactor(verifyCode);
      setSuccess('Two-factor authentication enabled successfully!');
      setSetup(null);
      setVerifyCode('');
      await loadUser();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Two-Factor Authentication
            </CardTitle>
            <CardDescription>Add an extra layer of security to your account</CardDescription>
          </div>
          {isTwoFactorEnabled && (
            <Badge className="bg-green-600 text-white">Enabled</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}
        {success && (
          <div className="rounded-md bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">{success}</div>
        )}

        {isTwoFactorEnabled ? (
          <p className="text-sm text-muted-foreground">
            Your account is protected with two-factor authentication. You will be asked for a code from your authenticator app when signing in.
          </p>
        ) : setup ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.), then enter the verification code below.
            </p>
            <div className="flex justify-center p-4 bg-card rounded-lg border">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="w-48 h-48" />
              ) : (
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Can't scan? Enter this key manually:
              </p>
              <code className="block bg-muted px-3 py-2 rounded text-xs font-mono break-all">
                {setup.secret}
              </code>
            </div>
            <div className="space-y-2">
              <Label htmlFor="verifyCode">Verification Code</Label>
              <div className="flex gap-2">
                <Input
                  id="verifyCode"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="000000"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                  className="max-w-[200px] text-center text-lg tracking-widest font-mono"
                />
                <Button onClick={handleVerify} disabled={loading || verifyCode.length !== 6}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Button onClick={handleEnable} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Enable Two-Factor Authentication
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// ─── API Keys Section ────────────────────────────────────────────────

function ApiKeysSection() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyCreated, setNewKeyCreated] = useState<ApiKeyCreated | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [revokeKeyId, setRevokeKeyId] = useState<string | null>(null);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const data = await authService.getApiKeys();
      setKeys(data);
    } catch {
      setError('Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newKeyName.trim()) return;
    setCreating(true);
    setError('');
    try {
      const key = await authService.createApiKey(newKeyName.trim());
      setNewKeyCreated(key);
      setNewKeyName('');
      setShowForm(false);
      await loadKeys();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create key');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await authService.revokeApiKey(id);
      setKeys(keys.filter((k) => k.id !== id));
      setRevokeKeyId(null);
    } catch {
      setError('Failed to revoke key');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="h-4 w-4" />
              API Keys
            </CardTitle>
            <CardDescription>Manage API keys for programmatic access</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-1" />
            New Key
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}

        {/* Newly created key warning */}
        {newKeyCreated && (
          <div className="rounded-md border border-orange-500/20 bg-orange-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-orange-700 dark:text-orange-400">
              <AlertTriangle className="h-4 w-4" />
              Copy your API key now — it won't be shown again
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded text-xs font-mono break-all">
                {newKeyCreated.key}
              </code>
              <Button variant="outline" size="sm" onClick={() => handleCopy(newKeyCreated.key)}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setNewKeyCreated(null)}>
              Dismiss
            </Button>
          </div>
        )}

        {/* Create form */}
        {showForm && (
          <div className="flex gap-2">
            <Input
              placeholder="Key name (e.g., CI/CD Pipeline)"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <Button onClick={handleCreate} disabled={creating || !newKeyName.trim()}>
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create'}
            </Button>
          </div>
        )}

        {/* Keys list */}
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : keys.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No API keys yet. Create one to get started with the API.
          </p>
        ) : (
          <div className="divide-y rounded-md border">
            {keys.map((key) => (
              <div key={key.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{key.name}</p>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-xs text-muted-foreground mt-0.5">
                    <span className="font-mono">{key.prefix}...</span>
                    <span>Created {new Date(key.createdAt).toLocaleDateString()}</span>
                    {key.lastUsedAt && (
                      <span>Last used {new Date(key.lastUsedAt).toLocaleDateString()}</span>
                    )}
                    {key.expiresAt && (
                      <span className={new Date(key.expiresAt) < new Date() ? 'text-destructive' : ''}>
                        Expires {new Date(key.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setRevokeKeyId(key.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!revokeKeyId} onOpenChange={(open) => { if (!open) setRevokeKeyId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke API Key</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to revoke this API key? This action cannot be undone. Any applications using this key will lose access immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => revokeKeyId && handleRevoke(revokeKeyId)}
            >
              Revoke Key
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

// ─── Webhooks Section ────────────────────────────────────────────────

const WEBHOOK_EVENTS = [
  'design.completed',
  'session.created',
  'interview.completed',
  'subscription.created',
  'subscription.cancelled',
];

function WebhooksSection() {
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [deleteWebhookId, setDeleteWebhookId] = useState<string | null>(null);

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      const data = await authService.getWebhooks();
      setWebhooks(data);
    } catch {
      setError('Failed to load webhooks');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newUrl.trim() || selectedEvents.length === 0) return;
    setCreating(true);
    setError('');
    try {
      const result = await authService.createWebhook(newUrl.trim(), selectedEvents);
      setNewSecret(result.secret);
      setNewUrl('');
      setSelectedEvents([]);
      setShowForm(false);
      await loadWebhooks();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create webhook');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await authService.deleteWebhook(id);
      setWebhooks(webhooks.filter((w) => w.id !== id));
      setDeleteWebhookId(null);
    } catch {
      setError('Failed to delete webhook');
    }
  };

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Webhook className="h-4 w-4" />
              Webhooks
            </CardTitle>
            <CardDescription>Receive real-time notifications for events</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-1" />
            Add Endpoint
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}

        {/* New secret warning */}
        {newSecret && (
          <div className="rounded-md border border-orange-500/20 bg-orange-500/10 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-orange-700 dark:text-orange-400">
              <AlertTriangle className="h-4 w-4" />
              Save your webhook signing secret — it won't be shown again
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded text-xs font-mono break-all">
                {showSecret ? newSecret : '••••••••••••••••••••'}
              </code>
              <Button variant="outline" size="sm" onClick={() => setShowSecret(!showSecret)}>
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleCopy(newSecret)}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setNewSecret(null)}>
              Dismiss
            </Button>
          </div>
        )}

        {/* Create form */}
        {showForm && (
          <div className="space-y-3 rounded-md border p-4">
            <div className="space-y-2">
              <Label>Endpoint URL</Label>
              <Input
                placeholder="https://your-server.com/webhooks"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Events</Label>
              <div className="flex flex-wrap gap-2">
                {WEBHOOK_EVENTS.map((event) => (
                  <button
                    key={event}
                    type="button"
                    onClick={() => toggleEvent(event)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selectedEvents.includes(event)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {event}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={handleCreate}
              disabled={creating || !newUrl.trim() || selectedEvents.length === 0}
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create Endpoint
            </Button>
          </div>
        )}

        {/* Webhooks list */}
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : webhooks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No webhook endpoints configured.
          </p>
        ) : (
          <div className="divide-y rounded-md border">
            {webhooks.map((wh) => (
              <div key={wh.id} className="flex items-center justify-between p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium font-mono">{wh.url}</p>
                    <Badge variant={wh.isActive ? 'default' : 'secondary'} className="text-[10px]">
                      {wh.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {wh.events.map((e) => (
                      <Badge key={e} variant="outline" className="text-[10px]">
                        {e}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleteWebhookId(wh.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!deleteWebhookId} onOpenChange={(open) => { if (!open) setDeleteWebhookId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Webhook</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this webhook endpoint? It will stop receiving all event notifications.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteWebhookId && handleDelete(deleteWebhookId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────

export function SecuritySettingsPage() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <SEO title="Security & Integrations" description="Manage 2FA, API keys, and webhook endpoints." path="/settings/security" />
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/profile')} className="mb-2 gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Back to Profile
        </Button>
        <h1 className="text-2xl font-bold">Security & Integrations</h1>
        <p className="text-muted-foreground">
          Manage two-factor authentication, API keys, and webhook endpoints
        </p>
      </div>

      <TwoFactorSection />
      <ApiKeysSection />
      <WebhooksSection />
    </div>
  );
}
