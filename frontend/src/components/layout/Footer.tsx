import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { BUSINESS, BUSINESS_EMAIL_HREF } from '@/lib/business-info';

/**
 * Site-wide marketing/legal footer. Rendered on public pages via Layout (hidden
 * on authenticated app routes). Surfaces the business contact details and links
 * to every legal/policy page so they are reachable from anywhere on the site.
 */
export function Footer() {
  const paymentsEnabled = useFeatureFlagStore((s) => s.isEnabled('subscription'));
  const year = new Date().getFullYear();

  return (
    <footer className="border-t py-10">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand + contact details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <OjitectoLogo size={24} />
              <span className="font-semibold">{BUSINESS.name}</span>
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <a
                href={BUSINESS_EMAIL_HREF}
                className="flex items-center gap-2 hover:text-primary break-all"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                {BUSINESS.email}
              </a>
              <a
                href={BUSINESS.phoneHref}
                className="flex items-center gap-2 hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                {BUSINESS.phone}
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {BUSINESS.addressShort}
              </p>
            </div>
          </div>

          {/* Product */}
          <div className="space-y-2 text-sm">
            <h3 className="font-medium text-foreground">Product</h3>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link to="/features" className="hover:text-primary">Features</Link>
              </li>
              {paymentsEnabled && (
                <li>
                  <Link to="/pricing" className="hover:text-primary">Pricing</Link>
                </li>
              )}
              <li>
                <Link to="/blog" className="hover:text-primary">Blog</Link>
              </li>
            </ul>
          </div>

          {/* Popular topics — crawl entry into the public topic catalogue */}
          <div className="space-y-2 text-sm">
            <h3 className="font-medium text-foreground">Popular Topics</h3>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link to="/topics/load-balancing" className="hover:text-primary">Load Balancing</Link>
              </li>
              <li>
                <Link to="/topics/caching-fundamentals" className="hover:text-primary">Caching</Link>
              </li>
              <li>
                <Link to="/topics/database-sharding-replication" className="hover:text-primary">Sharding &amp; Replication</Link>
              </li>
              <li>
                <Link to="/topics/consistent-hashing" className="hover:text-primary">Consistent Hashing</Link>
              </li>
              <li>
                <Link to="/topics" className="hover:text-primary">All topics →</Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-2 text-sm">
            <h3 className="font-medium text-foreground">Company</h3>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-primary">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-2 text-sm">
            <h3 className="font-medium text-foreground">Legal</h3>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link to="/terms" className="hover:text-primary">Terms of Service</Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-primary">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/refund" className="hover:text-primary">Refund &amp; Cancellation</Link>
              </li>
              <li>
                <Link to="/shipping" className="hover:text-primary">Delivery &amp; Shipping</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          &copy; {year} {BUSINESS.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
