import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminService } from '@/services/admin.service';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowLeft, Shield, Coins, ArrowUpDown, KeyRound, Ban } from 'lucide-react';

const PLANS = ['free', 'pro', 'pro-plus', 'team'];

interface UserSession {
  id: string;
  title: string;
  mode: string;
  createdAt: string;
}

interface CreditTransaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
}

interface InterviewResult {
  id: string;
  questionSlug: string;
  overallScore: number | null;
  createdAt: string;
}

interface UserSubscription {
  planSlug: string;
  status: string;
  creditsPerPeriod: number;
  currentPeriodEnd: string;
}

interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  credits: number;
  totalCreditsUsed: number;
  isAdmin: boolean;
  isBanned: boolean;
  banReason?: string;
  bannedAt?: string;
  role?: string;
  twoFactorEnabled: boolean;
  failedLoginAttempts: number;
  lockedUntil?: string;
  subscription?: UserSubscription;
  recentSessions?: UserSession[];
  recentTransactions?: CreditTransaction[];
  interviewResults?: InterviewResult[];
  _count: {
    sessions: number;
    interviewResults: number;
    publishedDesigns: number;
  };
}

export function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [creditDialog, setCreditDialog] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');
  const [planDialog, setPlanDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [adminDialog, setAdminDialog] = useState(false);
  const [banDialog, setBanDialog] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadUser = useCallback(() => {
    if (!id) return;
    setLoading(true);
    adminService.getUserDetail(id).then(setUser).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <p className="text-center mt-8">User not found</p>;

  const handleAdjustCredits = async () => {
    if (!creditAmount) return;
    setActionLoading(true);
    try {
      await adminService.adjustCredits(user.id, +creditAmount, creditDesc);
      setCreditDialog(false);
      setCreditAmount('');
      setCreditDesc('');
      loadUser();
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangePlan = async () => {
    if (!selectedPlan) return;
    setActionLoading(true);
    try {
      await adminService.updateUserSubscription(user.id, selectedPlan);
      setPlanDialog(false);
      setSelectedPlan('');
      loadUser();
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleAdmin = async () => {
    setActionLoading(true);
    try {
      await adminService.toggleAdmin(user.id, !user.isAdmin);
      setAdminDialog(false);
      loadUser();
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleBan = async () => {
    setActionLoading(true);
    try {
      await adminService.toggleUserBan(user.id, !user.isBanned, user.isBanned ? undefined : banReason || undefined);
      setBanDialog(false);
      setBanReason('');
      loadUser();
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/users')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {user.name}
            {user.isAdmin && <Badge variant="outline">Admin</Badge>}
            {user.isBanned && <Badge variant="destructive">Banned</Badge>}
          </h1>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </div>

      {user.isBanned && (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <div className="flex items-center gap-2 text-destructive font-medium">
            <Ban className="h-4 w-4" />
            This user is banned
          </div>
          {user.banReason && (
            <p className="text-sm text-muted-foreground mt-1">Reason: {user.banReason}</p>
          )}
          {user.bannedAt && (
            <p className="text-xs text-muted-foreground mt-1">Banned on: {new Date(user.bannedAt).toLocaleString()}</p>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setPlanDialog(true);
            setSelectedPlan(user.subscription?.planSlug || 'free');
          }}
        >
          <ArrowUpDown className="h-3.5 w-3.5 mr-2" />
          Change Plan
        </Button>
        <Button variant="outline" size="sm" onClick={() => setCreditDialog(true)}>
          <Coins className="h-3.5 w-3.5 mr-2" />
          Adjust Credits
        </Button>
        <Button variant="outline" size="sm" onClick={() => setAdminDialog(true)}>
          <Shield className="h-3.5 w-3.5 mr-2" />
          {user.isAdmin ? 'Remove Admin' : 'Make Admin'}
        </Button>
        {!user.isAdmin && (
          <Button
            variant={user.isBanned ? 'outline' : 'destructive'}
            size="sm"
            onClick={() => setBanDialog(true)}
          >
            <Ban className="h-3.5 w-3.5 mr-2" />
            {user.isBanned ? 'Unban User' : 'Ban User'}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{user.credits.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Used</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{user.totalCreditsUsed.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="default">
              {user.subscription?.planSlug?.replace('-', ' ') || 'Free'}
            </Badge>
            {user.subscription && (
              <p className="text-xs text-muted-foreground mt-1">
                {user.subscription.status}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm space-y-1">
              <div>{user._count.sessions} sessions</div>
              <div>{user._count.interviewResults} interviews</div>
              <div>{user._count.publishedDesigns} published</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <KeyRound className="h-5 w-5" />
            Security & Enterprise
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Role</p>
              <Badge
                variant={user.role === 'USER' ? 'secondary' : 'default'}
                className={
                  user.role === 'SUPER_ADMIN'
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : user.role === 'ADMIN'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : ''
                }
              >
                {user.role || 'USER'}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground">2FA Status</p>
              <Badge
                variant={user.twoFactorEnabled ? 'default' : 'secondary'}
                className={
                  user.twoFactorEnabled
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : ''
                }
              >
                {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground">Failed Login Attempts</p>
              <p className={`font-medium ${user.failedLoginAttempts > 0 ? 'text-red-600' : ''}`}>
                {user.failedLoginAttempts ?? 0}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Account Lock</p>
              {user.lockedUntil && new Date(user.lockedUntil) > new Date() ? (
                <p className="font-medium text-red-600">
                  Locked until {new Date(user.lockedUntil).toLocaleString()}
                </p>
              ) : (
                <p className="font-medium text-green-600">Not locked</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {user.subscription && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Plan</p>
                <p className="font-medium capitalize">{user.subscription.planSlug.replace('-', ' ')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <p className="font-medium">{user.subscription.status}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Credits/Period</p>
                <p className="font-medium">{user.subscription.creditsPerPeriod?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Period End</p>
                <p className="font-medium">
                  {user.subscription.currentPeriodEnd
                    ? new Date(user.subscription.currentPeriodEnd).toLocaleDateString()
                    : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {user.recentSessions?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions yet</p>
          ) : (
            <div className="space-y-2">
              {user.recentSessions?.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-2 rounded bg-muted/30 text-sm">
                  <div>
                    <span className="font-medium">{s.title}</span>
                    <Badge variant="outline" className="ml-2 text-xs">{s.mode}</Badge>
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {new Date(s.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Credit Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {user.recentTransactions?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-medium">Type</th>
                    <th className="text-right p-2 font-medium">Amount</th>
                    <th className="text-left p-2 font-medium">Description</th>
                    <th className="text-left p-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {user.recentTransactions?.map((t) => (
                    <tr key={t.id} className="border-b">
                      <td className="p-2">
                        <Badge variant="outline" className="text-xs">{t.type}</Badge>
                      </td>
                      <td className={`p-2 text-right font-mono ${t.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString()}
                      </td>
                      <td className="p-2 text-muted-foreground">{t.description}</td>
                      <td className="p-2 text-muted-foreground text-xs">
                        {new Date(t.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Interview Results</CardTitle>
        </CardHeader>
        <CardContent>
          {user.interviewResults?.length === 0 ? (
            <p className="text-sm text-muted-foreground">No interview results yet</p>
          ) : (
            <div className="space-y-2">
              {user.interviewResults?.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-2 rounded bg-muted/30 text-sm">
                  <div>
                    <span className="font-medium">{r.questionSlug}</span>
                    {r.overallScore != null && (
                      <Badge variant="outline" className="ml-2">{r.overallScore.toFixed(1)}/10</Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Credit Dialog */}
      <Dialog open={creditDialog} onOpenChange={setCreditDialog}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Adjust Credits</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Amount</label>
              <Input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="e.g. 50000 or -10000"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                value={creditDesc}
                onChange={(e) => setCreditDesc(e.target.value)}
                placeholder="Reason for adjustment"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreditDialog(false)}>Cancel</Button>
            <Button onClick={handleAdjustCredits} disabled={actionLoading || !creditAmount}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Plan Dialog */}
      <Dialog open={planDialog} onOpenChange={setPlanDialog}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Change Plan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
            >
              {PLANS.map((p) => (
                <option key={p} value={p}>{p === 'pro-plus' ? 'Pro+' : p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlanDialog(false)}>Cancel</Button>
            <Button onClick={handleChangePlan} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Plan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin Toggle Confirmation Dialog */}
      <Dialog open={adminDialog} onOpenChange={setAdminDialog}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>
              {user?.isAdmin ? 'Remove Admin Privileges' : 'Grant Admin Privileges'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm">
              {user?.isAdmin ? (
                <>
                  Are you sure you want to remove admin privileges from <strong>{user.name}</strong>?
                  They will no longer have access to the admin panel.
                </>
              ) : (
                <>
                  Are you sure you want to make <strong>{user.name}</strong> an admin?
                  They will have access to all admin features.
                </>
              )}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdminDialog(false)}>Cancel</Button>
            <Button
              variant={user?.isAdmin ? 'destructive' : 'default'}
              onClick={handleToggleAdmin}
              disabled={actionLoading}
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (user?.isAdmin ? 'Remove Admin' : 'Make Admin')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban/Unban Dialog */}
      <Dialog open={banDialog} onOpenChange={(open) => { setBanDialog(open); if (!open) setBanReason(''); }}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>
              {user?.isBanned ? 'Unban User' : 'Ban User'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm">
              {user?.isBanned ? (
                <>Are you sure you want to unban <strong>{user.name}</strong>? They will regain access to the platform.</>
              ) : (
                <>Are you sure you want to ban <strong>{user.name}</strong>? They will be immediately blocked from all API access.</>
              )}
            </p>
            {!user?.isBanned && (
              <Textarea
                placeholder="Reason for ban (optional)"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                rows={2}
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setBanDialog(false); setBanReason(''); }}>Cancel</Button>
            <Button
              variant={user?.isBanned ? 'default' : 'destructive'}
              onClick={handleToggleBan}
              disabled={actionLoading}
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (user?.isBanned ? 'Unban User' : 'Ban User')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
