import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import {
  buildWhatsAppQuoteUrl,
  formatAud,
  resolveWhatsAppPhone,
  summarizeConfiguredPricingGuide,
  validateAustralianPhone,
  validateEmail,
  validateMelbournePostcode,
} from '../utils/validation';
import { trackEvent, trackGoogleAdsConversion } from '../utils/analytics';
import { WizardProgressBar } from './WizardProgressBar';

interface QuoteWizardProps {
  mode?: 'quote' | 'booking';
}

const ADDITIONAL_OPTIONS = [
  'Oven interior detailing',
  'Balcony / sliding glass doors',
  'Window tracks & sills',
  'Pet hair & odour attention',
  'Linen & presentation setup (host-supplied stock)',
  'Multi-property or recurring commercial enquiry',
];

export function QuoteWizard({ mode = 'quote' }: QuoteWizardProps) {
  const { services, locations, pricingRules, businessSettings, whatsappAdminPhone } = useSite();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [startedTracked, setStartedTracked] = useState(false);
  const wizardTopRef = useRef<HTMLDivElement | null>(null);

  // Step 1
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [otherServiceNote, setOtherServiceNote] = useState('');

  // Step 2
  const [propertyCategory, setPropertyCategory] = useState<'residential' | 'commercial'>('residential');
  const [propertyType, setPropertyType] = useState('house');
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [approxSizeSqm, setApproxSizeSqm] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState<string[]>([]);

  // Step 3
  const [postcode, setPostcode] = useState(searchParams.get('postcode') || '');
  const [suburb, setSuburb] = useState(searchParams.get('suburb') || '');
  const [streetAddress, setStreetAddress] = useState('');
  const [suburbHint, setSuburbHint] = useState<string | null>(null);

  // Step 4
  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);
  const [preferredDate, setPreferredDate] = useState(tomorrowIso);
  const [preferredTime, setPreferredTime] = useState('Morning (08:00 - 11:30)');
  const [frequency, setFrequency] = useState('one-time');

  // Step 5
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // honeypot

  // Submission state
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    notifications: { customerEmail: string; adminEmail: string; adminWhatsApp: string };
  } | null>(null);

  // Pre-select service from URL param
  useEffect(() => {
    const svcSlug = searchParams.get('service');
    if (svcSlug && services.length > 0 && selectedServices.length === 0) {
      const match = services.find((s) => s.slug === svcSlug || s.shortTitle === svcSlug);
      if (match) {
        setSelectedServices([match.title]);
        if (match.category === 'commercial') {
          setPropertyCategory('commercial');
          setPropertyType('office');
        }
      }
    }
  }, [searchParams, services, selectedServices.length]);

  const markStarted = () => {
    if (!startedTracked) {
      setStartedTracked(true);
      trackEvent('quote_form_start', { mode });
    }
  };

  const toggleService = (title: string) => {
    markStarted();
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const toggleAdditional = (opt: string) => {
    setAdditionalRequirements((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const handlePostcodeChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    setPostcode(digits);
    if (digits.length === 4) {
      const match = locations.find((l) => l.postcode === digits);
      if (match) {
        if (!suburb) setSuburb(match.suburb);
        setSuburbHint(`Matched Melbourne coverage: ${match.suburb} (${match.region})`);
      } else {
        const pc = validateMelbournePostcode(digits);
        setSuburbHint(pc.valid ? 'Victorian postcode accepted for quotation.' : pc.message || null);
      }
    } else {
      setSuburbHint(null);
    }
  };

  const matchingGuide = useMemo(() => {
    const relevantRules = pricingRules
      .filter((r) => {
        const svc = services.find((s) => s.id === r.serviceId);
        return svc && selectedServices.includes(svc.title);
      })
      .map((r) => ({
        serviceTitle: r.ruleName,
        guideFromAud: r.guideFromAud,
        guideToAud: r.guideToAud,
      }));
    return summarizeConfiguredPricingGuide(relevantRules);
  }, [pricingRules, services, selectedServices]);

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (targetStep === 1) {
      const total = selectedServices.length + (otherServiceNote.trim() ? 1 : 0);
      if (total === 0) {
        setError('Please select at least one cleaning service to continue.');
        return false;
      }
    }
    if (targetStep === 3) {
      const pc = validateMelbournePostcode(postcode);
      if (!pc.valid) {
        setError(pc.message || 'Valid Melbourne postcode required.');
        return false;
      }
      if (!suburb.trim()) {
        setError('Please enter your Melbourne suburb.');
        return false;
      }
    }
    if (targetStep === 4) {
      if (!preferredDate || !preferredTime) {
        setError('Please select your preferred date and time window.');
        return false;
      }
    }
    if (targetStep === 5) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      const em = validateEmail(email);
      if (!em.valid) {
        setError(em.message || 'Valid email required.');
        return false;
      }
      const ph = validateAustralianPhone(phone);
      if (!ph.valid) {
        setError(ph.message || 'Valid Australian phone required.');
        return false;
      }
    }
    return true;
  };

  const validateCurrentStep = (): boolean => validateStep(step);

  const navigateToStep = (targetStep: number) => {
    if (targetStep === step) return;
    if (targetStep > step && !validateCurrentStep()) {
      return;
    }
    setError(null);
    setStep(targetStep);
    setMaxReachedStep((prev) => Math.max(prev, targetStep));
    wizardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      const nextStep = Math.min(6, step + 1);
      setStep(nextStep);
      setMaxReachedStep((prev) => Math.max(prev, nextStep));
      wizardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const stepSummaries = useMemo<Partial<Record<number, string>>>(() => {
    const svcCount = selectedServices.length + (otherServiceNote.trim() ? 1 : 0);
    const summaries: Partial<Record<number, string>> = {};
    if (svcCount > 0) {
      summaries[1] = svcCount === 1 ? selectedServices[0] || 'Custom service' : `${svcCount} services`;
    }
    if (maxReachedStep >= 2) {
      summaries[2] = `${bedrooms} bed · ${bathrooms} bath`;
    }
    if (suburb.trim() && postcode.trim()) {
      summaries[3] = `${suburb.trim()} ${postcode.trim()}`;
    }
    if (maxReachedStep >= 4 && preferredDate) {
      summaries[4] = `${preferredDate} · ${frequency}`;
    }
    if (fullName.trim()) {
      summaries[5] = fullName.trim().split(/\s+/)[0];
    }
    return summaries;
  }, [
    selectedServices,
    otherServiceNote,
    maxReachedStep,
    bedrooms,
    bathrooms,
    suburb,
    postcode,
    preferredDate,
    frequency,
    fullName,
  ]);

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;
    setSubmitting(true);
    setError(null);

    const servicesList = [
      ...selectedServices,
      ...(otherServiceNote.trim() ? [`Other: ${otherServiceNote.trim()}`] : []),
    ];

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedServices: servicesList,
          propertyCategory,
          propertyType,
          bedrooms,
          bathrooms,
          approxSizeSqm: approxSizeSqm ? Number(approxSizeSqm) : null,
          additionalRequirements,
          postcode: postcode.trim(),
          suburb: suburb.trim(),
          streetAddress: streetAddress.trim(),
          preferredDate,
          preferredTime,
          frequency,
          instructions: instructions.trim(),
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          sourceChannel: mode === 'booking' ? 'web_booking' : 'web_quote',
          websiteUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit quotation request.');
        return;
      }

      setConfirmation({
        referenceCode: data.referenceCode,
        notifications: data.notifications,
      });

      trackEvent(
        mode === 'booking' ? 'booking_request' : 'quote_form_submit',
        {
          reference_code: data.referenceCode,
          suburb: suburb.trim(),
          property_category: propertyCategory,
        },
        data.referenceCode
      );
      trackGoogleAdsConversion(mode === 'booking' ? 'booking' : 'quote', data.referenceCode);
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const waUrl = buildWhatsAppQuoteUrl(
      resolveWhatsAppPhone(whatsappAdminPhone, businessSettings?.officialPhone),
      {
        services: selectedServices,
        suburb,
        postcode,
        propertyType,
        preferredDate,
      }
    );

    return (
      <div
        data-testid="quote-confirmation"
        className="bg-white/78 backdrop-blur-2xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.08] shadow-[0_24px_60px_-24px_rgba(16,29,50,0.2)] overflow-hidden"
      >
        <WizardProgressBar
          mode={mode}
          currentStep={6}
          maxReachedStep={6}
          isCompleted={true}
          stepSummaries={stepSummaries}
        />
        <div className="p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#3B828C]/15 text-brand flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-[#3B828C]" aria-hidden="true" />
            </div>
          <div>
            <p className="text-xs font-semibold text-[#3B828C]">
              {mode === 'booking' ? 'Booking Request Received' : 'Quotation Request Received'}
            </p>
            <h2 className="font-display text-2xl font-bold text-brand mt-1">
              Thank you, {fullName}. Your {mode === 'booking' ? 'booking request' : 'enquiry'} is logged.
            </h2>
            <p className="text-sm text-brand/75 mt-2">
              Reference number:{' '}
              <strong className="font-mono-tabular text-brand">
                {confirmation.referenceCode}
              </strong>
            </p>
          </div>
        </div>

        <div className="bg-[#F5F8FA] rounded-xl p-5 border border-[#B6C5D2]/35 space-y-2 text-sm text-brand/85">
          <p>
            <strong>Next steps:</strong> All ShineCraft requests are reviewed individually as
            quotation requests before availability is confirmed by our Melbourne coordinator.
          </p>
          <p className="text-xs text-brand/65">
            Email notification status:{' '}
            {confirmation.notifications.customerEmail === 'sent'
              ? 'Confirmation email dispatched.'
              : 'Saved in ShineCraft system (external email provider awaiting configuration).'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/services"
            className="px-5 py-2.5 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold hover:bg-brand-deep transition-colors"
          >
            Browse All Services
          </Link>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { source: 'quote_confirmation' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-brand/20 text-sm font-semibold text-brand hover:border-[#3B828C] transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
              <span>Follow up via WhatsApp</span>
            </a>
          )}
        </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wizardTopRef}
      className="bg-white/78 backdrop-blur-2xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.08] shadow-[0_24px_60px_-24px_rgba(16,29,50,0.2)] overflow-hidden"
    >
      <WizardProgressBar
        mode={mode}
        currentStep={step}
        maxReachedStep={maxReachedStep}
        stepSummaries={stepSummaries}
        onStepSelect={navigateToStep}
      />

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1 — SERVICE SELECTION */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                1. Choose Your Cleaning Services
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                Select one or more Melbourne cleaning solutions for your quotation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {services.map((svc) => {
                const checked = selectedServices.includes(svc.title);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.title)}
                    aria-pressed={checked}
                    className={`text-left p-4 rounded-xl border backdrop-blur-sm transition-all cursor-pointer ${
                      checked
                        ? 'border-brand bg-brand/[0.07] text-brand shadow-sm'
                        : 'border-[#CBD5E1]/75 bg-white/60 text-brand/85 hover:bg-white/90 hover:border-brand/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">{svc.shortTitle}</span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                          checked
                            ? 'bg-brand border-brand text-white font-bold'
                            : 'border-[#B6C5D2] bg-white'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </span>
                    </div>
                    <p className="text-xs text-brand/65 mt-1 capitalize">{svc.category}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="other-service-note"
                className="block text-sm font-medium text-brand mb-1.5"
              >
                Other cleaning request (optional)
              </label>
              <input
                id="other-service-note"
                type="text"
                value={otherServiceNote}
                onChange={(e) => {
                  markStarted();
                  setOtherServiceNote(e.target.value);
                }}
                placeholder="e.g. Balcony pressure rinse, builder dust wipe-down"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>
        )}

        {/* STEP 2 — PROPERTY DETAILS */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                2. Property Details
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                Tell us about the property so we can prepare an accurate quotation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm font-medium text-brand mb-2">
                  Property Category
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['residential', 'commercial'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPropertyCategory(cat)}
                      className={`py-2.5 px-4 rounded-lg text-sm font-semibold capitalize border cursor-pointer transition-colors ${
                        propertyCategory === cat
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#F5F8FA] text-brand border-[#B6C5D2]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="property-type"
                  className="block text-sm font-medium text-brand mb-2"
                >
                  Property Type
                </label>
                <select
                  id="property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm bg-white focus:outline-none focus:border-brand"
                >
                  <option value="house">House / Townhouse</option>
                  <option value="apartment">Apartment / Unit</option>
                  <option value="office">Office / Suite</option>
                  <option value="retail">Retail / Showroom</option>
                  <option value="other">Other Property</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="bedrooms-input"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  {propertyCategory === 'commercial' ? 'Rooms / Zones' : 'Bedrooms'}
                </label>
                <input
                  id="bedrooms-input"
                  type="number"
                  min={0}
                  max={30}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="bathrooms-input"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  {propertyCategory === 'commercial' ? 'Washrooms' : 'Bathrooms'}
                </label>
                <input
                  id="bathrooms-input"
                  type="number"
                  min={0}
                  max={30}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="sqm-input"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Approx. Size (sqm)
                </label>
                <input
                  id="sqm-input"
                  type="number"
                  min={10}
                  placeholder="Optional"
                  value={approxSizeSqm}
                  onChange={(e) => setApproxSizeSqm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-brand mb-2">
                Additional Requirements (optional)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADDITIONAL_OPTIONS.map((opt) => {
                  const active = additionalRequirements.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleAdditional(opt)}
                      aria-pressed={active}
                      className={`text-left px-3.5 py-2.5 rounded-lg border backdrop-blur-sm text-xs font-medium cursor-pointer transition-all ${
                        active
                          ? 'bg-brand/[0.07] border-brand text-brand'
                          : 'bg-white/60 border-[#CBD5E1]/70 text-brand/80 hover:bg-white/90 hover:border-brand/30'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — LOCATION */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                3. Melbourne Property Location
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                Enter your Victorian postcode and suburb to verify ShineCraft coverage.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quote-postcode"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Australian Postcode *
                </label>
                <input
                  id="quote-postcode"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={postcode}
                  onChange={(e) => handlePostcodeChange(e.target.value)}
                  placeholder="e.g. 3000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
                {suburbHint && (
                  <p className="text-xs text-brand/75 mt-1.5">{suburbHint}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-suburb"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Suburb *
                </label>
                <input
                  id="quote-suburb"
                  type="text"
                  list="melbourne-suburbs-datalist"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  placeholder="e.g. Melbourne CBD, Southbank, Richmond"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
                />
                <datalist id="melbourne-suburbs-datalist">
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.suburb} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-address"
                className="block text-sm font-medium text-brand mb-1.5"
              >
                Street Address (required if requesting confirmed site quote)
              </label>
              <input
                id="quote-address"
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Unit / Street number and street name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>
        )}

        {/* STEP 4 — APPOINTMENT PREFERENCE */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                4. Preferred Schedule & Frequency
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                Let us know when you would prefer cleaning. Exact slot availability is confirmed
                after quotation review.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="preferred-date"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Preferred Date *
                </label>
                <input
                  id="preferred-date"
                  type="date"
                  min={tomorrowIso}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="preferred-time"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Preferred Time Window *
                </label>
                <select
                  id="preferred-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm bg-white focus:outline-none focus:border-brand"
                >
                  <option value="Morning (08:00 - 11:30)">Morning (08:00 - 11:30)</option>
                  <option value="Midday (11:30 - 14:30)">Midday (11:30 - 14:30)</option>
                  <option value="Afternoon (14:30 - 17:30)">Afternoon (14:30 - 17:30)</option>
                  <option value="After-Hours Commercial">After-Hours Commercial</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-brand mb-2">
                Service Frequency
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { value: 'one-time', label: 'One-Time' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'fortnightly', label: 'Fortnightly' },
                  { value: 'monthly', label: 'Monthly' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFrequency(opt.value)}
                    className={`py-2.5 px-3 rounded-lg text-sm font-semibold border cursor-pointer transition-colors ${
                      frequency === opt.value
                        ? 'bg-brand text-white border-brand'
                        : 'bg-[#F5F8FA] text-brand border-[#B6C5D2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5 — CUSTOMER INFORMATION */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                5. Your Contact Details
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                We use these details strictly to prepare and send your ShineCraft quotation.
              </p>
            </div>

            {/* Honeypot hidden field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-hp">Website</label>
              <input
                id="website-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-sm font-medium text-brand mb-1.5"
                >
                  Australian Phone Number *
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0412 345 678"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm tabular-nums focus:outline-none focus:border-brand"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="customer-email"
                className="block text-sm font-medium text-brand mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="customer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com.au"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label
                htmlFor="customer-instructions"
                className="block text-sm font-medium text-brand mb-1.5"
              >
                Additional Instructions / Access Notes (optional)
              </label>
              <textarea
                id="customer-instructions"
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Parking notes, lift access, stain details, or key collection info"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#B6C5D2] text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>
        )}

        {/* STEP 6 — REVIEW */}
        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-brand">
                {mode === 'booking'
                  ? '6. Review & Confirm Booking Request'
                  : '6. Review & Submit Quotation Request'}
              </h2>
              <p className="text-sm text-brand/70 mt-1">
                Confirm your details below or click Edit on any section. No payment is taken online;
                our Melbourne team confirms availability and your written AUD quotation.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-md rounded-xl border border-[#CBD5E1]/70 divide-y divide-[#CBD5E1]/60 text-sm">
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-brand/65">Selected Services</span>
                  <button
                    type="button"
                    onClick={() => navigateToStep(1)}
                    className="text-xs font-semibold text-[#3B828C] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <span className="font-semibold text-right text-brand">
                  {[
                    ...selectedServices,
                    ...(otherServiceNote.trim() ? [`Other: ${otherServiceNote.trim()}`] : []),
                  ].join(', ')}
                </span>
              </div>
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-brand/65">Property</span>
                  <button
                    type="button"
                    onClick={() => navigateToStep(2)}
                    className="text-xs font-semibold text-[#3B828C] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <span className="font-medium text-right text-brand capitalize">
                  {propertyCategory} · {propertyType} ({bedrooms} bed / {bathrooms} bath
                  {approxSizeSqm ? ` · ${approxSizeSqm} sqm` : ''})
                </span>
              </div>
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-brand/65">Location</span>
                  <button
                    type="button"
                    onClick={() => navigateToStep(3)}
                    className="text-xs font-semibold text-[#3B828C] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <span className="font-medium text-right text-brand">
                  {streetAddress ? `${streetAddress}, ` : ''}
                  {suburb} VIC {postcode}
                </span>
              </div>
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-brand/65">Preferred Schedule</span>
                  <button
                    type="button"
                    onClick={() => navigateToStep(4)}
                    className="text-xs font-semibold text-[#3B828C] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <span className="font-medium text-right text-brand capitalize">
                  {preferredDate} · {preferredTime} ({frequency})
                </span>
              </div>
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-brand/65">Contact</span>
                  <button
                    type="button"
                    onClick={() => navigateToStep(5)}
                    className="text-xs font-semibold text-[#3B828C] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <span className="font-medium text-right text-brand">
                  {fullName} · {phone} · {email}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-brand/65">Pricing Basis</span>
                <span className="font-semibold text-right text-brand tabular-nums">
                  {matchingGuide.hasConfiguredPrices
                    ? `Guide ${formatAud(matchingGuide.minTotal)} – ${formatAud(matchingGuide.maxTotal)} (confirmed in written quote)`
                    : 'Custom Written Quotation (AUD)'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="pt-4 border-t border-[#B6C5D2]/30 flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => Math.max(1, s - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#B6C5D2] text-sm font-semibold text-brand hover:bg-[#F5F8FA] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <span />
          )}

          {step < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold hover:bg-brand-deep transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-surface disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Submitting Request...'
                  : mode === 'booking'
                    ? 'Request Booking Confirmation'
                    : 'Submit Quotation Request'}
              </span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
