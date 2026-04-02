import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '@/services/admin.service';
import type { EnterpriseAccount } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Building2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Users,
  CreditCard,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';

interface ProvisionForm {
  name: string;
  contactName: string;
  contactEmail: string;
  maxSeats: string;
  creditsPerSeat: string;
  billingCycle: string;
  contractStartDate: string;
  contractEndDate: string;
  notes: string;
  inquiryId?: string;
}

const emptyForm: ProvisionForm = {
  name: '',
  contactName: '',
  contactEmail: '',
  maxSeats: '10',
  creditsPerSeat: '1470000',
  billingCycle: 'monthly',
  contractStartDate: new Date().toISOString().split('T')[0],
  contractEndDate: '',
  notes: '',
};

function formatCredits(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'active') return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>;
  if (status === 'suspended') return <Badge variant="destructive">Suspended</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
}

export function AdminEnterprisePage() {
  const navigate = useNavigate();
  const [data, setData] = useState<{ items: EnterpriseAccount[]; total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [provisionOpen, setProvisionOpen] = useState(false);
  const [form, setForm] = useState<ProvisionForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInviteCode, setSuccessInviteCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getEnterprises({ page, limit: 15, status: statusFilter || undefined });
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  function openProvision() {
    setForm(emptyForm);
    setError(null);
    setSuccessInviteCode(null);
    setProvisionOpen(true);
  }

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.contactName || !form.contactEmail || !form.maxSeats || !form.creditsPerSeat) {
      setError('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await adminService.provisionEnterprise({
        name: form.name,
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        maxSeats: parseInt(form.maxSeats),
        creditsPerSeat: parseInt(form.creditsPerSeat),
        billingCycle: form.billingCycle,
        contractStartDate: form.contractStartDate,
        contractEndDate: form.contractEndDate || undefined,
        notes: form.notes || undefined,
        inquiryId: form.inquiryId || undefined,
      });
      setSuccessInviteCode(result.team?.inviteCode ?? null);
      load();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr?.response?.data?.message ?? 'Failed to provision enterprise.');
    } finally {
      setSubmitting(false);
    }
  }

  function copyInviteLink() {
    const link = `${window.location.origin}/teams/join/${successInviteCode}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Enterprise Accounts
          </h1>
          <p className="text-muted-foreground">{total} enterprise client{total !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={openProvision} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Provision Enterprise
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading && !data ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Building2 className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No enterprise accounts yet.</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={openProvision}>
                <Plus className="h-4 w-4 mr-1" />
                Provision your first enterprise
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {items.map((ent) => (
                <div key={ent.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-base">{ent.name}</p>
                        <StatusBadge status={ent.status} />
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {ent.contactName} — <a href={`mailto:${ent.contactEmail}`} className="text-primary hover:underline">{ent.contactEmail}</a>
                      </p>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {ent.team._count.members}/{ent.maxSeats} seats
                        </span>
                        <span className="flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5" />
                          {formatCredits(ent.totalCredits)} credits total
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(ent.contractStartDate).toLocaleDateString()}
                          {ent.contractEndDate && ` → ${new Date(ent.contractEndDate).toLocaleDateString()}`}
                        </span>
                        <span className="capitalize text-xs border rounded px-1.5 py-0.5">{ent.billingCycle}</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/admin/enterprise/${ent.id}`)}
                      className="gap-1.5 shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Manage
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {page} of {totalPages} ({total} total)</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Provision Dialog */}
      <Dialog open={provisionOpen} onOpenChange={(o) => { if (!o && !submitting) { setProvisionOpen(false); setSuccessInviteCode(null); } }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Provision Enterprise Account
            </DialogTitle>
            <DialogDescription>
              Set up a custom enterprise subscription. The contact email will become the team owner.
            </DialogDescription>
          </DialogHeader>

          {successInviteCode ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <h3 className="text-lg font-semibold">Enterprise provisioned!</h3>
              <p className="text-sm text-muted-foreground">
                Share this invite link with the enterprise contact so they can onboard their team:
              </p>
              <div className="flex items-center gap-2 w-full">
                <Input
                  readOnly
                  value={`${window.location.origin}/teams/join/${successInviteCode}`}
                  className="text-xs"
                />
                <Button size="sm" variant="outline" onClick={copyInviteLink} className="shrink-0">
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <Button className="mt-2" onClick={() => { setProvisionOpen(false); setSuccessInviteCode(null); }}>
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleProvision} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ent-name">Company Name *</Label>
                <Input id="ent-name" placeholder="Acme Corp" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ent-contact-name">Contact Name *</Label>
                  <Input id="ent-contact-name" placeholder="Jane Smith" value={form.contactName} onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ent-contact-email">Contact Email *</Label>
                  <Input id="ent-contact-email" type="email" placeholder="jane@acme.com" value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ent-seats">Seat Count *</Label>
                  <Input id="ent-seats" type="number" min={1} placeholder="50" value={form.maxSeats} onChange={(e) => setForm((f) => ({ ...f, maxSeats: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ent-credits-seat">Credits per Seat *</Label>
                  <Input id="ent-credits-seat" type="number" min={1} placeholder="1470000" value={form.creditsPerSeat} onChange={(e) => setForm((f) => ({ ...f, creditsPerSeat: e.target.value }))} required />
                </div>
              </div>

              {form.maxSeats && form.creditsPerSeat && (
                <p className="text-xs text-muted-foreground -mt-1">
                  Total credits: {formatCredits(parseInt(form.maxSeats || '0') * parseInt(form.creditsPerSeat || '0'))}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="ent-billing">Billing Cycle</Label>
                <select
                  id="ent-billing"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={form.billingCycle}
                  onChange={(e) => setForm((f) => ({ ...f, billingCycle: e.target.value }))}
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ent-start">Contract Start *</Label>
                  <Input id="ent-start" type="date" value={form.contractStartDate} onChange={(e) => setForm((f) => ({ ...f, contractStartDate: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ent-end">Contract End</Label>
                  <Input id="ent-end" type="date" value={form.contractEndDate} onChange={(e) => setForm((f) => ({ ...f, contractEndDate: e.target.value }))} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ent-notes">Notes</Label>
                <Textarea id="ent-notes" placeholder="Any internal notes about this account…" className="min-h-[80px] resize-none" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setProvisionOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Provision
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
