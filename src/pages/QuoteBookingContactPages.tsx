import { useState } from 'react';
import { Clock, Mail, MapPin, MessageSquare, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { QuoteWizard } from '../components/QuoteWizard';
import { useSite } from '../context/SiteContext';
import {
  buildWhatsAppQuoteUrl,
  resolveWhatsAppPhone,
  validateAustralianPhone,
  validateEmail,
  validateMelbournePostcode,
} from '../utils/validation';
import { trackEvent } from '../utils/analytics';

export function RequestQuotePage() {
  return (
    <>
      <SeoHead
        title="Request a Free Cleaning Quote Melbourne | ShineCraft"
        description="Submit your property details to receive a clear, tailored cleaning quotation in AUD for homes, offices, carpets, upholstery, and vacate cleans across Melbourne."
      />
      <section className="bg-brand text-[#F5F8FA] py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-sm font-medium text-[#94E2E0]">
            Tailored Quotations · Melbourne
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white text-balance">
            Request a Free Cleaning Quote
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl">
            Tell us about your services, property layout, and suburb. All requests are reviewed by
            our Melbourne coordinator before scheduling is confirmed.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <QuoteWizard mode="quote" />
      </section>
    </>
  );
}

export function BookCleaningPage() {
  return (
    <>
      <SeoHead
        title="Book a Cleaning in Melbourne | ShineCraft"
        description="Request your preferred Melbourne cleaning date, time window, and frequency with ShineCraft. Availability is confirmed promptly after quotation review."
      />
      <section className="bg-brand text-[#F5F8FA] py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-sm font-medium text-[#94E2E0]">
            Appointment Request · Melbourne
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white text-balance">
            Book a Cleaning Appointment
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl">
            Choose your service and preferred time window. Our coordinator verifies team
            availability and sends your written confirmation and quotation in AUD.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <QuoteWizard mode="booking" />
      </section>
    </>
  );
}

export function ContactPage() {
  const { businessSettings, whatsappAdminPhone, services } = useSite();

  // Contact enquiry form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [suburb, setSuburb] = useState('Melbourne CBD');
  const [postcode, setPostcode] = useState('3000');
  const [message, setMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Client review submission state
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revSuburb, setRevSuburb] = useState('');
  const [revService, setRevService] = useState('');
  const [revText, setRevText] = useState('');
  const [revStatus, setRevStatus] = useState<string | null>(null);

  const waUrl = buildWhatsAppQuoteUrl(
    resolveWhatsAppPhone(whatsappAdminPhone, businessSettings?.officialPhone),
    {
      services: [],
    }
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccess(null);

    if (!fullName.trim()) return setContactError('Please enter your name.');
    const em = validateEmail(email);
    if (!em.valid) return setContactError(em.message || 'Valid email required.');
    const ph = validateAustralianPhone(phone);
    if (!ph.valid) return setContactError(ph.message || 'Valid Australian phone required.');
    const pc = validateMelbournePostcode(postcode);
    if (!pc.valid) return setContactError(pc.message || 'Valid Victorian postcode required.');
    if (!message.trim()) return setContactError('Please enter your message or enquiry details.');

    setSubmitting(true);
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          suburb: suburb.trim(),
          postcode: postcode.trim(),
          selectedServices: ['General / Partner Enquiry'],
          propertyCategory: 'residential',
          propertyType: 'other',
          bedrooms: 0,
          bathrooms: 0,
          preferredDate: tomorrow.toISOString().split('T')[0],
          preferredTime: 'Morning (08:00 - 11:30)',
          frequency: 'one-time',
          instructions: message.trim(),
          sourceChannel: 'contact_form',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data.error || 'Unable to send message.');
        return;
      }
      setContactSuccess(`Enquiry received (Reference: ${data.referenceCode}).`);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setContactError('Network error sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevStatus(null);
    try {
      const res = await fetch('/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: revName,
          customerRoleOrContext: revRole || 'Melbourne Customer',
          suburb: revSuburb,
          serviceSlug: revService,
          rating: 5,
          quoteText: revText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevStatus(data.error || 'Unable to submit review.');
        return;
      }
      setRevStatus(data.message);
      setRevName('');
      setRevRole('');
      setRevSuburb('');
      setRevText('');
    } catch {
      setRevStatus('Network error submitting review.');
    }
  };

  return (
    <>
      <SeoHead
        title="Contact ShineCraft Melbourne | Enquiries & Support"
        description="Contact ShineCraft in Melbourne for residential, commercial, or real estate cleaning quotations and partnership enquiries."
      />
      <section className="bg-brand text-[#F8FAFC] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-sm font-medium text-[#94E2E0]">
            Get in Touch · Melbourne
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Contact ShineCraft
          </h1>
          <p className="text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
            Reach our Melbourne coordination team for residential quotes, commercial contracts, or
            property management partnerships.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Business Contact Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/75 backdrop-blur-xl p-7 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_42px_-22px_rgba(16,29,50,0.14)] space-y-5">
              <h2 className="font-display text-xl font-bold text-brand">
                Melbourne Operations
              </h2>
              <div className="space-y-4 text-sm text-brand/80">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-brand">Service Region</p>
                    <p>
                      {businessSettings?.businessAddress?.trim() ||
                        'Melbourne & Surrounding Suburbs, Victoria, Australia'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-brand">Telephone</p>
                    {businessSettings?.officialPhone?.trim() ? (
                      <a
                        href={`tel:${businessSettings.officialPhone.replace(/\s+/g, '')}`}
                        onClick={() => trackEvent('phone_click', { location: 'contact_page' })}
                        className="hover:text-[#3B828C] tabular-nums"
                      >
                        {businessSettings.officialPhone}
                      </a>
                    ) : (
                      <p className="text-xs text-brand/65">
                        Request a callback via the enquiry form alongside.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-brand">Email</p>
                    {businessSettings?.businessEmail?.trim() ? (
                      <a
                        href={`mailto:${businessSettings.businessEmail}`}
                        className="hover:text-[#3B828C]"
                      >
                        {businessSettings.businessEmail}
                      </a>
                    ) : (
                      <p className="text-xs text-brand/65">
                        Direct messages answered promptly via the enquiry form.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#3B828C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-brand">Standard Hours (AEST/AEDT)</p>
                    <div className="text-xs space-y-1 mt-1 text-brand/75 tabular-nums">
                      {Object.entries(businessSettings?.openingHours || {}).map(([day, hrs]) => (
                        <div key={day} className="flex justify-between gap-6 capitalize">
                          <span>{day}</span>
                          <span>{hrs}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { source: 'contact_page' })}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-brand text-[#F8FAFC] text-sm font-semibold hover:bg-brand-surface transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[#94E2E0]" aria-hidden="true" />
                  <span>Open WhatsApp Chat</span>
                </a>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white/75 backdrop-blur-xl p-7 sm:p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_42px_-22px_rgba(16,29,50,0.14)]">
            <h2 className="font-display text-2xl font-bold text-brand mb-2">
              Send an Enquiry
            </h2>
            <p className="text-sm text-brand/70 mb-6">
              All submissions are stored securely and assigned an enquiry reference number.
            </p>

            {contactError && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{contactError}</span>
              </div>
            )}
            {contactSuccess && (
              <div className="mb-4 p-3.5 rounded-lg bg-[#3B828C]/10 border border-[#3B828C]/40 text-brand text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3B828C]" />
                <span>{contactSuccess}</span>
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-sm font-medium mb-1">
                    Full Name *
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-sm font-medium mb-1">
                    Australian Phone *
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0412 345 678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label htmlFor="c-postcode" className="block text-sm font-medium mb-1">
                    Postcode *
                  </label>
                  <input
                    id="c-postcode"
                    type="text"
                    maxLength={4}
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="c-suburb" className="block text-sm font-medium mb-1">
                    Melbourne Suburb *
                  </label>
                  <input
                    id="c-suburb"
                    type="text"
                    value={suburb}
                    onChange={(e) => setSuburb(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-email" className="block text-sm font-medium mb-1">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm"
                />
              </div>

              <div>
                <label htmlFor="c-message" className="block text-sm font-medium mb-1">
                  Message *
                </label>
                <textarea
                  id="c-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your cleaning requirements, commercial portfolio, or question."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold hover:bg-brand-deep disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        </div>

        {/* Client Review Submission Section */}
        <div
          id="leave-review"
          className="bg-white/75 backdrop-blur-xl p-7 sm:p-8 rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_16px_42px_-22px_rgba(16,29,50,0.14)] max-w-3xl"
        >
          <h2 className="font-display text-xl font-bold text-brand">
            Submit Genuine Client Feedback
          </h2>
          <p className="text-sm text-brand/70 mt-1 mb-5">
            Submitted reviews are verified by ShineCraft before being published on the website.
          </p>

          {revStatus && (
            <p className="mb-4 text-sm bg-[#F8FAFC] border border-[#3B828C]/40 px-4 py-3 rounded-lg text-brand">
              {revStatus}
            </p>
          )}

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Your full name *"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-brand"
              />
              <input
                type="text"
                placeholder="Context (e.g. Homeowner, Property Manager)"
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Melbourne suburb (e.g. Richmond) *"
                value={revSuburb}
                onChange={(e) => setRevSuburb(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-brand"
              />
              <select
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-brand"
              >
                <option value="">Select service (optional)</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.shortTitle}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Share your genuine experience with ShineCraft *"
              value={revText}
              onChange={(e) => setRevText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-brand"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-surface transition-colors cursor-pointer"
            >
              Submit Review for Verification
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
