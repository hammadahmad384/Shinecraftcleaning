import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, MapPin } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { MelbourneCoverageMap } from '../components/MelbourneCoverageMap';
import { HERO_INTERIOR_IMAGE } from '../data/melbourneSeed';
import { buildLocationKeywords, resolveSeoCanonicalUrl, resolveSeoImageUrl } from '../utils/seoHelpers';

export function LocationsIndexPage() {
  const { locations } = useSite();

  const grouped = locations.reduce<Record<string, typeof locations>>((acc, loc) => {
    const list = acc[loc.region] || [];
    list.push(loc);
    return { ...acc, [loc.region]: list };
  }, {});

  return (
    <>
      <SeoHead
        title="Melbourne Cleaning Service Areas | ShineCraft Locations"
        description="Explore confirmed ShineCraft cleaning suburbs across Melbourne including Melbourne CBD, Southbank, Docklands, Richmond, St Kilda, South Yarra, and more."
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#94E2E0]">
            Victoria · Melbourne Service Coverage
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
            Melbourne Suburbs We Serve
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
            Only active, confirmed ShineCraft service locations are published below. Suburb
            coverage is managed centrally by our Melbourne team.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <MelbourneCoverageMap />

        <div className="space-y-8">
          {Object.entries(grouped).map(([region, areas]) => (
            <div key={region} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-brand">{region}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {areas.map((area) => (
                  <Link
                    key={area.id}
                    to={`/locations/${area.slug}`}
                    className="group bg-white/72 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-22px_rgba(16,29,50,0.18)] transition-all duration-300 ease-editorial flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-brand group-hover:text-[#3B828C] transition-colors">
                          <MapPin className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                          <span>{area.suburb}</span>
                        </span>
                        <span className="text-xs font-mono-tabular text-[#64748B]">
                          VIC {area.postcode}
                        </span>
                      </div>
                      <p className="text-sm text-brand/75 line-clamp-3">{area.introText}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                      <span>Explore {area.suburb}</span>
                      <ArrowRight className="w-4 h-4 text-[#3B828C] group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function LocationDetailPage() {
  const { slug } = useParams();
  const { locations, services, loading } = useSite();

  const area = locations.find((l) => l.slug === slug);

  if (loading && !area) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-brand/65">
        Loading suburb coverage details...
      </div>
    );
  }

  if (!area) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-brand">
          Location Not Currently Published
        </h1>
        <p className="text-sm text-brand/75">
          This suburb page is either unpublished or unavailable. Submit a quote request with your
          Victorian postcode to confirm availability.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/locations"
            className="px-5 py-2.5 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold"
          >
            All Active Locations
          </Link>
          <Link
            to="/request-a-quote"
            className="px-5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm font-semibold text-brand"
          >
            Request a Quote
          </Link>
        </div>
      </div>
    );
  }

  const recommended = services.filter((s) =>
    area.recommendedServiceSlugs.includes(s.slug)
  );
  const displayServices = recommended.length > 0 ? recommended : services.slice(0, 4);

  const schemaData: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `ShineCraft Cleaning Services ${area.suburb}`,
      description: area.seoDescription,
      image: resolveSeoImageUrl(HERO_INTERIOR_IMAGE),
      url: resolveSeoCanonicalUrl(`/locations/${area.slug}`),
      areaServed: {
        '@type': 'PostalAddress',
        addressLocality: area.suburb,
        postalCode: area.postcode,
        addressRegion: 'VIC',
        addressCountry: 'AU',
      },
      provider: {
        '@type': 'LocalBusiness',
        name: 'ShineCraft',
        url: resolveSeoCanonicalUrl('/'),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: resolveSeoCanonicalUrl('/') },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Locations',
          item: resolveSeoCanonicalUrl('/locations'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `${area.suburb} (${area.postcode})`,
          item: resolveSeoCanonicalUrl(`/locations/${area.slug}`),
        },
      ],
    },
    ...(area.faqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: area.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.a,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <SeoHead
        title={area.seoTitle}
        description={area.seoDescription}
        image={HERO_INTERIOR_IMAGE}
        imageAlt={`ShineCraft cleaning services in ${area.suburb}, Melbourne`}
        keywords={buildLocationKeywords(area)}
        schemaData={schemaData}
      />

      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#CBD5E1]">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link to="/locations" className="hover:text-white">
              Locations
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[#94E2E0]">
              {area.suburb} ({area.postcode})
            </span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-medium text-[#94E2E0]">
              {area.region} · VIC {area.postcode}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
              Cleaning Services in {area.suburb}
            </h1>
            <p className="text-base text-[#CBD5E1] leading-relaxed">{area.introText}</p>
            <div className="pt-2">
              <Link
                to={`/request-a-quote?suburb=${encodeURIComponent(area.suburb)}&postcode=${encodeURIComponent(area.postcode)}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-brand text-sm font-semibold hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
              >
                <span>Request a Quote in {area.suburb}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="bg-white/72 backdrop-blur-xl p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_40px_-22px_rgba(16,29,50,0.14)] space-y-3">
          <h2 className="font-display text-2xl font-bold text-brand">
            Local Property Considerations in {area.suburb}
          </h2>
          <p className="text-sm sm:text-base text-brand/80 leading-relaxed">
            {area.propertyConsiderations}
          </p>
        </div>

        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-brand">
            Popular Services Available in {area.suburb} ({area.postcode})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayServices.map((svc) => (
              <Link
                key={svc.id}
                to={`/services/${svc.slug}`}
                className="group bg-white/72 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-22px_rgba(16,29,50,0.18)] transition-all duration-300 ease-editorial flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-brand group-hover:text-[#3B828C] transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-brand/75">{svc.shortDescription}</p>
                </div>
                <span className="text-sm font-semibold text-brand">
                  Explore {svc.shortTitle} →
                </span>
              </Link>
            ))}
          </div>
        </div>

        {area.faqs.length > 0 && (
          <div className="space-y-4 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-brand">
              {area.suburb} Service FAQs
            </h2>
            {area.faqs.map((faq) => (
              <div
                key={faq.q}
                className="bg-white/75 backdrop-blur-xl p-6 rounded-xl border border-white/90 ring-1 ring-brand/[0.06] shadow-[0_10px_28px_-18px_rgba(16,29,50,0.12)] space-y-2"
              >
                <h3 className="font-display text-base font-semibold text-brand">{faq.q}</h3>
                <p className="text-sm text-brand/75 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
