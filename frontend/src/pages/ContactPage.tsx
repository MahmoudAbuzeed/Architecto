import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { SEO } from '@/components/SEO';
import { contactService } from '@/services/contact.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Building2, CheckCircle2, Loader2, Mail, Phone, MapPin } from 'lucide-react';
import { BUSINESS, BUSINESS_EMAIL_HREF } from '@/lib/business-info';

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
        `Something went wrong. Please try again or email us directly at ${BUSINESS.email}.`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="Contact Us"
        description="Get in touch with the Architecto team by email or phone. Support, enterprise inquiries, and partnerships."
        path="/contact"
      />

      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact Us</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Have a question, need support, or want to talk to sales? Reach us directly, or send a
          message using the form below and we'll get back to you within 1 business day.
        </p>
      </div>

      {/* Direct contact details */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col items-center rounded-lg border bg-card p-4 text-center">
          <Mail className="mb-2 h-5 w-5 text-primary" />
          <span className="text-sm font-medium">Email</span>
          <a
            href={BUSINESS_EMAIL_HREF}
            className="mt-1 text-sm text-muted-foreground hover:text-primary hover:underline break-all"
          >
            {BUSINESS.email}
          </a>
        </div>
        <div className="flex flex-col items-center rounded-lg border bg-card p-4 text-center">
          <Phone className="mb-2 h-5 w-5 text-primary" />
          <span className="text-sm font-medium">Phone</span>
          <a
            href={BUSINESS.phoneHref}
            className="mt-1 text-sm text-muted-foreground hover:text-primary hover:underline"
          >
            {BUSINESS.phone}
          </a>
        </div>
        <div className="flex flex-col items-center rounded-lg border bg-card p-4 text-center">
          <MapPin className="mb-2 h-5 w-5 text-primary" />
          <span className="text-sm font-medium">Address</span>
          <address className="mt-1 text-sm not-italic text-muted-foreground">
            {BUSINESS.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
      </div>

      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Send us a message</CardTitle>
          <CardDescription>
            Support, enterprise needs (SSO, dedicated support, more than 5 seats), partnerships —
            tell us what you need and we'll get back to you within 1 business day.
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
