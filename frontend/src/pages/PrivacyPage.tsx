import { SEO } from '@/components/SEO';
import { BUSINESS } from '@/lib/business-info';

export function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="Privacy Policy"
        description="Architecto Privacy Policy — how we collect, use, and protect your data on our AI-powered system design learning platform."
        path="/privacy"
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: March 5, 2026
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">
            1. Introduction
          </h2>
          <p className="mt-2">
            Architecto ("we", "us", or "our") respects your privacy. This
            Privacy Policy explains how we collect, use, store, and protect your
            personal information when you use our AI-powered system design
            assistant at archeticto.com ("the Service").
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            2. Information We Collect
          </h2>

          <h3 className="mt-3 font-medium text-foreground">
            2.1 Account Information
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Name and email address (provided during registration)</li>
            <li>
              Google account information (if you sign in with Google OAuth)
            </li>
            <li>Profile avatar</li>
          </ul>

          <h3 className="mt-3 font-medium text-foreground">
            2.2 Usage Data
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Design sessions and architecture outputs you create</li>
            <li>Learning progress, quiz results, and challenge submissions</li>
            <li>Interview practice sessions and scores</li>
            <li>AI credit usage and interaction history</li>
          </ul>

          <h3 className="mt-3 font-medium text-foreground">
            2.3 Technical Data
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>IP address and approximate location</li>
            <li>Browser type, device type, and operating system</li>
            <li>Pages visited and features used</li>
          </ul>

          <h3 className="mt-3 font-medium text-foreground">
            2.4 Payment Data
          </h3>
          <p className="mt-2">
            Payment processing is handled entirely by Lemon Squeezy. We do not
            store your credit card number, bank account details, or other
            payment credentials. We only receive subscription status, plan type,
            and transaction identifiers from Lemon Squeezy.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            3. How We Use Your Information
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>To provide and operate the Service</li>
            <li>
              To personalize your learning experience and track your progress
            </li>
            <li>To process subscriptions and manage your account</li>
            <li>
              To send transactional emails (account verification, password
              resets, subscription confirmations)
            </li>
            <li>To improve the Service based on usage patterns</li>
            <li>To prevent abuse and enforce our Terms of Service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            4. AI Data Processing
          </h2>
          <p className="mt-2">
            When you use the Service, your inputs (system descriptions,
            questions, code) are sent to Anthropic's Claude AI for processing.
            Anthropic processes this data according to their own privacy policy.
            We do not use your inputs to train AI models. Your design sessions
            and outputs are stored in our database and associated with your
            account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            5. Third-Party Services
          </h2>
          <p className="mt-2">
            We use the following third-party services to operate Architecto:
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-foreground">
                  <th className="pb-2 pr-4 font-medium">Service</th>
                  <th className="pb-2 pr-4 font-medium">Purpose</th>
                  <th className="pb-2 font-medium">Data Shared</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4">Anthropic (Claude AI)</td>
                  <td className="py-2 pr-4">AI-powered features</td>
                  <td className="py-2">User inputs and prompts</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Lemon Squeezy</td>
                  <td className="py-2 pr-4">Payment processing</td>
                  <td className="py-2">Email, subscription details</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Google OAuth</td>
                  <td className="py-2 pr-4">Authentication</td>
                  <td className="py-2">Google profile info</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">AWS S3</td>
                  <td className="py-2 pr-4">File storage</td>
                  <td className="py-2">Uploaded files, exports</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Resend</td>
                  <td className="py-2 pr-4">Transactional emails</td>
                  <td className="py-2">Email address, message content</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            6. Data Retention
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Account data is retained for as long as your account is active.
            </li>
            <li>
              After account deletion, your data is permanently removed within 30
              days.
            </li>
            <li>
              Design sessions and learning data are retained while your account
              is active and deleted with your account.
            </li>
            <li>
              Anonymized, aggregated usage statistics may be retained
              indefinitely for analytics.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            7. Cookies
          </h2>
          <p className="mt-2">
            We use essential cookies and local storage to maintain your
            authentication session (JWT tokens). We do not use third-party
            tracking cookies or advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            8. Data Security
          </h2>
          <p className="mt-2">
            We implement industry-standard security measures to protect your
            data, including:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>HTTPS encryption for all data in transit</li>
            <li>Hashed passwords (never stored in plain text)</li>
            <li>JWT-based authentication with token rotation</li>
            <li>Rate limiting to prevent abuse</li>
            <li>Role-based access control</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            9. Your Rights
          </h2>
          <p className="mt-2">
            Depending on your jurisdiction, you may have the following rights:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong className="text-foreground">Access:</strong> Request a
              copy of the personal data we hold about you.
            </li>
            <li>
              <strong className="text-foreground">Correction:</strong> Request
              correction of inaccurate personal data.
            </li>
            <li>
              <strong className="text-foreground">Deletion:</strong> Request
              deletion of your account and associated data.
            </li>
            <li>
              <strong className="text-foreground">Portability:</strong> Request
              your data in a portable format (JSON export).
            </li>
            <li>
              <strong className="text-foreground">Objection:</strong> Object to
              processing of your data for specific purposes.
            </li>
          </ul>
          <p className="mt-2">
            To exercise any of these rights, contact us at{' '}
            <a
              href={`mailto:${BUSINESS.email}`}
              className="text-primary hover:underline"
            >
              {BUSINESS.email}
            </a>
            . We will respond within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            10. Children's Privacy
          </h2>
          <p className="mt-2">
            The Service is not intended for users under 18 years of age. We do
            not knowingly collect personal information from children. If we
            become aware that a child has provided us with personal data, we
            will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            11. International Data Transfers
          </h2>
          <p className="mt-2">
            Your data may be processed in countries other than your own. By
            using the Service, you consent to the transfer of your data to these
            countries. We ensure appropriate safeguards are in place for such
            transfers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            12. Changes to This Policy
          </h2>
          <p className="mt-2">
            We may update this Privacy Policy from time to time. We will notify
            you of material changes via email or an in-app notification. The
            "Last updated" date at the top of this page indicates when the
            policy was last revised.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">
            13. Contact
          </h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy or how we handle
            your data, contact us at{' '}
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
