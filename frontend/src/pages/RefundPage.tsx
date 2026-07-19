import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { BUSINESS } from '@/lib/business-info';

export function RefundPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="Refund & Cancellation Policy"
        description="Architecto Refund & Cancellation Policy — how refunds and cancellations work for subscriptions and one-time day passes."
        path="/refund"
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: June 22, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">
            1. Overview
          </h2>
          <p className="mt-2">
            Architecto ("the Service") is a digital subscription product. This
            policy explains when you are eligible for a refund on paid
            subscriptions and one-time day passes. It forms part of our{' '}
            <Link to="/terms" className="text-primary hover:underline">
              Terms of Service
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            2. Subscription Refunds
          </h2>
          <p className="mt-2">
            You may request a full refund within 14 days of your initial
            subscription purchase, provided you have not consumed more than 10%
            of your monthly AI credit allocation. This applies to the first
            payment on a new subscription.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            3. Annual Subscriptions
          </h2>
          <p className="mt-2">
            Annual subscriptions may be refunded on a pro-rata basis within the
            first 30 days, based on the portion of the billing period and AI
            credits that remain unused.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            4. One-Time Day Passes
          </h2>
          <p className="mt-2">
            Day passes grant a fixed window of full Pro access that begins
            immediately on purchase. Because access starts right away, day passes
            are non-refundable once purchased, except where required by law.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            5. Renewals & Cancellations
          </h2>
          <p className="mt-2">
            Subscriptions renew automatically unless cancelled before the
            renewal date. You can cancel at any time from your profile settings
            to stop future charges; cancelling prevents the next renewal but
            does not retroactively refund a completed billing period except as
            described above.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            6. How to Request a Refund
          </h2>
          <p className="mt-2">
            To request a refund, email{' '}
            <a
              href={`mailto:${BUSINESS.email}`}
              className="text-primary hover:underline"
            >
              {BUSINESS.email}
            </a>{' '}
            from the address associated with your account, including your order
            or subscription details. We aim to respond to refund requests within
            5 business days. Approved refunds are issued to the original payment
            method via our payment provider.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            7. Contact
          </h2>
          <p className="mt-2">
            Questions about this policy? Contact us at{' '}
            <a
              href={`mailto:${BUSINESS.email}`}
              className="text-primary hover:underline"
            >
              {BUSINESS.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
