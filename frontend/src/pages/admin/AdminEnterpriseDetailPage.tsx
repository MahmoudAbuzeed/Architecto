import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '@/services/admin.service';
import type { EnterpriseAccount, EnterpriseUsage } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Loader2,
  ArrowLeft,
  Users,
  CreditCard,
  Calendar,
  Copy,
  Check,
  BarChart3,
  Settings2,
  Coins,
  MessageSquare,
  Swords,
  Edit2,
  CheckCircle2,
} from 'lucide-react';

function formatCredits(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>;
  if (status === 'suspended') return <Badge variant="destructive">Suspended</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
}

export function AdminEnterpriseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [enterprise, setEnterprise] = useState<EnterpriseAccount | null>(null);
  const [usage, setUsage] = useState<EnterpriseUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [usageLoading, setUsageLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Edit settings state
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', maxSeats: '', creditsPerSeat: '', billingCycle: '', contractEndDate: '', status: '', notes: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Credits adjustment state
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [creditsForm, setCreditsForm] = useState({ amount: '', description: '', applyToAll: true });
  const [creditsSubmitting, setCreditsSubmitting] = useState(false);
  const [creditsError, setCreditsError] = useState<string | null>(null);
  const [creditsSuccess, setCreditsSuccess] = useState(false);

  const loadEnterprise = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await adminService.getEnterprise(id);
      setEnterprise(res);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadUsage = useCallback(async () => {
    if (!id) return;
    setUsageLoading(true);
    try {
      const res = await adminService.getEnterpriseUsage(id);
      setUsage(res);
    } finally {
      setUsageLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    loadEnterprise();
    loadUsage();
  }, [id, loadEnterprise, loadUsage]);

  function openEdit() {
    if (!enterprise) return;
    setEditForm({
      name: enterprise.name,
      maxSeats: String(enterprise.maxSeats),
      creditsPerSeat: String(enterprise.creditsPerSeat),
      billingCycle: enterprise.billingCycle,
      contractEndDate: enterprise.contractEndDate ? enterprise.contractEndDate.split('T')[0] : '',
      status: enterprise.status,
      notes: enterprise.notes ?? '',
    });
    setEditError(null);
    setEditOpen(true);
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    setEditSubmitting(true);
    setEditError(null);
    try {
      await adminService.updateEnterprise(id!, {
        name: editForm.name || undefined,
        maxSeats: editForm.maxSeats ? parseInt(editForm.maxSeats) : undefined,
        creditsPerSeat: editForm.creditsPerSeat ? parseInt(editForm.creditsPerSeat) : undefined,
        billingCycle: editForm.billingCycle || undefined,
        contractEndDate: editForm.contractEndDate || null,
        status: editForm.status || undefined,
        notes: editForm.notes,
      });
      setEditOpen(false);
      loadEnterprise();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setEditError(axiosErr?.response?.data?.message ?? 'Failed to update enterprise.');
    } finally {
      setEditSubmitting(false);
    }
  }

  async function handleCredits(e: React.FormEvent) {
    e.preventDefault();
    setCreditsSubmitting(true);
    setCreditsError(null);
    setCreditsSuccess(false);
    try {
      await adminService.adjustEnterpriseCredits(id!, {
        amount: parseInt(creditsForm.amount),
        description: creditsForm.description,
        applyToAll: creditsForm.applyToAll,
      });
      setCreditsSuccess(true);
      loadUsage();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setCreditsError(axiosErr?.response?.data?.message ?? 'Failed to adjust credits.');
    } finally {
      setCreditsSubmitting(false);
    }
  }

  function copyInviteLink() {
    if (!enterprise || !enterprise.team) return;
    const link = `${window.location.origin}/teams/join/${enterprise.team.inviteCode}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!enterprise) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        Enterprise account not found.
      </div>
    );
  }

  const inviteLink = enterprise.team
    ? `${window.location.origin}/teams/join/${enterprise.team.inviteCode}`
    : '';
  const seatsUsed = enterprise.team?._count?.members ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/enterprise')} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{enterprise.name}</h1>
            <StatusBadge status={enterprise.status} />
          </div>
          <p className="text-muted-foreground text-sm">
            {enterprise.contactName} — <a href={`mailto:${enterprise.contactEmail}`} className="text-primary hover:underline">{enterprise.contactEmail}</a>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={openEdit} className="gap-1.5">
          <Edit2 className="h-4 w-4" /> Edit Settings
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Seats Used</p>
            <p className="text-2xl font-bold mt-1">{seatsUsed}<span className="text-base font-normal text-muted-foreground">/{enterprise.maxSeats}</span></p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><CreditCard className="h-3.5 w-3.5" /> Total Credits</p>
            <p className="text-2xl font-bold mt-1">{formatCredits(enterprise.totalCredits)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><BarChart3 className="h-3.5 w-3.5" /> Sessions</p>
            <p className="text-2xl font-bold mt-1">{usageLoading ? '—' : (usage?.totalSessions ?? 0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Swords className="h-3.5 w-3.5" /> Interviews</p>
            <p className="text-2xl font-bold mt-1">{usageLoading ? '—' : (usage?.totalInterviews ?? 0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Contract Info + Invite Link */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Contract</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><span className="text-muted-foreground">Billing:</span> <span className="capitalize">{enterprise.billingCycle}</span></p>
            <p><span className="text-muted-foreground">Start:</span> {new Date(enterprise.contractStartDate).toLocaleDateString()}</p>
            <p><span className="text-muted-foreground">End:</span> {enterprise.contractEndDate ? new Date(enterprise.contractEndDate).toLocaleDateString() : <span className="text-muted-foreground italic">No end date</span>}</p>
            <p><span className="text-muted-foreground">Credits/seat:</span> {formatCredits(enterprise.creditsPerSeat)}/month</p>
            {enterprise.notes && <p className="text-muted-foreground mt-2 text-xs italic">{enterprise.notes}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5"><Users className="h-4 w-4" /> Team Invite Link</CardTitle>
            <CardDescription className="text-xs">Share with the enterprise contact to onboard their team.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {enterprise.team ? (
              <div className="flex items-center gap-2">
                <Input readOnly value={inviteLink} className="text-xs" />
                <Button size="sm" variant="outline" onClick={copyInviteLink} className="shrink-0">
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No team linked to this account.</p>
            )}
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 w-full"
              onClick={() => setCreditsOpen(true)}
            >
              <Coins className="h-4 w-4" />
              Adjust Credits
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" /> Members ({enterprise.team?.members?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!enterprise.team?.members?.length ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No members yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left px-4 py-2 font-medium">Name</th>
                    <th className="text-left px-4 py-2 font-medium">Email</th>
                    <th className="text-left px-4 py-2 font-medium">Role</th>
                    <th className="text-right px-4 py-2 font-medium">Credits Left</th>
                    <th className="text-right px-4 py-2 font-medium">Credits Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {enterprise.team?.members?.map((m) => (
                    <tr key={m.id} className="hover:bg-muted/20">
                      <td className="px-4 py-2 font-medium">{m.user.name}</td>
                      <td className="px-4 py-2 text-muted-foreground">{m.user.email}</td>
                      <td className="px-4 py-2">
                        <Badge variant={m.role === 'OWNER' ? 'default' : 'secondary'} className="text-xs">{m.role}</Badge>
                      </td>
                      <td className="px-4 py-2 text-right">{formatCredits(m.user.credits)}</td>
                      <td className="px-4 py-2 text-right text-muted-foreground">{formatCredits(m.user.totalCreditsUsed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Per-member Usage */}
      {!usageLoading && usage && usage.perMember.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> Usage Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left px-4 py-2 font-medium">Member</th>
                    <th className="text-right px-4 py-2 font-medium">Sessions</th>
                    <th className="text-right px-4 py-2 font-medium">Interviews</th>
                    <th className="text-right px-4 py-2 font-medium">Credits Used</th>
                    <th className="text-right px-4 py-2 font-medium">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {usage.perMember.map((m) => (
                    <tr key={m.userId} className="hover:bg-muted/20">
                      <td className="px-4 py-2">
                        <p className="font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.email}</p>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex flex-col items-end gap-0.5">
                          <span>{m.sessions}</span>
                          <div className="flex gap-1 text-xs text-muted-foreground">
                            {m.sessionsByMode.DESIGN ? <span className="flex items-center gap-0.5"><MessageSquare className="h-3 w-3" />{m.sessionsByMode.DESIGN}</span> : null}
                            {m.sessionsByMode.INTERVIEW ? <span className="flex items-center gap-0.5"><Swords className="h-3 w-3" />{m.sessionsByMode.INTERVIEW}</span> : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right">{m.interviews}</td>
                      <td className="px-4 py-2 text-right">{formatCredits(m.creditsUsed)}</td>
                      <td className="px-4 py-2 text-right">{formatCredits(m.creditsRemaining)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t bg-muted/20">
                  <tr>
                    <td className="px-4 py-2 font-semibold">Total</td>
                    <td className="px-4 py-2 text-right font-semibold">{usage.totalSessions}</td>
                    <td className="px-4 py-2 text-right font-semibold">{usage.totalInterviews}</td>
                    <td className="px-4 py-2 text-right font-semibold">{formatCredits(usage.totalCreditsUsed)}</td>
                    <td className="px-4 py-2 text-right"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Settings Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" /> Edit Enterprise Settings
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Company Name</Label>
              <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-seats">Max Seats</Label>
                <Input id="edit-seats" type="number" min={1} value={editForm.maxSeats} onChange={(e) => setEditForm((f) => ({ ...f, maxSeats: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-credits">Credits/Seat</Label>
                <Input id="edit-credits" type="number" min={1} value={editForm.creditsPerSeat} onChange={(e) => setEditForm((f) => ({ ...f, creditsPerSeat: e.target.value }))} />
              </div>
            </div>

            {editForm.maxSeats && editForm.creditsPerSeat && (
              <p className="text-xs text-muted-foreground -mt-1">
                New total credits: {formatCredits(parseInt(editForm.maxSeats || '0') * parseInt(editForm.creditsPerSeat || '0'))}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-billing">Billing Cycle</Label>
                <select
                  id="edit-billing"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={editForm.billingCycle}
                  onChange={(e) => setEditForm((f) => ({ ...f, billingCycle: e.target.value }))}
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Status</Label>
                <select
                  id="edit-status"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={editForm.status}
                  onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-end">Contract End Date</Label>
              <Input id="edit-end" type="date" value={editForm.contractEndDate} onChange={(e) => setEditForm((f) => ({ ...f, contractEndDate: e.target.value }))} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea id="edit-notes" className="resize-none min-h-[80px]" value={editForm.notes} onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))} />
            </div>

            {editError && <p className="text-sm text-destructive">{editError}</p>}

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={editSubmitting}>
                {editSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Adjust Credits Dialog */}
      <Dialog open={creditsOpen} onOpenChange={(o) => { if (!o) { setCreditsOpen(false); setCreditsSuccess(false); setCreditsError(null); } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-primary" /> Adjust Enterprise Credits
            </DialogTitle>
            <DialogDescription>Add or deduct credits from team members.</DialogDescription>
          </DialogHeader>

          {creditsSuccess ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="h-10 w-10 text-green-500" />
              <p className="font-semibold">Credits adjusted successfully.</p>
              <Button variant="outline" onClick={() => { setCreditsOpen(false); setCreditsSuccess(false); }}>Close</Button>
            </div>
          ) : (
            <form onSubmit={handleCredits} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cr-amount">Amount (negative to deduct)</Label>
                <Input id="cr-amount" type="number" placeholder="e.g. 500000" value={creditsForm.amount} onChange={(e) => setCreditsForm((f) => ({ ...f, amount: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cr-desc">Description</Label>
                <Input id="cr-desc" placeholder="e.g. Monthly renewal" value={creditsForm.description} onChange={(e) => setCreditsForm((f) => ({ ...f, description: e.target.value }))} required />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="cr-all"
                  checked={creditsForm.applyToAll}
                  onChange={(e) => setCreditsForm((f) => ({ ...f, applyToAll: e.target.checked }))}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="cr-all" className="font-normal cursor-pointer">Apply to all members</Label>
              </div>
              {creditsError && <p className="text-sm text-destructive">{creditsError}</p>}
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setCreditsOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={creditsSubmitting}>
                  {creditsSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Apply
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
