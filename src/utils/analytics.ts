declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const firedConversions = new Set<string>();

let runtimeAdsConfig: {
  conversionId?: string;
  quoteLabel?: string;
  bookingLabel?: string;
} = {};

export function initAnalytics(
  ga4MeasurementId?: string,
  googleAdsId?: string,
  googleAdsQuoteLabel?: string,
  googleAdsBookingLabel?: string
) {
  const gaId = ga4MeasurementId || import.meta.env.VITE_GA4_MEASUREMENT_ID;
  const adsId = googleAdsId || import.meta.env.VITE_GOOGLE_ADS_ID;
  runtimeAdsConfig = {
    conversionId: adsId,
    quoteLabel: googleAdsQuoteLabel || import.meta.env.VITE_GOOGLE_ADS_QUOTE_LABEL,
    bookingLabel: googleAdsBookingLabel || import.meta.env.VITE_GOOGLE_ADS_BOOKING_LABEL,
  };
  if (!gaId && !adsId) return;

  if (typeof window === 'undefined' || window.gtag) return;
  const primaryId = gaId || adsId;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  if (gaId) {
    window.gtag('config', gaId, { send_page_view: false });
  }
  if (adsId) {
    window.gtag('config', adsId);
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`;
  document.head.appendChild(script);
}

export type AnalyticsEventName =
  | 'page_view'
  | 'service_view'
  | 'quote_form_start'
  | 'quote_form_submit'
  | 'booking_request'
  | 'phone_click'
  | 'whatsapp_click'
  | 'voice_agent_start';

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean | undefined> = {},
  dedupeKey?: string
) {
  if (dedupeKey) {
    const key = `${eventName}:${dedupeKey}`;
    if (firedConversions.has(key)) return;
    firedConversions.add(key);
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

export function trackGoogleAdsConversion(
  conversionType: 'quote' | 'booking' | 'phone',
  referenceKey: string
) {
  const adsId = runtimeAdsConfig.conversionId || import.meta.env.VITE_GOOGLE_ADS_ID;
  const label =
    conversionType === 'quote'
      ? runtimeAdsConfig.quoteLabel || import.meta.env.VITE_GOOGLE_ADS_QUOTE_LABEL
      : conversionType === 'booking'
        ? runtimeAdsConfig.bookingLabel || import.meta.env.VITE_GOOGLE_ADS_BOOKING_LABEL
        : undefined;

  if (!adsId || !label) return;
  const key = `ads:${conversionType}:${referenceKey}`;
  if (firedConversions.has(key)) return;
  firedConversions.add(key);

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'conversion', {
      send_to: `${adsId}/${label}`,
      transaction_id: referenceKey,
    });
  }
}
