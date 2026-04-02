import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { adminService } from '@/services/admin.service';
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Building2,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  teamSize?: string | null;
  message: string;
  source: string;
  type?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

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
  inquiryId: string;
}

function formatCredits(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

const PROVISIONABLE_STATUSES = ['new', 'contacted', 'qualified'];

export function AdminInquiriesPage() {
  const [data, setData] = useState<{ items: ContactInquiry[]; total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Provision dialog state
  const [provisionOpen, setProvisionOpen] = useState(false);
  const [provisionForm, setProvisionForm] = useState<ProvisionForm>({
    name: '', contactName: '', contactEmail: '', maxSeats: '10',
    creditsPerSeat: '1470000', billingCycle: 'monthly',
    contractStartDate: new Date().toISOString().split('T')[0],
    contractEndDate: '', notes: '', inquiryId: '',
  });
  const [provisionSubmitting, setProvisionSubmitting] = useState(false);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const [provisionInviteCode, setProvisionInviteCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    adminService
      .getContactInquiries({ page, limit: 15, status: statusFilter || undefined, source: sourceFilter || undefined })
      .then(setData)
      .finally(() => setLoading(false));
  }, [page, statusFilter, sourceFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      setUpdatingId(id);
      await adminService.updateContactInquiryStatus(id, status);
      setData((prev) =>
        prev ? { ...prev, items: prev.items.map((i) => (i.id === id ? { ...i, status } : i)) } : null,
      );
    } finally {
      setUpdatingId(null);
    }
  };

  function openProvision(inquiry: ContactInquiry) {
    setProvisionForm({
      name: inquiry.company ?? inquiry.name,
      contactName: inquiry.name,
      contactEmail: inquiry.email,
      maxSeats: inquiry.teamSize?.replace(/\D.*/, '') || '10',
      creditsPerSeat: '1470000',
      billingCycle: 'monthly',
      contractStartDate: new Date().toISOString().split('T')[0],
      contractEndDate: '',
      notes: inquiry.message,
      inquiryId: inquiry.id,
    });
    setProvisionError(null);
    setProvisionInviteCode(null);
    setProvisionOpen(true);
  }

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    setProvisionSubmitting(true);
    setProvisionError(null);
    try {
      const result = await adminService.provisionEnterprise({
        name: provisionForm.name,
        contactName: provisionForm.contactName,
        contactEmail: provisionForm.contactEmail,
        maxSeats: parseInt(provisionForm.maxSeats),
        creditsPerSeat: parseInt(provisionForm.creditsPerSeat),
        billingCycle: provisionForm.billingCycle,
        contractStartDate: provisionForm.contractStartDate,
        contractEndDate: provisionForm.contractEndDate || undefined,
        notes: provisionForm.notes || undefined,
        inquiryId: provisionForm.inquiryId,
      });
      setProvisionInviteCode(result.team?.inviteCode ?? null);
      // Update inquiry status locally
      setData((prev) =>
        prev
          ? { ...prev, items: prev.items.map((i) => (i.id === provisionForm.inquiryId ? { ...i, status: 'provisioned' } : i)) }
          : null,
      );
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setProvisionError(axiosErr?.response?.data?.message ?? 'Failed to provision enterprise.');
    } finally {
      setProvisionSubmitting(false);
    }
  }

  function copyInviteLink() {
    const link = `${window.location.origin}/teams/join/${provisionInviteCode}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="h-6 w-6" />
          Inquiries & Feedback
        </h1>
        <p className="text-muted-foreground">{total} total entries</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={sourceFilter}
          onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Sources</option>
          <option value="enterprise">Enterprise</option>
          <option value="feedback">User Feedback</option>
        </select>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="provisioned">Provisioned</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No inquiries found.
            </div>
          ) : (
            <div className="divide-y">
              {items.map((inquiry) => (
                <div key={inquiry.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{inquiry.name}</p>
                        <a href={`mailto:${inquiry.email}`} className="text-sm text-primary hover:underline truncate">
                          {inquiry.email}
                        </a>
                        {inquiry.source === 'feedback' && (
                          <Badge variant="outline" className={`text-xs shrink-0 ${
                            inquiry.type === 'feature_request' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20'
                            : inquiry.type === 'bug_report' ? 'bg-red-500/10 text-red-600 border-red-500/20'
                            : inquiry.type === 'feedback' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                            : 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20'
                          }`}>
                            {inquiry.type === 'feature_request' ? '💡 Feature'
                              : inquiry.type === 'bug_report' ? '🐛 Bug'
                              : inquiry.type === 'feedback' ? '💬 Feedback'
                              : '📝 Other'}
                          </Badge>
                        )}
                        {inquiry.source === 'enterprise' && (
                          <Badge variant="outline" className="text-xs shrink-0 bg-indigo-500/10 text-indigo-600 border-indigo-500/20">
                            🏢 Enterprise
                          </Badge>
                        )}
                        <Badge
                          variant={
                            inquiry.status === 'new' ? 'default'
                              : inquiry.status === 'provisioned' ? 'outline'
                              : inquiry.status === 'closed' ? 'secondary'
                              : 'outline'
                          }
                          className={`text-xs shrink-0 ${inquiry.status === 'provisioned' ? 'bg-green-500/10 text-green-600 border-green-500/20' : ''}`}
                        >
                          {inquiry.status}
                        </Badge>
                      </div>
                      {(inquiry.company || inquiry.teamSize) && (
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                          {inquiry.company && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5" />
                              {inquiry.company}
                            </span>
                          )}
                          {inquiry.teamSize && <span>Team: {inquiry.teamSize}</span>}
                        </div>
                      )}
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{inquiry.message}</p>
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline mt-1"
                        onClick={() => setExpandedId(expandedId === inquiry.id ? null : inquiry.id)}
                      >
                        {expandedId === inquiry.id ? 'Show less' : 'Show full message'}
                      </button>
                      {expandedId === inquiry.id && (
                        <div className="mt-2 p-3 rounded-lg bg-muted/50 text-sm whitespace-pre-wrap">{inquiry.message}</div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">{new Date(inquiry.createdAt).toLocaleString()}</p>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      <select
                        className="h-8 text-xs border rounded px-2 bg-background"
                        value={inquiry.status}
                        disabled={updatingId === inquiry.id}
                        onChange={(e) => handleUpdateStatus(inquiry.id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="provisioned">Provisioned</option>
                        <option value="closed">Closed</option>
                      </select>
                      {updatingId === inquiry.id && (
                        <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                      )}
                      <Button variant="outline" size="sm" className="mt-1 h-7 text-xs" asChild>
                        <a href={`mailto:${inquiry.email}?subject=Re: Enterprise inquiry`}>Reply</a>
                      </Button>
                      {PROVISIONABLE_STATUSES.includes(inquiry.status) && (
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => openProvision(inquiry)}
                        >
                          <Building2 className="h-3 w-3" />
                          Provision
                        </Button>
                      )}
                    </div>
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

      {/* Provision Enterprise Dialog */}
      <Dialog
        open={provisionOpen}
        onOpenChange={(o) => { if (!o && !provisionSubmitting) { setProvisionOpen(false); setProvisionInviteCode(null); } }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Provision Enterprise Account
            </DialogTitle>
            <DialogDescription>
              Configure the enterprise subscription. The contact email becomes the team owner.
            </DialogDescription>
          </DialogHeader>

          {provisionInviteCode ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <h3 className="text-lg font-semibold">Enterprise provisioned!</h3>
              <p className="text-sm text-muted-foreground">Share this invite link with the team contact:</p>
              <div className="flex items-center gap-2 w-full">
                <Input readOnly value={`${window.location.origin}/teams/join/${provisionInviteCode}`} className="text-xs" />
                <Button size="sm" variant="outline" onClick={copyInviteLink} className="shrink-0">
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <Button className="mt-2" onClick={() => { setProvisionOpen(false); setProvisionInviteCode(null); }}>
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleProvision} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-name">Company Name *</Label>
                <Input id="p-name" value={provisionForm.name} onChange={(e) => setProvisionForm((f) => ({ ...f, name: e.target.value }))} required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="p-cname">Contact Name *</Label>
                  <Input id="p-cname" value={provisionForm.contactName} onChange={(e) => setProvisionForm((f) => ({ ...f, contactName: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-cemail">Contact Email *</Label>
                  <Input id="p-cemail" type="email" value={provisionForm.contactEmail} onChange={(e) => setProvisionForm((f) => ({ ...f, contactEmail: e.target.value }))} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="p-seats">Seat Count *</Label>
                  <Input id="p-seats" type="number" min={1} value={provisionForm.maxSeats} onChange={(e) => setProvisionForm((f) => ({ ...f, maxSeats: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-credits">Credits/Seat *</Label>
                  <Input id="p-credits" type="number" min={1} value={provisionForm.creditsPerSeat} onChange={(e) => setProvisionForm((f) => ({ ...f, creditsPerSeat: e.target.value }))} required />
                </div>
              </div>

              {provisionForm.maxSeats && provisionForm.creditsPerSeat && (
                <p className="text-xs text-muted-foreground -mt-1">
                  Total credits: {formatCredits(parseInt(provisionForm.maxSeats || '0') * parseInt(provisionForm.creditsPerSeat || '0'))}
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="p-billing">Billing Cycle</Label>
                <select
                  id="p-billing"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={provisionForm.billingCycle}
                  onChange={(e) => setProvisionForm((f) => ({ ...f, billingCycle: e.target.value }))}
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="p-start">Contract Start *</Label>
                  <Input id="p-start" type="date" value={provisionForm.contractStartDate} onChange={(e) => setProvisionForm((f) => ({ ...f, contractStartDate: e.target.value }))} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-end">Contract End</Label>
                  <Input id="p-end" type="date" value={provisionForm.contractEndDate} onChange={(e) => setProvisionForm((f) => ({ ...f, contractEndDate: e.target.value }))} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="p-notes">Notes</Label>
                <Textarea id="p-notes" className="resize-none min-h-[80px]" value={provisionForm.notes} onChange={(e) => setProvisionForm((f) => ({ ...f, notes: e.target.value }))} />
              </div>

              {provisionError && <p className="text-sm text-destructive">{provisionError}</p>}

              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setProvisionOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={provisionSubmitting}>
                  {provisionSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Provision Enterprise
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
