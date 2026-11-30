import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { useSite } from '../context/SiteContext';
import { formatAud } from '../utils/validation';
import { HERO_INTERIOR_IMAGE } from '../data/melbourneSeed';

export function AboutPage() {
  const { businessSettings } = useSite();

  return (
    <>
      <SeoHead
        title="About ShineCraft | Melbourne Residential & Commercial Cleaning"
        description="Learn about ShineCraft’s approach to residential, commercial, carpet, upholstery, and vacate property cleaning across Melbourne, Victoria."
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm font-medium text-[#94E2E0]">
              About ShineCraft · Melbourne
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
              A Cleaner Space. A Brighter Life.
            </h1>
            <p className="text-base text-[#CBD5E1] leading-relaxed">
              ShineCraft delivers detail-oriented cleaning services across Melbourne for
              homeowners, tenants, landlords, real estate agencies, and commercial workplaces.
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
            <SafeImage
              src={HERO_INTERIOR_IMAGE}
              alt="Clean modern Melbourne residential interior"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="bg-white/75 backdrop-blur-xl p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_40px_-22px_rgba(16,29,50,0.14)] space-y-4">
          <h2 className="font-display text-2xl font-bold text-brand">
            Our Standards &amp; Approach
          </h2>
          <p className="text-sm sm:text-base text-brand/80 leading-relaxed">
            Every property has different materials, surfaces, and occupancy patterns. Rather than
            relying on one-size-fits-all shortcuts, ShineCraft assesses each job individually—matching
            cleaning products and extraction tools to wool carpets, upholstered sofas, natural
            stone, timber floors, and commercial workspaces.
          </p>
          <p className="text-sm sm:text-base text-brand/80 leading-relaxed">
            We issue clear written quotations in Australian Dollars (AUD) prior to confirming an
            appointment, so residential clients and commercial managers know the exact scope from
            the outset.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white/75 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] space-y-2">
            <h3 className="font-display text-lg font-bold text-brand">
              Business Details
            </h3>
            <dl className="text-sm text-brand/75 space-y-1.5">
              <div>
                <dt className="inline font-semibold text-brand">Trading Name: </dt>
                <dd className="inline">{businessSettings?.businessName || 'ShineCraft'}</dd>
              </div>
              {businessSettings?.registeredBusinessName && (
                <div>
                  <dt className="inline font-semibold text-brand">Registered Entity: </dt>
                  <dd className="inline">{businessSettings.registeredBusinessName}</dd>
                </div>
              )}
              {businessSettings?.abn && (
                <div>
                  <dt className="inline font-semibold text-brand">ABN: </dt>
                  <dd className="inline tabular-nums">{businessSettings.abn}</dd>
                </div>
              )}
              <div>
                <dt className="inline font-semibold text-brand">Location: </dt>
                <dd className="inline">Melbourne, Victoria, Australia</dd>
              </div>
              {businessSettings?.insuranceDetails && (
                <div>
                  <dt className="inline font-semibold text-brand">Insurance: </dt>
                  <dd className="inline">{businessSettings.insuranceDetails}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="bg-white/75 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold text-brand">
                Start With a Clear Quotation
              </h3>
              <p className="text-sm text-brand/75">
                Request an obligation-free quote for your home, rental vacate, or Melbourne office.
              </p>
            </div>
            <Link
              to="/request-a-quote"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-[#3B828C] transition-colors"
            >
              <span>Request a Free Quote</span>
              <ArrowRight className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function PricingPage() {
  const { pricingRules, services, businessSettings } = useSite();

  return (
    <>
      <SeoHead
        title="Pricing & Packages | ShineCraft Cleaning Melbourne"
        description="Transparent AUD quotation structure and configurable service pricing guides for residential and commercial cleaning across Melbourne."
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#94E2E0]">
            Australian Dollar (AUD) · Transparent Quotations
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
            Pricing &amp; Service Packages
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
            Every property is scoped honestly according to room count, surface condition, and
            inclusions. Where ShineCraft has configured guide rates, they are displayed below; all
            final prices are confirmed in writing before your booking begins.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="bg-white/75 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_18px_44px_-22px_rgba(16,29,50,0.14)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#CBD5E1]/50 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-brand">
              Service Quotation Matrix
            </h2>
            <span className="text-xs text-brand/65">
              Currency: {businessSettings?.currency || 'AUD'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FA]/80 text-xs text-brand/75">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Service</th>
                  <th className="px-6 py-3.5 font-semibold">Pricing Basis</th>
                  <th className="px-6 py-3.5 font-semibold">Guide Range (AUD)</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B6C5D2]/25">
                {pricingRules.map((rule) => {
                  const svc = services.find((s) => s.id === rule.serviceId);
                  const hasGuide = rule.guideFromAud !== null && rule.guideFromAud !== '';
                  return (
                    <tr key={rule.id} className="hover:bg-[#F5F8FA]/60">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-brand">
                          {svc?.shortTitle || rule.ruleName}
                        </p>
                        <p className="text-xs text-brand/65 mt-0.5">{rule.pricingNote}</p>
                      </td>
                      <td className="px-6 py-4 text-xs capitalize text-brand/80">
                        {rule.unitType.replace('_', ' ')}
                        {rule.recurringDiscountNote && (
                          <p className="text-brand/60 mt-1">{rule.recurringDiscountNote}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono-tabular text-sm font-semibold text-brand">
                        {hasGuide
                          ? `${formatAud(rule.guideFromAud)}${
                              rule.guideToAud ? ` – ${formatAud(rule.guideToAud)}` : '+'
                            }`
                          : 'Tailored Quote on Request'}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/request-a-quote${svc ? `?service=${encodeURIComponent(svc.slug)}` : ''}`}
                          className="text-xs font-semibold text-brand hover:text-[#3B828C] transition-colors"
                        >
                          Request Quote →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white/75 backdrop-blur-xl p-6 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-brand">
              Accepted Payment Methods
            </h3>
            <p className="text-sm text-brand/75 mt-1">
              {(businessSettings?.paymentMethods || []).length > 0
                ? businessSettings?.paymentMethods.join(' · ')
                : 'Payment methods are confirmed on your written AUD quotation.'}
            </p>
          </div>
          <Link
            to="/request-a-quote"
            className="px-5 py-2.5 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold hover:bg-brand-deep transition-colors whitespace-nowrap"
          >
            Get Your Written Quote
          </Link>
        </div>
      </section>
    </>
  );
}

const ALL_FAQS = [
  {
    category: 'Quotations & Pricing',
    q: 'Why do I receive a quotation before booking confirmation?',
    a: 'Every Melbourne property varies in floor layout, carpet condition, and access requirements. Reviewing your property details ensures you receive a clear, accurate written quotation in AUD with no surprise extras.',
  },
  {
    category: 'Quotations & Pricing',
    q: 'Are there lock-in contracts for weekly or fortnightly cleaning?',
    a: 'No lock-in residential contracts are required. Recurring commercial schedules are agreed in writing based on your site needs.',
  },
  {
    category: 'Booking & Scheduling',
    q: 'How far in advance should I request an end of lease or deep clean?',
    a: 'We recommend submitting your request at least 3–5 days ahead for vacate and deep cleans so we can reserve your preferred Melbourne arrival window.',
  },
  {
    category: 'Preparation',
    q: 'What should I prepare before ShineCraft arrives?',
    a: 'Please ensure power and hot water are connected, remove fragile clutter from floors and surfaces, and confirm parking or apartment lift/key instructions.',
  },
  {
    category: 'Cancellation & Payments',
    q: 'How do payments and cancellations work?',
    a: 'No payment is collected on our website during quotation requests. Accepted payment methods and our 24-hour rescheduling policy are detailed on our Pricing and Cancellation Policy pages.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ALL_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <SeoHead
        title="Frequently Asked Questions | ShineCraft Melbourne"
        description="Answers to common questions about ShineCraft quotations, bookings, preparation, pricing, and cancellations in Melbourne."
        schemaData={faqSchema}
      />
      <section className="bg-brand text-[#F8FAFC] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-sm font-medium text-[#94E2E0]">
            Help &amp; Information
          </p>
          <h1 className="font-display text-4xl font-bold text-white">
            Frequently Asked Questions
          </h1>
        </div>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {ALL_FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className="bg-white/75 backdrop-blur-xl rounded-xl border border-white/90 ring-1 ring-brand/[0.06] shadow-[0_10px_28px_-18px_rgba(16,29,50,0.12)] overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <span className="text-xs text-[#3B828C] font-semibold block">
                    {item.category}
                  </span>
                  <span className="font-display text-base font-semibold text-brand">
                    {item.q}
                  </span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#475569] shrink-0 transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {open && (
                <div className="px-6 pb-5 text-sm text-brand/75 border-t border-[#CBD5E1]/40 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}

export function LegalPolicyPage({
  type,
}: {
  type: 'privacy' | 'terms' | 'cancellation';
}) {
  const { businessSettings } = useSite();
  const entityName = businessSettings?.registeredBusinessName || 'ShineCraft';

  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    cancellation: 'Cancellation Policy',
  };

  return (
    <>
      <SeoHead
        title={`${titles[type]} | ShineCraft Melbourne`}
        description={`${titles[type]} for ShineCraft residential and commercial cleaning services in Melbourne, Victoria, Australia.`}
      />
      <section className="bg-brand text-[#F5F8FA] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            {titles[type]}
          </h1>
          <p className="text-xs text-[#B6C5D2] mt-2">
            {entityName} · Melbourne, Victoria, Australia
          </p>
        </div>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/75 backdrop-blur-xl p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_40px_-22px_rgba(16,29,50,0.14)] space-y-5 text-sm text-brand/85 leading-relaxed">
          {type === 'privacy' && (
            <>
              <h2 className="font-display text-xl font-bold text-brand">
                1. Collection of Personal Information
              </h2>
              <p>
                {entityName} collects contact and property details (such as your name, email
                address, Australian telephone number, suburb, postcode, and cleaning scope notes)
                solely to prepare quotations, coordinate confirmed bookings, and communicate service
                updates in accordance with Australian Privacy Principles.
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                2. Storage, Security &amp; Access
              </h2>
              <p>
                Customer records and quotation enquiries are stored securely in protected database
                tables restricted to authorised ShineCraft administrators. We do not sell or rent
                personal information to third parties.
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                3. Analytics &amp; Cookies
              </h2>
              <p>
                Where Google Analytics or Google Ads conversion measurement is enabled by the
                business owner, anonymised usage and conversion events are used to measure website
                performance. You may request access to or correction of your contact records via
                our Contact page.
              </p>
            </>
          )}

          {type === 'terms' && (
            <>
              <h2 className="font-display text-xl font-bold text-brand">
                1. Quotations &amp; Scope of Works
              </h2>
              <p>
                Online submissions via the ShineCraft website constitute a quotation request rather
                than an immediately binding booking. Final pricing in Australian Dollars (AUD) and
                service scope are confirmed in writing after property details are reviewed.
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                2. Property Access &amp; Utilities
              </h2>
              <p>
                Customers are responsible for ensuring safe access, functioning electricity, and hot
                water at the property during the scheduled appointment window, as well as advising of
                delicate surfaces prior to treatment.
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                3. Payment &amp; Governing Law
              </h2>
              <p>
                Accepted payment methods ({(businessSettings?.paymentMethods || []).join(', ')})
                are confirmed on your quotation or invoice. These terms are governed by the laws of
                Victoria, Australia.
              </p>
            </>
          )}

          {type === 'cancellation' && (
            <>
              <h2 className="font-display text-xl font-bold text-brand">
                1. Rescheduling &amp; Cancellation Notice
              </h2>
              <p>
                {businessSettings?.cancellationPolicySummary ||
                  'Please provide at least 24 hours notice to reschedule or cancel an appointment without a late-change fee.'}
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                2. Access Issues on Arrival
              </h2>
              <p>
                If our team arrives within the confirmed window and cannot gain property access due
                to missing keys, unarranged concierge clearance, or disconnected utilities, a
                call-out adjustment may apply as outlined in your confirmed quotation.
              </p>
              <h2 className="font-display text-xl font-bold text-brand">
                3. How to Modify a Booking
              </h2>
              <p>
                To reschedule or cancel, please contact our Melbourne coordinator as early as
                possible referencing your enquiry or booking code via the Contact page.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
