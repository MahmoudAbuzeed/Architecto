import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { teamService } from '@/services/team.service';
import { useAuthStore } from '@/store/auth.store';
import { Loader2, Users, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorDialog } from '@/components/ui/error-dialog';

export function TeamJoinPage() {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();

  const invalidLinkError = useMemo(() => {
    if (!inviteCode) {
      return { title: 'Invalid Link' as const, message: 'This invite link is invalid or incomplete.' };
    }
    return null;
  }, [inviteCode]);

  const [joining, setJoining] = useState(!invalidLinkError);
  const [error, setError] = useState<{ title?: string; message: string } | null>(invalidLinkError);

  useEffect(() => {
    if (!inviteCode) {
      return;
    }

    // Auto-join the team
    const joinTeam = async () => {
      try {
        const { teamId } = await teamService.joinByInvite(inviteCode);
        // Refresh user profile to pick up updated credits (enterprise seat allocation)
        await useAuthStore.getState().loadUser();
        // Show success briefly before redirecting
        setJoining(false);
        setTimeout(() => {
          navigate(`/teams/${teamId}`);
        }, 1500);
      } catch (err: unknown) {
        setJoining(false);
        const axiosErr = err as { response?: { data?: { message?: string }; status?: number }; message?: string };
        const message = axiosErr.response?.data?.message || axiosErr.message || 'Unknown error';
        const status = axiosErr.response?.status;
        let title = 'Join Failed';
        let displayMessage = message;

        if (message.includes('already a member')) {
          displayMessage = 'You are already a member of this team.';
        } else if (status === 404) {
          displayMessage = 'Invalid or expired invite link. Please request a new one from your team.';
        } else if (status === 403) {
          title = 'Team Full';
          displayMessage = message;
        }

        setError({ title, message: displayMessage });
      }
    };

    joinTeam();
  }, [inviteCode, navigate]);

  const handleErrorClose = () => {
    setError(null);
    navigate('/teams');
  };

  if (joining) {
    return (
      <div className="container mx-auto max-w-md px-4 py-20">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Users className="h-16 w-16 text-primary" />
                <Loader2 className="h-8 w-8 text-primary animate-spin absolute -bottom-1 -right-1" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">Joining Team...</h2>
            <p className="text-sm text-muted-foreground">
              Please wait while we add you to the team.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <ErrorDialog
          open={true}
          onOpenChange={handleErrorClose}
          title={error.title}
          message={error.message}
        />
        <div className="container mx-auto max-w-md px-4 py-20">
          <Card>
            <CardContent className="py-12 text-center">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                  <Users className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <h2 className="text-xl font-semibold mb-2">{error.title}</h2>
              <p className="text-sm text-muted-foreground">{error.message}</p>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  // Success state
  return (
    <div className="container mx-auto max-w-md px-4 py-20">
      <Card>
        <CardContent className="py-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">Successfully Joined!</h2>
          <p className="text-sm text-muted-foreground">
            Redirecting you to the team workspace...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
