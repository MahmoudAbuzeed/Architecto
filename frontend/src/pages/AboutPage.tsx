import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { Mail, Phone, MapPin } from 'lucide-react';
import { BUSINESS, BUSINESS_EMAIL_HREF } from '@/lib/business-info';

export function AboutPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <SEO
        title="About Us"
        description="About Architecto — an AI-powered platform to learn system design and build production-ready architectures."
        path="/about"
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About Us</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Who we are and what we build.
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">What is Architecto?</h2>
          <p className="mt-2">
            {BUSINESS.name} is an AI-powered system design platform. Engineers use it to learn
            system design with an interactive AI tutor, practice real interview questions, and
            generate production-ready architectures — complete with diagrams, database designs,
            API contracts, scaling notes, and tradeoff analyses.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">Our Mission</h2>
          <p className="mt-2">
            We believe the best way to master system design is to learn it and then build it. Our
            mission is to give every engineer an affordable, hands-on way to level up — from their
            first data model to designing systems at scale — with an AI mentor available whenever
            they need one.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">What You Can Do</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Learn system design across guided tracks with an AI tutor, quizzes, and coding challenges.</li>
            <li>Generate complete architecture designs from a plain-English description.</li>
            <li>Practice system design and mock interviews with instant, structured feedback.</li>
            <li>Follow guided Career Paths tailored to the role you're targeting.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">Company Details</h2>
          <p className="mt-2">
            {BUSINESS.name} is operated from Egypt. You can reach us through any of the channels
            below.
          </p>
          <div className="mt-4 space-y-2 text-foreground">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <a href={BUSINESS_EMAIL_HREF} className="text-primary hover:underline break-all">
                {BUSINESS.email}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <a href={BUSINESS.phoneHref} className="text-primary hover:underline">
                {BUSINESS.phone}
              </a>
            </p>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <address className="not-italic">
                {BUSINESS.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">Get in Touch</h2>
          <p className="mt-2">
            Questions, feedback, or partnership ideas? Visit our{' '}
            <Link to="/contact" className="text-primary hover:underline">
              Contact page
            </Link>{' '}
            — we'd love to hear from you.
          </p>
        </section>
      </div>
    </div>
  );
}
