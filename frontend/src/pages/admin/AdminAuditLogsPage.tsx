import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { adminService } from '@/services/admin.service';
import { Loader2, ChevronLeft, ChevronRight, Search, FileText } from 'lucide-react';

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  metadata: Record<string, unknown> | null;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  user?: { name: string; email: string };
}

interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ACTION_OPTIONS = [
  { value: '', label: 'All Actions' },
  { value: 'user.login', label: 'User Login' },
  { value: 'user.register', label: 'User Register' },
  { value: 'user.login_failed', label: 'Login Failed' },
  { value: 'user.account_locked', label: 'Account Locked' },
  { value: 'user.password_reset', label: 'Password Reset' },
  { value: 'user.2fa_enabled', label: '2FA Enabled' },
  { value: 'admin.update_subscription', label: 'Update Subscription' },
  { value: 'admin.grant_pro_days', label: 'Grant Pro days' },
  { value: 'admin.adjust_credits', label: 'Adjust internal balance' },
  { value: 'admin.toggle_admin', label: 'Toggle Admin' },
  { value: 'admin.bulk_invite', label: 'Bulk Invite' },
  { value: 'admin.provision_enterprise', label: 'Provision Enterprise' },
];

function getActionBadgeVariant(action: string): { className: string } {
  if (action.includes('failed') || action.includes('locked')) {
    return { className: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20' };
  }
  if (action.includes('login') || action.includes('register')) {
    return { className: 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20' };
  }
  if (action.startsWith('admin.')) {
    return { className: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20' };
  }
  return { className: 'bg-muted text-muted-foreground border-border' };
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch
    setLoading(true);
    adminService
      .getAuditLogs({
        userId: search || undefined,
        action: action || undefined,
        page,
        limit: 30,
      })
      .then((data: AuditLogsResponse) => {
        setLogs(data.logs);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  }, [page, search, action]);

  const handleSearch = () => {
    setPage(1);
    setSearch(searchInput);
  };

  const handleActionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPage(1);
    setAction(e.target.value);
  };

  if (loading && logs.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground">Security and admin action audit trail</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user ID or email..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-9"
                />
              </div>
              <Button variant="outline" onClick={handleSearch}>
                Search
              </Button>
            </div>
            <select
              value={action}
              onChange={handleActionChange}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
              <FileText className="h-8 w-8 mb-2" />
              <p>No audit logs found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Timestamp</th>
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Action</th>
                    <th className="text-left p-3 font-medium">Resource</th>
                    <th className="text-left p-3 font-medium">IP Address</th>
                    <th className="text-left p-3 font-medium">Metadata</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => {
                    const badgeStyle = getActionBadgeVariant(log.action);
                    return (
                      <tr key={log.id} className="border-b hover:bg-muted/30">
                        <td className="p-3 whitespace-nowrap text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="p-3">
                          {log.user ? (
                            <div>
                              <p className="font-medium truncate max-w-[150px]">{log.user.name}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[150px]">{log.user.email}</p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs font-mono">{log.userId?.slice(0, 8)}...</span>
                          )}
                        </td>
                        <td className="p-3">
                          <Badge variant="outline" className={badgeStyle.className}>
                            {log.action}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span className="text-muted-foreground">{log.resource || '-'}</span>
                          {log.resourceId && (
                            <p className="text-xs text-muted-foreground font-mono">{log.resourceId.slice(0, 8)}...</p>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="text-muted-foreground font-mono text-xs">{log.ipAddress || '-'}</span>
                        </td>
                        <td className="p-3">
                          {log.metadata ? (
                            <span className="text-xs text-muted-foreground truncate block max-w-[200px]">
                              {JSON.stringify(log.metadata).slice(0, 60)}
                              {JSON.stringify(log.metadata).length > 60 ? '...' : ''}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total} total log{total !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
