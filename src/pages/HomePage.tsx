import { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';

const LazyShineCraftCleanReveal = lazy(() =>
  import('../components/ShineCraftCleanReveal').then((m) => ({
    default: m.ShineCraftCleanReveal,
  }))
);
import { SafeImage } from '../components/SafeImage';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { MelbourneCoverageMap } from '../components/MelbourneCoverageMap';
import { ClientTestimonials } from '../components/ClientTestimonials';
import {
  COMMERCIAL_OFFICE_IMAGE,
  HERO_INTERIOR_IMAGE,
  RESIDENTIAL_KITCHEN_IMAGE,
} from '../data/imageAssets';

const HOME_FAQS = [
  {
    q: 'How do I get a cleaning quote from ShineCraft?',
    a: 'Use our online Request a Quote form to choose your services, enter your property details and Melbourne suburb, and select a preferred date. Our team reviews every enquiry individually and replies with a written quotation in AUD.',
  },
  {
    q: 'Are bookings confirmed immediately online?',
    a: 'All online submissions are initially treated as quotation requests. Once you approve our written quotation, our coordinator confirms your appointment slot.',
  },
  {
    q: 'Do you cover both residential homes and commercial workplaces?',
    a: 'Yes. ShineCraft supports Melbourne houses, apartments, end-of-lease vacates, offices, retail showrooms, and strata common areas.',
  },
  {
    q: 'What is your cancellation or rescheduling policy?',
    a: 'We ask for at least 24 hours notice if you need to reschedule or cancel a confirmed appointment. Full details are set out on our Cancellation Policy page.',
  },
];

export function HomePage() {
  const { businessSettings, services, loading } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredServices = services.slice(0, 8);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: businessSettings?.businessName || 'ShineCraft',
    description:
      'Professional residential, commercial, carpet, upholstery, and end-of-lease cleaning services across Melbourne, Victoria.',
    areaServed: {
      '@type': 'City',
      name: 'Melbourne',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Melbourne',
      addressRegion: 'VIC',
      addressCountry: 'AU',
    },
    priceRange: 'Quotation in AUD',
  };

  const revealEnabled = businessSettings?.revealAnimationEnabled ?? true;
  const shouldLoadReveal =
    typeof window !== 'undefined' &&
    revealEnabled &&
    new URLSearchParams(window.location.search).get('autostart') !== '1' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (new URLSearchParams(window.location.search).get('reveal') === '1' ||
      sessionStorage.getItem('shinecraft_reveal_done_v1') !== '1');

  return (
    <>
      <SeoHead
        title="ShineCraft"
        description="A Cleaner Space. A Brighter Life. Professional cleaning solutions for homes, businesses and properties across Melbourne."
        schemaData={localBusinessSchema}
      />

      {/* Signature First-Visit 3D Dusty-Glass Clean Reveal (code-split) */}
      {shouldLoadReveal && (
        <Suspense fallback={null}>
          <LazyShineCraftCleanReveal enabled={revealEnabled} />
        </Suspense>
      )}

      {/* SECTION 1: EDITORIAL ARCHITECTURAL HERO */}
      <section className="relative bg-brand text-[#F8FAFC] overflow-hidden min-h-[540px] lg:min-h-[600px] flex items-center">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_INTERIOR_IMAGE}
            alt="Sunlit modern Melbourne apartment living room cleaned by ShineCraft"
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091220]/94 via-[#0F1D33]/78 to-[#0F1D33]/20" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl space-y-6"
          >
            <p className="text-sm font-medium text-[#94E2E0] tracking-wide">
              Melbourne, Victoria · Residential &amp; Commercial Care
            </p>

            <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.75rem)] font-bold tracking-tight text-white text-balance leading-[1.06]">
              A Cleaner Space. A Brighter Life.
            </h1>

            <p className="text-base sm:text-lg text-[#E2E8F0]/90 leading-relaxed max-w-xl">
              Thoughtful residential, end-of-lease, upholstery, and commercial cleaning across
              Melbourne—scoped clearly in AUD before work begins.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/request-a-quote"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-brand font-semibold text-sm hover:bg-[#E2E8F0] transition-colors whitespace-nowrap shadow-sm"
              >
                <span>Get a Free Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white/12 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-[#F8FAFC] font-semibold text-sm hover:bg-white/22 transition-all whitespace-nowrap"
              >
                <span>Explore Services</span>
              </Link>
            </div>

            <div className="pt-6 border-t border-white/15 grid grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-white/15 text-xs text-[#CBD5E1]">
              <div className="sm:pr-5">
                <p className="font-semibold text-white">{services.length || 11} Cleaning Specialties</p>
                <p className="mt-0.5 text-[#CBD5E1]/80">Carpets, glass &amp; vacates</p>
              </div>
              <div className="sm:px-5">
                <p className="font-semibold text-white">15+ Suburbs Active</p>
                <p className="mt-0.5 text-[#CBD5E1]/80">Inner &amp; metro Melbourne</p>
              </div>
              <div className="sm:pl-5">
                <p className="font-semibold text-white">Written AUD Scope</p>
                <p className="mt-0.5 text-[#CBD5E1]/80">Reviewed before booking</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: ASYMMETRIC SERVICE BENTO GRID */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-[#475569]">
                Cleaning Specialties
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand text-balance">
                Specialist Care for Every Surface and Property
              </h2>
            </div>
            <Link
              to="/services"
              className="text-sm font-semibold text-brand hover:text-[#3B828C] transition-colors whitespace-nowrap"
            >
              View all {services.length || 11} services →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading && featuredServices.length === 0
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.06] overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-[#B6C5D2]/25" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-24 rounded bg-[#B6C5D2]/30" />
                      <div className="h-5 w-48 rounded bg-[#B6C5D2]/35" />
                      <div className="h-4 w-full rounded bg-[#B6C5D2]/20" />
                    </div>
                  </div>
                ))
              : featuredServices.map((svc, idx) => (
                  <Link
                    key={svc.id}
                    to={`/services/${svc.slug}`}
                    className={`group bg-white/72 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_38px_-20px_rgba(16,29,50,0.14)] overflow-hidden hover:bg-white/88 hover:ring-brand/15 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-24px_rgba(16,29,50,0.2)] transition-all duration-300 ease-editorial ${
                      idx === 0 ? 'lg:col-span-2 grid grid-cols-1 sm:grid-cols-2' : 'flex flex-col'
                    }`}
                  >
                    <div
                      className={`overflow-hidden bg-brand ${
                        idx === 0 ? 'h-full min-h-[240px]' : 'aspect-[4/3]'
                      }`}
                    >
                      <SafeImage
                        src={svc.imageUrl}
                        alt={`${svc.title} service by ShineCraft`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-editorial"
                      />
                    </div>
                    <div
                      className={`p-6 flex flex-col flex-1 gap-4 ${
                        idx === 0 ? 'sm:p-8 justify-center' : 'justify-between'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#64748B] capitalize">
                          <span>{svc.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>Melbourne</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-brand group-hover:text-[#3B828C] transition-colors duration-200">
                          {svc.shortTitle}
                        </h3>
                        <p className="text-sm text-brand/75 leading-relaxed">
                          {svc.shortDescription}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                        <span>Explore {svc.shortTitle}</span>
                        <ArrowRight
                          className="w-4 h-4 text-[#475569] group-hover:translate-x-1 transition-transform duration-300 ease-editorial"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: EDITORIAL STANDARDS (HAIRLINE GRID) */}
      <section className="py-16 lg:py-22 bg-white/55 backdrop-blur-sm border-y border-[#CBD5E1]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-semibold text-[#475569]">
                Why Choose ShineCraft
              </p>
              <h2 className="font-display text-3xl font-bold text-brand text-balance">
                Consistent Standards Without Guesswork
              </h2>
              <p className="text-sm sm:text-base text-brand/75 leading-relaxed">
                Every residential home, rental handover, and commercial site is scoped clearly
                before work begins—combining surface-appropriate chemistry with straightforward
                communication.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
              {[
                {
                  title: '01. Attention to Detail',
                  body: 'Structured room-by-room checklists covering skirting boards, tracks, upholstery seams, and high-touch fixtures.',
                },
                {
                  title: '02. Surface-Safe Chemistry',
                  body: 'Carefully matched products for wool carpets, honed stone benchtops, timber floors, and delicate fabrics.',
                },
                {
                  title: '03. Flexible Scheduling',
                  body: 'One-off cleans, weekly or fortnightly upkeep, vacate dates, and after-hours office windows.',
                },
                {
                  title: '04. Transparent Quotations',
                  body: 'Every enquiry receives a tailored written quotation in AUD based on actual property scope.',
                },
                {
                  title: '05. Combined Scope Visits',
                  body: 'Bundle general cleaning, carpet extraction, lounge care, mattress sanitisation, and glass detailing.',
                },
                {
                  title: '06. Residential & Commercial',
                  body: 'Built to serve Melbourne households, landlords, real estate agencies, and commercial workplaces.',
                },
              ].map((item) => (
                <div key={item.title} className="border-t border-[#B6C5D2]/50 pt-4 space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-brand">{item.title}</h3>
                  <p className="text-sm text-brand/75 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: BEFORE & AFTER VISUAL PROOF */}
      <section className="py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-sm font-semibold text-[#475569]">
              Visual Standard
            </p>
            <h2 className="font-display text-3xl font-bold text-brand">
              See the Difference a Deep Refresh Makes
            </h2>
          </div>
          <BeforeAfterSlider />
        </motion.div>
      </section>

      {/* SECTION 6: RESIDENTIAL & COMMERCIAL ARCHITECTURAL SPLIT */}
      <section className="py-16 lg:py-20 bg-white/55 backdrop-blur-sm border-y border-[#CBD5E1]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="rounded-2xl bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_42px_-22px_rgba(16,29,50,0.14)] overflow-hidden flex flex-col justify-between">
              <div className="aspect-[16/9] bg-brand overflow-hidden">
                <SafeImage
                  src={RESIDENTIAL_KITCHEN_IMAGE}
                  alt="Spotless modern Melbourne terrace kitchen cleaned by ShineCraft"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-brand">
                    Residential Cleaning Solutions
                  </h2>
                  <p className="text-sm text-brand/75 leading-relaxed">
                    Tailored care for Melbourne houses, apartments, rental vacates, and pre-occupancy
                    move-in preparations.
                  </p>
                  <ul className="space-y-2 text-sm text-brand/85">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                      <span>Houses &amp; multi-storey residences</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                      <span>High-rise apartments &amp; boutique units</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                      <span>Rental properties &amp; end-of-lease inspections</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                      <span>Move-in and move-out deep sanitisation</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/residential-cleaning"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-[#3B828C]"
                >
                  <span>Explore Residential Cleaning</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-brand/96 to-brand-surface/95 backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_48px_-22px_rgba(9,20,35,0.45)] text-[#F5F8FA] overflow-hidden flex flex-col justify-between">
              <div className="aspect-[16/9] bg-brand-deep overflow-hidden">
                <SafeImage
                  src={COMMERCIAL_OFFICE_IMAGE}
                  alt="Spotless corporate office and commercial workspace in Melbourne"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Commercial &amp; Property Partner Solutions
                  </h2>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    Structured cleaning scopes for offices, retail spaces, real estate portfolios,
                    and property managers across Melbourne.
                  </p>
                  <ul className="space-y-2 text-sm text-[#F8FAFC]/90">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                      <span>Corporate offices, studios &amp; consulting suites</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                      <span>Retail spaces, showrooms &amp; strata lobbies</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                      <span>Property managers &amp; real estate agencies</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                      <span>Scheduled after-hours &amp; recurring contracts</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/commercial-cleaning"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#CBD5E1]"
                >
                  <span>Explore Commercial Cleaning</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: HOW IT WORKS */}
      <section className="py-16 lg:py-20 bg-white/55 backdrop-blur-sm border-y border-[#CBD5E1]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-semibold text-[#475569]">
              Simple Process
            </p>
            <h2 className="font-display text-3xl font-bold text-brand">
              How ShineCraft Works
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { step: '01', title: 'Choose Your Cleaning Service', desc: 'Select residential, commercial, carpet, sofa, or vacate care.' },
              { step: '02', title: 'Submit Property Details', desc: 'Share room count, suburb postcode, and any specific priorities.' },
              { step: '03', title: 'Receive a Quotation', desc: 'Get a clear written quote in AUD reviewed by our coordinator.' },
              { step: '04', title: 'Confirm Your Appointment', desc: 'Approve your quote and lock in your preferred Melbourne time.' },
              { step: '05', title: 'Enjoy Your Refreshed Property', desc: 'Walk back into a noticeably cleaner, calmer space.' },
            ].map((item) => (
              <div key={item.step} className="border-t-2 border-brand/15 pt-4 space-y-2">
                <span className="font-mono-tabular text-xs font-bold text-[#64748B]">
                  Step {item.step}
                </span>
                <h3 className="font-display text-base font-semibold text-brand">{item.title}</h3>
                <p className="text-xs text-brand/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: MELBOURNE SERVICE AREAS */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-[#475569]">
                Service Areas
              </p>
              <h2 className="font-display text-3xl font-bold text-brand">
                Confirmed Suburbs Across Melbourne
              </h2>
            </div>
            <Link
              to="/locations"
              className="text-sm font-semibold text-brand hover:text-[#3B828C] whitespace-nowrap"
            >
              Browse all Melbourne locations →
            </Link>
          </div>
          <MelbourneCoverageMap />
        </div>
      </section>

      {/* SECTION 10: CLIENT TESTIMONIALS */}
      <ClientTestimonials />

      {/* SECTION 11: FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#475569]">
                Common Questions
              </p>
              <h2 className="font-display text-3xl font-bold text-brand">
                Frequently Asked Questions
              </h2>
            </div>
            <Link to="/faq" className="text-sm font-semibold text-brand hover:text-[#3B828C]">
              View all FAQs →
            </Link>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white/75 backdrop-blur-xl rounded-xl border border-white/90 ring-1 ring-brand/[0.06] shadow-[0_10px_28px_-18px_rgba(16,29,50,0.12)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display text-base font-semibold text-brand">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#475569] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-brand/75 leading-relaxed border-t border-[#B6C5D2]/20 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12: FINAL CTA */}
      <section className="relative overflow-hidden py-16 lg:py-20 bg-brand text-[#F8FAFC]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,140,0.18),_transparent_62%)]"
        />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-sm font-medium text-[#CBD5E1]">
            Melbourne Residential &amp; Commercial
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white text-balance">
            Ready to Make Your Property Shine?
          </h2>
          <p className="text-sm sm:text-base text-[#CBD5E1] max-w-2xl mx-auto">
            Submit your property details in minutes and receive a clear, tailored quotation from
            ShineCraft’s Melbourne team.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/request-a-quote"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white text-brand font-semibold text-sm hover:bg-[#E2E8F0] transition-colors shadow-sm"
            >
              <span>Request Your Free Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/book-a-cleaning"
              className="px-6 py-3.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] text-white font-semibold text-sm hover:bg-white/20 transition-all"
            >
              Book a Cleaning
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
