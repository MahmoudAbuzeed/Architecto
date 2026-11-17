import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminService } from '@/services/admin.service';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ChevronLeft, ChevronRight, Shield, Coins, ArrowUpDown, Ban, Gift, Download, Mail } from 'lucide-react';
import {
  PageHeader,
  StatusChip,
  TableSkeleton,
} from '@/components/admin/primitives';
import { FilterBar, FilterPills } from '@/components/admin/primitives/FilterBar';
import {
  planLabel,
  planTone,
  planAccessLabel,
  grantTypeOf,
  grantLabel,
  grantTone,
  isPaidDegraded,
} from '@/lib/plan-display';


interface UserRow {
  id: string;
  email: string;
  name: string;
  credits: number;
  totalCreditsUsed: number;
  isAdmin: boolean;
  isBanned: boolean;
  banReason: string | null;
  isEmailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  activationCheckinSentAt?: string | null;
  winbackCheckinSentAt?: string | null;
  subscription: { planSlug: string; status: string; creditsPerPeriod: number; billingCycle: string; currentPeriodStart: string; currentPeriodEnd: string; providerSubscriptionId?: string } | null;
  _count: { sessions: number; interviewResults: number };
}

const PLANS = ['free', 'pro', 'pro-plus', 'team'];

export function AdminUsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [planFilter, setPlanFilter] = useState('');
  // Dormant cohorts (never-activated | went-quiet) — same definition the founder check-in cron uses.
  const [cohortFilter, setCohortFilter] = useState('');
  const [lifecycleMsg, setLifecycleMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const [creditDialog, setCreditDialog] = useState<{ userId: string; name: string } | null>(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');
  const [proDaysDialog, setProDaysDialog] = useState<{ userId: string; name: string } | null>(null);
  const [proDays, setProDays] = useState('');
  const [proDaysNote, setProDaysNote] = useState('');
  const [planDialog, setPlanDialog] = useState<{ userId: string; name: string; current: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [adminDialog, setAdminDialog] = useState<{ userId: string; name: string; isCurrentAdmin: boolean } | null>(null);
  const [banDialog, setBanDialog] = useState<{ userId: string; name: string; isBanned: boolean } | null>(null);
  const [banReason, setBanReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers({
        page,
        limit: 20,
        search: debouncedSearch || undefined,
        plan: planFilter || undefined,
        cohort: cohortFilter || undefined,
      });
      setUsers(data.users);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, planFilter, cohortFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleAdmin = async (userId: string, current: boolean) => {
    setActionLoading(true);
    try {
      await adminService.toggleAdmin(userId, !current);
      setAdminDialog(null);
      loadUsers();
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleBan = async () => {
    if (!banDialog) return;
    setActionLoading(true);
    try {
      await adminService.toggleUserBan(banDialog.userId, !banDialog.isBanned, banDialog.isBanned ? undefined : banReason || undefined);
      setBanDialog(null);
      setBanReason('');
      loadUsers();
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdjustCredits = async () => {
    if (!creditDialog || !creditAmount) return;
    setActionLoading(true);
    try {
      await adminService.adjustCredits(creditDialog.userId, +creditAmount, creditDesc);
      setCreditDialog(null);
      setCreditAmount('');
      setCreditDesc('');
      loadUsers();
    } finally {
      setActionLoading(false);
    }
  };

  const handleGrantProDays = async () => {
    if (!proDaysDialog) return;
    const days = parseInt(proDays, 10);
    if (!days || days <= 0) return;
    setActionLoading(true);
    try {
      await adminService.grantProDays(proDaysDialog.userId, days, proDaysNote || undefined);
      setProDaysDialog(null);
      setProDays('');
      setProDaysNote('');
      loadUsers();
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangePlan = async () => {
    if (!planDialog || !selectedPlan) return;
    setActionLoading(true);
    try {
      await adminService.updateUserSubscription(planDialog.userId, selectedPlan);
      setPlanDialog(null);
      setSelectedPlan('');
      loadUsers();
    } finally {
      setActionLoading(false);
    }
  };

  const planOptions = [
    { value: '', label: 'All' },
    { value: 'free', label: 'Free' },
    { value: 'pro', label: 'Pro' },
    { value: 'pro-plus', label: 'Pro+' },
    { value: 'team', label: 'Team' },
  ];

  const cohortOptions = [
    { value: '', label: 'All' },
    { value: 'never-activated', label: 'Never started' },
    { value: 'went-quiet', label: 'Went quiet' },
  ];

  const handleExportCsv = async () => {
    if (!cohortFilter) return;
    setActionLoading(true);
    try {
      const blob = await adminService.exportDormantCsv(cohortFilter);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `architecto-${cohortFilter}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePreviewEmail = async () => {
    if (!cohortFilter) return;
    setActionLoading(true);
    setLifecycleMsg('');
    try {
      const r = await adminService.sendLifecycleTest(cohortFilter);
      setLifecycleMsg(`Preview sent to ${r.sentTo}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        eyebrow="People & Money · Users"
        title="Users"
        description={`${total.toLocaleString()} total users on the platform.`}
      />

      <FilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by name or email…"
        trailing={
          cohortFilter ? (
            <>
              {lifecycleMsg && <span className="text-xs text-muted-foreground">{lifecycleMsg}</span>}
              <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={actionLoading}>
                <Download className="h-3.5 w-3.5 mr-1.5" /> Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handlePreviewEmail} disabled={actionLoading}>
                <Mail className="h-3.5 w-3.5 mr-1.5" /> Email me a preview
              </Button>
            </>
          ) : undefined
        }
      >
        <FilterPills
          label="Plan"
          value={planFilter}
          options={planOptions}
          onChange={(v) => {
            setPlanFilter(v);
            setPage(1);
          }}
        />
        <FilterPills
          label="Cohort"
          value={cohortFilter}
          options={cohortOptions}
          onChange={(v) => {
            setCohortFilter(v);
            setPage(1);
          }}
        />
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <TableSkeleton rows={10} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr
                    className="border-b bg-muted/30 text-xs font-medium text-muted-foreground"

                  >
                    <th className="text-left p-3 font-normal">Name</th>
                    <th className="text-left p-3 font-normal">Email</th>
                    <th className="text-left p-3 font-normal">Plan</th>
                    <th className="text-left p-3 font-normal">Access</th>
                    <th className="text-right p-3 font-normal">Sessions</th>
                    <th className="text-left p-3 font-normal">Period Start</th>
                    <th className="text-left p-3 font-normal">Period End</th>
                    <th className="text-left p-3 font-normal">Joined</th>
                    <th className="text-left p-3 font-normal">Last login</th>
                    <th className="text-right p-3 font-normal">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b hover:bg-muted/30 cursor-pointer"
                      onClick={() => navigate(`/admin/users/${u.id}`)}
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {u.name}
                          {cohortFilter && (u.activationCheckinSentAt || u.winbackCheckinSentAt) && (
                            <Badge variant="outline" className="text-[10px] font-normal">check-in sent</Badge>
                          )}
                          {u.isAdmin && <StatusChip tone="purple">Admin</StatusChip>}
                          {u.isBanned && <StatusChip tone="red">Banned</StatusChip>}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{u.email}</td>
                      <td className="p-3">
                        <StatusChip tone={planTone(u.subscription?.planSlug)}>
                          {planLabel(u.subscription?.planSlug)}
                        </StatusChip>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">
                            {planAccessLabel(u.subscription?.planSlug, u.subscription?.status)}
                          </span>
                          {u.subscription && (
                            <StatusChip tone={grantTone(grantTypeOf(u.subscription.providerSubscriptionId))}>
                              {grantLabel(grantTypeOf(u.subscription.providerSubscriptionId))}
                            </StatusChip>
                          )}
                          {isPaidDegraded(u.subscription?.planSlug, u.subscription?.status, u.credits) && (
                            <StatusChip tone="red">Degraded</StatusChip>
                          )}
                        </div>
                      </td>
                      <td
                        className="p-3 text-right tabular-nums text-muted-foreground"

                      >
                        {u._count.sessions}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {u.subscription?.currentPeriodStart
                          ? new Date(u.subscription.currentPeriodStart).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="p-3 text-xs">
                        {u.subscription?.currentPeriodEnd ? (
                          <span className={new Date(u.subscription.currentPeriodEnd) < new Date() ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                            {new Date(u.subscription.currentPeriodEnd).toLocaleDateString()}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {u.lastLoginAt
                          ? new Date(u.lastLoginAt).toLocaleString()
                          : 'Never'}
                      </td>
                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Grant Pro days"
                            onClick={() => setProDaysDialog({ userId: u.id, name: u.name })}
                          >
                            <Gift className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Change plan"
                            onClick={() => {
                              setPlanDialog({ userId: u.id, name: u.name, current: u.subscription?.planSlug || 'free' });
                              {
                                // An unassignable current plan (e.g. enterprise) isn't a
                                // <select> option: the browser would show "Free" while
                                // state still holds the old slug and submits it.
                                const cur = u.subscription?.planSlug || 'free';
                                setSelectedPlan(PLANS.includes(cur) ? cur : 'free');
                              }
                            }}
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Adjust internal balance"
                            onClick={() => setCreditDialog({ userId: u.id, name: u.name })}
                          >
                            <Coins className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={u.isAdmin ? 'Remove admin' : 'Make admin'}
                            onClick={() => setAdminDialog({ userId: u.id, name: u.name, isCurrentAdmin: u.isAdmin })}
                          >
                            <Shield className={`h-3.5 w-3.5 ${u.isAdmin ? 'text-primary' : ''}`} />
                          </Button>
                          {!u.isAdmin && (
                            <Button
                              variant="ghost"
                              size="sm"
                              title={u.isBanned ? 'Unban user' : 'Ban user'}
                              onClick={() => setBanDialog({ userId: u.id, name: u.name, isBanned: u.isBanned })}
                            >
                              <Ban className={`h-3.5 w-3.5 ${u.isBanned ? 'text-destructive' : ''}`} />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Grant Pro Days Dialog */}
      <Dialog open={!!proDaysDialog} onOpenChange={() => setProDaysDialog(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Grant Pro days to {proDaysDialog?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Grants a non-renewing “day pass” of full Pro access. If the user already pays, the
              days are banked and applied automatically when they lapse to free.
            </p>
            <div>
              <label className="text-sm font-medium">Days</label>
              <Input
                type="number"
                min={1}
                value={proDays}
                onChange={(e) => setProDays(e.target.value)}
                placeholder="e.g. 7"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Note (optional)</label>
              <Input
                value={proDaysNote}
                onChange={(e) => setProDaysNote(e.target.value)}
                placeholder="Reason for the grant"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProDaysDialog(null)}>Cancel</Button>
            <Button onClick={handleGrantProDays} disabled={actionLoading || !proDays}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Grant'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Internal balance Dialog */}
      <Dialog open={!!creditDialog} onOpenChange={() => setCreditDialog(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Adjust internal balance for {creditDialog?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Internal AI fuel only — not shown to the user and does not change their plan. To
              comp access, use <span className="font-medium">Grant Pro days</span> instead.
            </p>
            <div>
              <label className="text-sm font-medium">Amount (positive to add, negative to remove)</label>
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
            <Button variant="outline" onClick={() => setCreditDialog(null)}>Cancel</Button>
            <Button onClick={handleAdjustCredits} disabled={actionLoading || !creditAmount}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Plan Change Dialog */}
      <Dialog open={!!planDialog} onOpenChange={() => setPlanDialog(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Change Plan for {planDialog?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Current plan: <Badge variant="secondary">{planDialog?.current}</Badge>
            </p>
            <div>
              <label className="text-sm font-medium">New Plan</label>
              <select
                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
              >
                {PLANS.map((p) => (
                  <option key={p} value={p}>{p === 'pro-plus' ? 'Pro+' : p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlanDialog(null)}>Cancel</Button>
            <Button onClick={handleChangePlan} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Plan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin Toggle Confirmation Dialog */}
      {adminDialog && (
        <Dialog open={!!adminDialog} onOpenChange={() => setAdminDialog(null)}>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>
                {adminDialog.isCurrentAdmin ? 'Remove Admin Privileges' : 'Grant Admin Privileges'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm">
                {adminDialog.isCurrentAdmin ? (
                  <>
                    Are you sure you want to remove admin privileges from <strong>{adminDialog.name}</strong>? 
                    They will no longer have access to the admin panel.
                  </>
                ) : (
                  <>
                    Are you sure you want to make <strong>{adminDialog.name}</strong> an admin? 
                    They will have access to all admin features.
                  </>
                )}
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAdminDialog(null)}>Cancel</Button>
              <Button 
                variant={adminDialog.isCurrentAdmin ? 'destructive' : 'default'}
                onClick={() => handleToggleAdmin(adminDialog.userId, adminDialog.isCurrentAdmin)}
                disabled={actionLoading}
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (adminDialog.isCurrentAdmin ? 'Remove Admin' : 'Make Admin')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Ban/Unban Dialog */}
      {banDialog && (
        <Dialog open={!!banDialog} onOpenChange={() => { setBanDialog(null); setBanReason(''); }}>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>
                {banDialog.isBanned ? 'Unban User' : 'Ban User'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm">
                {banDialog.isBanned ? (
                  <>Are you sure you want to unban <strong>{banDialog.name}</strong>? They will regain access to the platform.</>
                ) : (
                  <>Are you sure you want to ban <strong>{banDialog.name}</strong>? They will be immediately blocked from all API access.</>
                )}
              </p>
              {!banDialog.isBanned && (
                <Textarea
                  placeholder="Reason for ban (optional)"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  rows={2}
                />
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setBanDialog(null); setBanReason(''); }}>Cancel</Button>
              <Button
                variant={banDialog.isBanned ? 'default' : 'destructive'}
                onClick={handleToggleBan}
                disabled={actionLoading}
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (banDialog.isBanned ? 'Unban User' : 'Ban User')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
