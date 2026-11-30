import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { COMMERCIAL_OFFICE_IMAGE, HERO_INTERIOR_IMAGE } from '../data/melbourneSeed';
import { trackEvent } from '../utils/analytics';
import { buildServiceKeywords, buildServiceSchemaData } from '../utils/seoHelpers';
import {
  filterServicesByQueryAndCategory,
  type ServiceCategoryFilter,
} from '../utils/serviceFilter';

export function AllServicesPage() {
  const { services } = useSite();
  const [filter, setFilter] = useState<ServiceCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = filterServicesByQueryAndCategory(services, filter, searchQuery);
  const hasActiveFilters = filter !== 'all' || searchQuery.trim().length > 0;

  return (
    <>
      <SeoHead
        title="All Cleaning Services Melbourne | ShineCraft"
        description="Explore residential, commercial, carpet, sofa, upholstery, mattress, end-of-lease, office, and window cleaning services by ShineCraft in Melbourne."
        image={HERO_INTERIOR_IMAGE}
        imageAlt="ShineCraft Melbourne cleaning service catalogue"
        keywords="Melbourne cleaning services, residential cleaning, commercial cleaning, carpet cleaning, end of lease cleaning, ShineCraft"
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#94E2E0]">
            ShineCraft Service Catalogue
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
            Cleaning Services Across Melbourne
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
            Every service is quoted clearly in AUD based on your property size, surface type, and
            schedule preferences.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white/65 backdrop-blur-xl rounded-xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_10px_28px_-16px_rgba(16,29,50,0.12)] self-start">
            {(['all', 'residential', 'commercial', 'specialist'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold capitalize cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  filter === cat
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-[#475569] hover:text-brand hover:bg-white/70'
                }`}
              >
                {cat === 'all' ? 'All Services' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-96">
            <Search
              className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services (carpet, bond, sofa, office)..."
              aria-label="Search cleaning services"
              className="w-full pl-10 pr-10 py-2.5 text-sm text-brand placeholder:text-[#64748B] bg-white/75 backdrop-blur-xl rounded-xl border border-white/90 ring-1 ring-brand/[0.08] shadow-[0_10px_28px_-16px_rgba(16,29,50,0.12)] focus:outline-none focus:ring-2 focus:ring-[#3B828C]/50 transition-all"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-1 rounded-md text-[#64748B] hover:text-brand hover:bg-brand/5 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
            <p>
              Showing <span className="font-semibold text-brand">{filtered.length}</span> of{' '}
              {services.length} services
              {searchQuery.trim() ? ` for “${searchQuery.trim()}”` : ''}
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="font-semibold text-[#3B828C] hover:text-brand cursor-pointer transition-colors"
            >
              Reset filters
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white/72 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_38px_-20px_rgba(16,29,50,0.14)] p-10 text-center space-y-4">
            <h2 className="font-display text-xl font-bold text-brand">
              No matching cleaning services found
            </h2>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Try a broader keyword like carpet, kitchen, vacate, upholstery, or office, or clear
              your current filters to view the full catalogue.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-surface cursor-pointer transition-colors"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((svc) => (
              <div
                key={svc.id}
                className="group bg-white/72 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_38px_-20px_rgba(16,29,50,0.14)] overflow-hidden flex flex-col justify-between hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-24px_rgba(16,29,50,0.2)] transition-all duration-300 ease-editorial"
              >
                <div>
                  <div className="aspect-[4/3] bg-brand overflow-hidden">
                    <SafeImage
                      src={svc.imageUrl}
                      alt={svc.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-editorial"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <p className="text-xs text-[#64748B] capitalize">
                      {svc.category} · Melbourne
                    </p>
                    <h2 className="font-display text-xl font-bold text-brand group-hover:text-[#3B828C] transition-colors">
                      {svc.title}
                    </h2>
                    <p className="text-sm text-brand/75 leading-relaxed">
                      {svc.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-3 flex items-center justify-between gap-4 border-t border-[#CBD5E1]/45">
                  <Link
                    to={`/services/${svc.slug}`}
                    className="text-sm font-semibold text-brand hover:text-[#3B828C] transition-colors whitespace-nowrap"
                  >
                    Service Details →
                  </Link>
                  <Link
                    to={`/request-a-quote?service=${encodeURIComponent(svc.slug)}`}
                    className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-brand text-white hover:bg-brand-surface transition-colors whitespace-nowrap"
                  >
                    Get Quote
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function ResidentialCleaningPage() {
  const { services } = useSite();
  const residential = services.filter(
    (s) => s.category === 'residential' || s.category === 'specialist'
  );

  return (
    <>
      <SeoHead
        title="Residential Cleaning Melbourne | Homes & Apartments | ShineCraft"
        description="House cleaning, apartment upkeep, end of lease cleaning, move-in cleaning, carpet, sofa, and mattress care across Melbourne."
        image={HERO_INTERIOR_IMAGE}
        imageAlt="Clean modern Melbourne residential living space by ShineCraft"
        keywords="residential cleaning Melbourne, house cleaning, apartment cleaning, end of lease cleaning, ShineCraft"
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#94E2E0]">
              Residential Cleaning · Melbourne
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
              Thoughtful Care for Melbourne Homes &amp; Apartments
            </h1>
            <p className="text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
              From weekly household maintenance and seasonal deep resets to vacate inspections and
              pre-move-in sanitisation, ShineCraft keeps residential living spaces calm and fresh.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/request-a-quote"
                className="px-6 py-3 rounded-lg bg-white text-brand text-sm font-semibold hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
              >
                Request Residential Quote
              </Link>
              <Link
                to="/pricing"
                className="px-6 py-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                View Quotation Guide
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
            <SafeImage
              src={HERO_INTERIOR_IMAGE}
              alt="Clean modern Melbourne residential living space"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand">
          Residential &amp; Specialist Home Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {residential.map((svc) => (
            <Link
              key={svc.id}
              to={`/services/${svc.slug}`}
              className="group bg-white/72 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-22px_rgba(16,29,50,0.18)] transition-all duration-300 ease-editorial flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-brand group-hover:text-[#3B828C] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-brand/75 leading-relaxed">{svc.shortDescription}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                <span>View inclusions</span>
                <ArrowRight className="w-4 h-4 text-[#3B828C] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function CommercialCleaningPage() {
  const { services } = useSite();
  const commercial = services.filter((s) => s.category === 'commercial' || s.slug === 'window-cleaning-melbourne' || s.slug === 'carpet-cleaning-melbourne');

  return (
    <>
      <SeoHead
        title="Commercial & Office Cleaning Melbourne | ShineCraft"
        description="Structured office, retail, strata, and property management cleaning services across Melbourne."
        image={COMMERCIAL_OFFICE_IMAGE}
        imageAlt="Clean modern Melbourne commercial office reception and boardroom by ShineCraft"
        keywords="commercial cleaning Melbourne, office cleaning Melbourne, retail cleaning, strata cleaning, ShineCraft"
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#94E2E0]">
              Commercial &amp; Property Partners · Melbourne
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
              Dependable Cleaning for Workplaces &amp; Managed Properties
            </h1>
            <p className="text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
              We partner with Melbourne offices, retail storefronts, and real estate agencies to
              maintain consistent presentation across every scheduled visit.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/request-a-quote?service=commercial-cleaning-melbourne"
                className="px-6 py-3 rounded-lg bg-white text-brand text-sm font-semibold hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
              >
                Request Commercial Quote
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                Partner / Portfolio Enquiry
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
            <SafeImage
              src={COMMERCIAL_OFFICE_IMAGE}
              alt="Clean modern Melbourne commercial office reception and boardroom"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand">
          Commercial, Office &amp; Partner Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {commercial.map((svc) => (
            <Link
              key={svc.id}
              to={`/services/${svc.slug}`}
              className="group bg-white/72 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-22px_rgba(16,29,50,0.18)] transition-all duration-300 ease-editorial flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-brand group-hover:text-[#3B828C] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-brand/75 leading-relaxed">{svc.shortDescription}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                <span>Explore scope</span>
                <ArrowRight className="w-4 h-4 text-[#3B828C] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { services, locations, loading } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const service = services.find((s) => s.slug === slug);

  useEffect(() => {
    if (service) {
      trackEvent('service_view', {
        service_slug: service.slug,
        service_title: service.title,
      });
    }
  }, [service]);

  if (loading && !service) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-brand/65">
        Loading service details...
      </div>
    );
  }

  if (!service) {
    return (
      <>
        <SeoHead
          title="Service Not Found | ShineCraft"
          description="The requested cleaning service page could not be found or is currently inactive."
          noIndex
        />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-brand">Service Not Found</h1>
          <p className="text-sm text-brand/75">
            The requested cleaning service page could not be found or is currently inactive.
          </p>
          <Link
            to="/services"
            className="inline-block px-5 py-2.5 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold"
          >
            View All Services
          </Link>
        </div>
      </>
    );
  }

  const relatedServices = services.filter((s) => s.slug !== service.slug).slice(0, 4);
  const schemaData = buildServiceSchemaData(service);
  const serviceKeywords = buildServiceKeywords(service);

  return (
    <>
      <SeoHead
        title={service.seoTitle}
        description={service.seoDescription}
        image={service.imageUrl}
        imageAlt={`${service.title} — ShineCraft Melbourne`}
        keywords={serviceKeywords}
        schemaData={schemaData}
      />

      {/* Breadcrumbs & Hero */}
      <section className="bg-brand text-[#F8FAFC] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#CBD5E1]">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link to="/services" className="hover:text-white">
              Services
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[#94E2E0]">{service.shortTitle}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-sm font-medium text-[#94E2E0] capitalize">
                {service.category} Cleaning · Melbourne
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white text-balance">
                {service.title}
              </h1>
              <p className="text-base text-[#CBD5E1] leading-relaxed">{service.fullDescription}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/request-a-quote?service=${encodeURIComponent(service.slug)}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-brand text-sm font-semibold hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
                >
                  <span>Request a Free Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/book-a-cleaning"
                  className="px-6 py-3.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  Book a Cleaning
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              <SafeImage
                src={service.imageUrl}
                alt={service.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Inclusions */}
      <section className="py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white/72 backdrop-blur-xl p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_40px_-22px_rgba(16,29,50,0.14)] space-y-5">
            <h2 className="font-display text-2xl font-bold text-brand">
              Key Benefits
            </h2>
            <ul className="space-y-3">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-brand/85">
                  <Check className="w-4 h-4 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white/72 backdrop-blur-xl p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_40px_-22px_rgba(16,29,50,0.14)] space-y-5">
            <h2 className="font-display text-2xl font-bold text-brand">
              What Is Included
            </h2>
            <ul className="space-y-3">
              {service.inclusions.map((inc) => (
                <li key={inc} className="flex items-start gap-3 text-sm text-brand/85">
                  <Check className="w-4 h-4 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service FAQs */}
        {service.faqs.length > 0 && (
          <div className="mt-14 max-w-4xl space-y-5">
            <h2 className="font-display text-2xl font-bold text-brand">
              {service.shortTitle} FAQs
            </h2>
            <div className="space-y-3">
              {service.faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="bg-white/75 backdrop-blur-xl rounded-xl border border-white/90 ring-1 ring-brand/[0.06] shadow-[0_10px_28px_-18px_rgba(16,29,50,0.12)] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-display text-base font-semibold text-brand">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#475569] shrink-0 transition-transform ${
                          open ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {open && (
                      <div className="px-6 pb-5 text-sm text-brand/75 border-t border-[#CBD5E1]/40 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Internal Links: Related Services & Melbourne Suburbs */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-8 pt-10 border-t border-[#CBD5E1]/50">
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-brand">
              Related ShineCraft Services
            </h3>
            <div className="flex flex-wrap gap-2">
              {relatedServices.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/services/${rel.slug}`}
                  className="px-3.5 py-2 rounded-lg bg-white/70 backdrop-blur-sm border border-[#CBD5E1]/75 text-sm text-brand hover:bg-white hover:border-brand/40 transition-colors"
                >
                  {rel.shortTitle}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-brand">
              Available Across Melbourne Suburbs
            </h3>
            <div className="flex flex-wrap gap-2">
              {locations.slice(0, 8).map((loc) => (
                <Link
                  key={loc.slug}
                  to={`/locations/${loc.slug}`}
                  className="px-3.5 py-2 rounded-lg bg-white/70 backdrop-blur-sm border border-[#CBD5E1]/75 text-sm text-brand hover:bg-white hover:border-brand/40 transition-colors"
                >
                  {loc.suburb} ({loc.postcode})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
