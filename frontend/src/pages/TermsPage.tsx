import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { BUSINESS } from '@/lib/business-info';

export function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="Terms of Service"
        description="Architecto Terms of Service — the rules governing your use of our AI-powered system design learning platform."
        path="/terms"
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: March 5, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By accessing or using Architecto ("the Service"), operated by
            Architecto ("we", "us", or "our"), you agree to be bound by these
            Terms of Service. If you do not agree, do not use the Service.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            2. Description of Service
          </h2>
          <p className="mt-2">
            Architecto is an AI-powered system design assistant that helps
            software engineers design production-ready architectures, learn
            system design concepts, analyze codebases, and practice system
            design interviews. The Service uses artificial intelligence to
            generate architecture diagrams, database designs, API contracts,
            scaling strategies, and tradeoff analyses.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            3. Account Registration
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              You must provide accurate and complete information when creating an
              account.
            </li>
            <li>
              You are responsible for maintaining the confidentiality of your
              account credentials.
            </li>
            <li>
              You must be at least 18 years old to use the Service.
            </li>
            <li>
              One person or entity may not maintain more than one free account.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            4. Subscription Plans & Billing
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              The Service offers Free, Pro, Pro+, and Team subscription plans,
              as well as one-time day passes (a fixed window of full Pro access).
            </li>
            <li>
              Paid subscriptions are billed monthly or annually through our
              payment provider, Lemon Squeezy.
            </li>
            <li>
              Prices are listed on our{' '}
              <Link to="/pricing" className="text-primary hover:underline">
                Pricing page
              </Link>{' '}
              and may change with 30 days' notice.
            </li>
            <li>
              Subscriptions renew automatically unless cancelled before the
              renewal date.
            </li>
            <li>
              AI credits included in your plan reset at the beginning of each
              billing cycle and do not roll over.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            5. Refund Policy
          </h2>
          <p className="mt-2">
            You may request a refund within 14 days of your initial subscription
            purchase if you have not consumed more than 10% of your monthly
            credit allocation. Refund requests should be sent to{' '}
            <a
              href={`mailto:${BUSINESS.email}`}
              className="text-primary hover:underline"
            >
              {BUSINESS.email}
            </a>
            . One-time day passes are non-refundable once purchased, as access
            begins immediately. Annual subscriptions may be refunded on a
            pro-rata basis within the first 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            6. AI-Generated Content
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              The Service uses AI (Anthropic Claude) to generate architectural
              designs, code suggestions, learning content, and interview
              feedback.
            </li>
            <li>
              AI-generated content is provided "as-is" and should be reviewed by
              qualified professionals before use in production systems.
            </li>
            <li>
              We do not guarantee the accuracy, completeness, or suitability of
              AI-generated outputs for any particular purpose.
            </li>
            <li>
              You retain ownership of the inputs you provide and the outputs
              generated for you through the Service.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            7. Acceptable Use
          </h2>
          <p className="mt-2">You agree not to:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Use the Service for any illegal purpose or in violation of
              applicable laws.
            </li>
            <li>
              Attempt to reverse-engineer, decompile, or extract the AI models
              or algorithms used by the Service.
            </li>
            <li>
              Share your account credentials or allow unauthorized access to your
              account.
            </li>
            <li>
              Use automated tools to scrape, crawl, or extract data from the
              Service beyond its intended API.
            </li>
            <li>
              Resell, redistribute, or sublicense access to the Service without
              written permission.
            </li>
            <li>
              Intentionally overload or disrupt the Service's infrastructure.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            8. Intellectual Property
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              The Service, including its design, code, branding, and
              documentation, is owned by Architecto and protected by applicable
              intellectual property laws.
            </li>
            <li>
              You retain all rights to the content you create using the Service
              (your designs, architecture documents, etc.).
            </li>
            <li>
              If you publish a design to the public gallery, you grant us a
              non-exclusive license to display it on the platform.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            9. Team Features
          </h2>
          <p className="mt-2">
            Team plan subscribers may invite members to collaborate on designs.
            The team owner is responsible for all activity conducted under their
            team account and for managing member access appropriately.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            10. Service Availability
          </h2>
          <p className="mt-2">
            We strive to maintain high availability but do not guarantee
            uninterrupted access. The Service may be temporarily unavailable due
            to maintenance, updates, or circumstances beyond our control. We
            will make reasonable efforts to notify users of planned downtime.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            11. Limitation of Liability
          </h2>
          <p className="mt-2">
            To the maximum extent permitted by law, Architecto shall not be
            liable for any indirect, incidental, special, consequential, or
            punitive damages, including loss of profits, data, or business
            opportunities, arising from your use of the Service. Our total
            liability shall not exceed the amount you paid for the Service in
            the 12 months preceding the claim.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            12. Termination
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              You may cancel your account at any time from your profile
              settings.
            </li>
            <li>
              We may suspend or terminate your account if you violate these
              Terms.
            </li>
            <li>
              Upon termination, your data will be retained for 30 days before
              permanent deletion, unless required by law.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            13. Changes to Terms
          </h2>
          <p className="mt-2">
            We may update these Terms from time to time. We will notify you of
            material changes via email or an in-app notification. Continued use
            of the Service after changes take effect constitutes acceptance of
            the updated Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            14. Contact
          </h2>
          <p className="mt-2">
            If you have questions about these Terms, contact us at{' '}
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
