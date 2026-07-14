import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyPrepService, type CompanyPrepProfile } from '@/services/company-prep.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Plus, ArrowRight, Loader2, Trash2 } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { getUserTier } from '@/hooks/useSubscription';
import { getApiErrorMessage } from '@/lib/api-error';

const INDUSTRIES = [
  { value: 'FINTECH', label: 'Fintech' },
  { value: 'PROPTECH', label: 'PropTech' },
  { value: 'ECOMMERCE', label: 'E-Commerce' },
  { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'SAAS', label: 'SaaS' },
  { value: 'LOGISTICS', label: 'Logistics' },
  { value: 'EDTECH', label: 'EdTech' },
  { value: 'MEDIA', label: 'Media' },
  { value: 'GAMING', label: 'Gaming' },
  { value: 'SOCIAL', label: 'Social' },
  { value: 'MARKETPLACE', label: 'Marketplace' },
  { value: 'OTHER', label: 'Other' },
];

export function CompanyPrepPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const isFreeUser = getUserTier(user) === 'free';
  const [profiles, setProfiles] = useState<CompanyPrepProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Free tier gets one company prep; once they have one, prompt the upgrade.
  const prepLocked = isFreeUser && profiles.length >= 1;

  const handleNewPrep = () => {
    if (prepLocked) {
      setShowUpgradeToPro(true, 'company-prep');
      return;
    }
    setShowForm((v) => !v);
  };

  // Form state
  const [companyName, setCompanyName] = useState('');
  const [companyUrl, setCompanyUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [industry, setIndustry] = useState('');

  useEffect(() => {
    loadProfiles();
  }, []);

  async function loadProfiles() {
    try {
      const data = await companyPrepService.list();
      setProfiles(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const profile = await companyPrepService.create({
        companyName: companyName.trim(),
        ...(companyUrl && { companyUrl }),
        ...(jobDescription && { jobDescription }),
        ...(industry && { industry }),
      }, { suppressErrorToast: true });
      navigate(`/company-prep/${profile.id}`);
    } catch (err: unknown) {
      const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
      if (code === 'UPGRADE_REQUIRED') {
        setShowForm(false);
        setShowUpgradeToPro(true, 'company-prep');
      } else {
        setError(getApiErrorMessage(err).message);
      }
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    await companyPrepService.archive(id);
    setProfiles((prev) => prev.filter((p) => p.id !== id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <SEO title="Company-Specific Prep" description="AI-tailored interview prep plans for specific companies." path="/company-prep" />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Company-Specific Prep</h1>
          <p className="text-muted-foreground mt-1">
            Prepare for interviews at specific companies with AI-tailored plans
          </p>
        </div>
        <Button onClick={handleNewPrep} variant={showForm ? 'outline' : 'default'}>
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? 'Cancel' : 'New Prep'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Target Company</CardTitle>
            <CardDescription>
              Enter the company details. AI will generate a personalized prep plan based on the company, industry, and role.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name *</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Stripe"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry</Label>
                  <select
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select industry...</option>
                    {INDUSTRIES.map((i) => (
                      <option key={i.value} value={i.value}>{i.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyUrl">Company Website (optional)</Label>
                <Input
                  id="companyUrl"
                  value={companyUrl}
                  onChange={(e) => setCompanyUrl(e.target.value)}
                  placeholder="https://stripe.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jd">Job Description (optional)</Label>
                <textarea
                  id="jd"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button type="submit" disabled={creating || !companyName.trim()}>
                {creating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating...</> : 'Create & Generate Plan'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {profiles.length === 0 && !showForm ? (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold mb-2">No company preps yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first company-specific interview prep plan
            </p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Start Prep
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {profiles.map((profile) => (
            <Card
              key={profile.id}
              className="group hover:shadow-md hover:border-primary/30 transition-all cursor-pointer"
              onClick={() => navigate(`/company-prep/${profile.id}`)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">{profile.companyName}</h3>
                    {profile.industry && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {profile.industry}
                      </span>
                    )}
                    {profile.focusAreas.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {profile.focusAreas.slice(0, 3).map((area) => (
                          <span key={area} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                            {area}
                          </span>
                        ))}
                        {profile.focusAreas.length > 3 && (
                          <span className="text-xs text-muted-foreground">+{profile.focusAreas.length - 3}</span>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {profile.prepPlan ? 'Plan generated' : 'Plan pending'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); handleDelete(profile.id); }}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
