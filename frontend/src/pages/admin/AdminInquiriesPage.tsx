import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/admin.service';
import { Loader2, ChevronLeft, ChevronRight, Mail, Building2 } from 'lucide-react';

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  teamSize?: string | null;
  message: string;
  source: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export function AdminInquiriesPage() {
  const [data, setData] = useState<{ items: ContactInquiry[]; total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    adminService
      .getContactInquiries({
        page,
        limit: 15,
        status: statusFilter || undefined,
      })
      .then(setData)
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      setUpdatingId(id);
      await adminService.updateContactInquiryStatus(id, status);
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((i) => (i.id === id ? { ...i, status } : i)),
            }
          : null
      );
    } finally {
      setUpdatingId(null);
    }
  };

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
          Contact Inquiries
        </h1>
        <p className="text-muted-foreground">{total} total inquiries</p>
      </div>

      <div className="flex gap-2">
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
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
                <div
                  key={inquiry.id}
                  className="p-4 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{inquiry.name}</p>
                        <a
                          href={`mailto:${inquiry.email}`}
                          className="text-sm text-primary hover:underline truncate"
                        >
                          {inquiry.email}
                        </a>
                        <Badge
                          variant={
                            inquiry.status === 'new'
                              ? 'default'
                              : inquiry.status === 'closed'
                                ? 'secondary'
                                : 'outline'
                          }
                          className="text-xs shrink-0"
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
                          {inquiry.teamSize && (
                            <span>Team: {inquiry.teamSize}</span>
                          )}
                        </div>
                      )}
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                        {inquiry.message}
                      </p>
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline mt-1"
                        onClick={() =>
                          setExpandedId(expandedId === inquiry.id ? null : inquiry.id)
                        }
                      >
                        {expandedId === inquiry.id ? 'Show less' : 'Show full message'}
                      </button>
                      {expandedId === inquiry.id && (
                        <div className="mt-2 p-3 rounded-lg bg-muted/50 text-sm whitespace-pre-wrap">
                          {inquiry.message}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(inquiry.createdAt).toLocaleString()}
                      </p>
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
                        <option value="closed">Closed</option>
                      </select>
                      {updatingId === inquiry.id && (
                        <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-1 h-7 text-xs"
                        asChild
                      >
                        <a href={`mailto:${inquiry.email}?subject=Re: Enterprise inquiry`}>
                          Reply
                        </a>
                      </Button>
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
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({total} total)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
