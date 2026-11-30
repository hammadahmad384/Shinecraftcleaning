import { Link } from 'react-router-dom';
import { ShineCraftLogo } from './ShineCraftLogo';
import { useSite } from '../context/SiteContext';
import { sanitizeExternalUrl } from '../utils/validation';
import { trackEvent } from '../utils/analytics';

export function Footer() {
  const { businessSettings, services, locations } = useSite();
  const phone = businessSettings?.officialPhone?.trim();
  const email = businessSettings?.businessEmail?.trim();
  const address = businessSettings?.businessAddress?.trim();
  const abn = businessSettings?.abn?.trim();
  const socials = businessSettings?.socialLinks || {};

  const featuredServices = services.slice(0, 8);
  const featuredLocations = locations.slice(0, 8);

  return (
    <footer className="bg-brand-deep text-[#F8FAFC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <ShineCraftLogo variant="light" size="md" />
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              {businessSettings?.tagline || 'A Cleaner Space. A Brighter Life.'} Professional
              residential, commercial, carpet, upholstery, and end-of-lease cleaning across
              Melbourne, Victoria.
            </p>
            <div className="text-xs text-[#94A3B8] space-y-1">
              <p>Region: Melbourne, Victoria, Australia</p>
              {abn && <p className="tabular-nums">ABN: {abn}</p>}
            </div>
          </div>

          {/* Services Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">Services</h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {featuredServices.map((svc) => (
                <li key={svc.slug}>
                  <Link
                    to={`/services/${svc.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {svc.shortTitle}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-[#94E2E0] hover:text-white font-medium transition-colors">
                  View all services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Melbourne Locations Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Melbourne Locations
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {featuredLocations.map((loc) => (
                <li key={loc.slug}>
                  <Link
                    to={`/locations/${loc.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {loc.suburb} ({loc.postcode})
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/locations" className="text-[#94E2E0] hover:text-white font-medium transition-colors">
                  View all coverage areas →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Quick Links */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-semibold text-white">Contact &amp; Actions</h3>
            <div className="space-y-2 text-sm text-[#CBD5E1]">
              {phone && (
                <p>
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    onClick={() => trackEvent('phone_click', { location: 'footer' })}
                    className="hover:text-white tabular-nums"
                  >
                    {phone}
                  </a>
                </p>
              )}

              {email && (
                <p>
                  <a href={`mailto:${email}`} className="hover:text-white">
                    {email}
                  </a>
                </p>
              )}

              {!phone && !email && (
                <p className="text-xs text-[#94A3B8]">
                  Melbourne coordination via online quote &amp; enquiry desk
                </p>
              )}

              {address && <p className="text-xs">{address}</p>}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {Object.entries(socials).map(([network, url]) => {
                const safe = sanitizeExternalUrl(url);
                if (!safe) return null;
                return (
                  <a
                    key={network}
                    href={safe}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#CBD5E1] hover:text-white capitalize"
                  >
                    {network}
                  </a>
                );
              })}
            </div>

            <div className="pt-2 flex flex-col gap-2 text-sm">
              <Link to="/request-a-quote" className="text-white font-semibold hover:text-[#94E2E0] transition-colors">
                Request a Free Quote →
              </Link>
              <Link to="/book-a-cleaning" className="text-[#CBD5E1] hover:text-white transition-colors">
                Book a Cleaning
              </Link>
              <Link to="/pricing" className="text-[#CBD5E1] hover:text-white transition-colors">
                Pricing &amp; Packages
              </Link>
              <Link to="/faq" className="text-[#CBD5E1] hover:text-white transition-colors">
                Frequently Asked Questions
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p>
            © {new Date().getFullYear()} {businessSettings?.registeredBusinessName || 'ShineCraft'}.
            Melbourne, Victoria, Australia.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to="/cancellation-policy" className="hover:text-white transition-colors">
              Cancellation Policy
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
