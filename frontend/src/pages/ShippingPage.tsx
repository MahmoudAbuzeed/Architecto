import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { BUSINESS } from '@/lib/business-info';

export function ShippingPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="Delivery & Shipping Policy"
        description="Architecto Delivery & Shipping Policy — how access to our digital subscription products is delivered electronically."
        path="/shipping"
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Delivery &amp; Shipping Policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: July 19, 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. Digital Products Only</h2>
          <p className="mt-2">
            {BUSINESS.name} ("the Service") sells digital software subscriptions and one-time day
            passes only. There are <strong>no physical goods</strong> to ship. Nothing is
            couriered, mailed, or physically delivered, and no shipping address is required to
            complete a purchase.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. How Access Is Delivered</h2>
          <p className="mt-2">
            Access is delivered <strong>electronically and immediately</strong>. As soon as your
            payment is confirmed, your account is upgraded automatically and the purchased plan or
            day pass becomes active — there is no waiting period. You can start using the paid
            features right away by signing in at{' '}
            <a href="https://www.archeticto.com" className="text-primary hover:underline">
              archeticto.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. Delivery Confirmation</h2>
          <p className="mt-2">
            You will receive an email confirmation from our payment provider once your purchase is
            complete. Your current plan and its renewal date are always visible on your account's
            billing and pricing page.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. Delivery Timeframe</h2>
          <p className="mt-2">
            Because delivery is fully digital and automatic, activation is effectively instant
            (typically within a few seconds of a successful payment). If your access is not
            reflected within a few minutes, please contact us and we will resolve it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">5. Shipping Fees</h2>
          <p className="mt-2">
            There are <strong>no shipping or delivery fees</strong>. The price shown at checkout is
            the full price for the digital subscription or day pass.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">6. Availability</h2>
          <p className="mt-2">
            The Service is available online worldwide wherever access to our website is permitted
            by law. All you need is an account and an internet connection.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">7. Problems With Access</h2>
          <p className="mt-2">
            If you paid successfully but cannot access your plan, email us at{' '}
            <a href={`mailto:${BUSINESS.email}`} className="text-primary hover:underline">
              {BUSINESS.email}
            </a>{' '}
            or call {BUSINESS.phone}. For billing and refunds, see our{' '}
            <Link to="/refund" className="text-primary hover:underline">
              Refund &amp; Cancellation Policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">8. Contact</h2>
          <p className="mt-2">
            Questions about this policy? Contact us at{' '}
            <a href={`mailto:${BUSINESS.email}`} className="text-primary hover:underline">
              {BUSINESS.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
