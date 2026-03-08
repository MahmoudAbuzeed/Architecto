import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { SEO } from '@/components/SEO';
import { contactService } from '@/services/contact.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Building2, CheckCircle2, Loader2 } from 'lucide-react';

export function ContactPage() {
  const { user } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    company: '',
    teamSize: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await contactService.submitInquiry({
        name: form.name,
        email: form.email,
        company: form.company || undefined,
        teamSize: form.teamSize || undefined,
        message: form.message,
      });
      setSuccess(true);
    } catch {
      setError(
        'Something went wrong. Please try again or email us directly at contact@archeticto.com.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12 sm:py-20">
      <SEO
        title="Contact Us"
        description="Get in touch with the Architecto team. Enterprise inquiries, partnerships, and support."
        path="/contact"
      />
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Contact Us</CardTitle>
          <CardDescription>
            Need SSO, dedicated support, on-premise analysis, custom prompts, or more than 5 seats?
            Tell us about your team and we'll get back to you within 1 business day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <CheckCircle2 className="h-14 w-14 text-green-500" />
              <h3 className="text-xl font-semibold">Message received!</h3>
              <p className="text-muted-foreground">
                Thanks for reaching out. We'll follow up at <strong>{form.email}</strong> within 1
                business day.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Name *</Label>
                  <Input
                    id="contact-name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Work Email *</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-company">Company</Label>
                  <Input
                    id="contact-company"
                    placeholder="Acme Inc."
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-team-size">Team Size</Label>
                  <select
                    id="contact-team-size"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={form.teamSize}
                    onChange={(e) => setForm((f) => ({ ...f, teamSize: e.target.value }))}
                  >
                    <option value="">Select…</option>
                    <option value="5-10">5–10 people</option>
                    <option value="10-25">10–25 people</option>
                    <option value="25-50">25–50 people</option>
                    <option value="50+">50+ people</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message">Message *</Label>
                <Textarea
                  id="contact-message"
                  placeholder="Tell us what you need — SSO, on-premise, custom integrations, seat count, timeline…"
                  className="min-h-[120px] resize-none"
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  'Send Message'
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
