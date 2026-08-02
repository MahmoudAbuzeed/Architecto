import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { adminService } from '@/services/admin.service';
import { Loader2, Mail, CreditCard, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface InviteResult {
  invited: number;
  skipped: number;
  errors: number;
}

interface CreditsResult {
  updated: number;
}

export function AdminBulkOpsPage() {
  // Bulk Invite state
  const [inviteEmails, setInviteEmails] = useState('');
  const [inviteTeamId, setInviteTeamId] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteResult, setInviteResult] = useState<InviteResult | null>(null);
  const [inviteError, setInviteError] = useState('');

  // Bulk Credits state
  const [creditUserIds, setCreditUserIds] = useState('');
  const [creditAmount, setCreditAmount] = useState<number>(0);
  const [creditReason, setCreditReason] = useState('');
  const [creditsLoading, setCreditsLoading] = useState(false);
  const [creditsResult, setCreditsResult] = useState<CreditsResult | null>(null);
  const [creditsError, setCreditsError] = useState('');

  const handleBulkInvite = async () => {
    const emails = inviteEmails
      .split('\n')
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    if (emails.length === 0) {
      setInviteError('Please enter at least one email address');
      return;
    }

    setInviteLoading(true);
    setInviteError('');
    setInviteResult(null);

    try {
      const result = await adminService.bulkInvite({
        emails,
        teamId: inviteTeamId.trim() || undefined,
      });
      setInviteResult(result);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setInviteError(axiosErr.response?.data?.message || 'Failed to send invites');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleBulkCredits = async () => {
    const userIds = creditUserIds
      .split('\n')
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    if (userIds.length === 0) {
      setCreditsError('Please enter at least one user ID');
      return;
    }

    if (creditAmount === 0) {
      setCreditsError('Credit amount cannot be zero');
      return;
    }

    if (!creditReason.trim()) {
      setCreditsError('Please provide a reason for the adjustment');
      return;
    }

    setCreditsLoading(true);
    setCreditsError('');
    setCreditsResult(null);

    try {
      const result = await adminService.bulkCredits({
        userIds,
        amount: creditAmount,
        reason: creditReason.trim(),
      });
      setCreditsResult(result);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setCreditsError(axiosErr.response?.data?.message || 'Failed to adjust credits');
    } finally {
      setCreditsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bulk Operations</h1>
        <p className="text-muted-foreground">Invite users and adjust internal balance in bulk</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Bulk Invite Users */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-semibold">Bulk Invite Users</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Paste email addresses below, one per line.
            </p>

            <div className="space-y-3">
              <textarea
                value={inviteEmails}
                onChange={(e) => setInviteEmails(e.target.value)}
                placeholder={"user1@example.com\nuser2@example.com\nuser3@example.com"}
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 resize-none font-mono"
              />

              <Input
                placeholder="Team ID (optional)"
                value={inviteTeamId}
                onChange={(e) => setInviteTeamId(e.target.value)}
              />

              <Button onClick={handleBulkInvite} disabled={inviteLoading} className="w-full">
                {inviteLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Sending Invites...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-2" />
                    Invite Users
                  </>
                )}
              </Button>

              {inviteError && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-md p-3">
                  <XCircle className="h-4 w-4 shrink-0" />
                  {inviteError}
                </div>
              )}

              {inviteResult && (
                <div className="space-y-2 bg-muted/50 rounded-md p-3">
                  <p className="text-sm font-medium">Results:</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {inviteResult.invited} invited
                    </Badge>
                    <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/20">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {inviteResult.skipped} skipped
                    </Badge>
                    {inviteResult.errors > 0 && (
                      <Badge variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20">
                        <XCircle className="h-3 w-3 mr-1" />
                        {inviteResult.errors} errors
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Bulk adjust internal balance */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold">Bulk adjust internal balance</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Internal AI fuel only — not shown to users. Paste user IDs below, one per line. Use
              negative amounts to deduct.
            </p>

            <div className="space-y-3">
              <textarea
                value={creditUserIds}
                onChange={(e) => setCreditUserIds(e.target.value)}
                placeholder={"user-id-1\nuser-id-2\nuser-id-3"}
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 resize-none font-mono"
              />

              <Input
                type="number"
                placeholder="Amount (e.g. 100 or -50)"
                value={creditAmount || ''}
                onChange={(e) => setCreditAmount(Number(e.target.value))}
              />

              <Input
                placeholder="Reason for adjustment"
                value={creditReason}
                onChange={(e) => setCreditReason(e.target.value)}
              />

              <Button onClick={handleBulkCredits} disabled={creditsLoading} className="w-full">
                {creditsLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Adjusting...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Adjust balance
                  </>
                )}
              </Button>

              {creditsError && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-md p-3">
                  <XCircle className="h-4 w-4 shrink-0" />
                  {creditsError}
                </div>
              )}

              {creditsResult && (
                <div className="space-y-2 bg-muted/50 rounded-md p-3">
                  <p className="text-sm font-medium">Results:</p>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {creditsResult.updated} users updated
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
