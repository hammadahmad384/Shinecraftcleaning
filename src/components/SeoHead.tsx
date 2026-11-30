import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../utils/analytics';
import { resolveSeoCanonicalUrl, resolveSeoImageUrl } from '../utils/seoHelpers';

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  ogType?: 'website' | 'article' | 'product';
  keywords?: string;
  schemaData?: Record<string, unknown> | Array<Record<string, unknown>>;
  noIndex?: boolean;
}

export function SeoHead({
  title,
  description,
  image,
  imageAlt,
  ogType = 'website',
  keywords,
  schemaData,
  noIndex = false,
}: SeoHeadProps) {
  const location = useLocation();
  const { integrations } = useSite();
  const verificationMeta =
    integrations?.search_console?.isEnabled
      ? (integrations.search_console.publicConfig?.verificationMeta || '').trim()
      : '';

  const canonicalUrl = resolveSeoCanonicalUrl(location.pathname);
  const resolvedImageUrl = resolveSeoImageUrl(image);
  const resolvedImageAlt = imageAlt || `${title} — ShineCraft Melbourne`;

  useEffect(() => {
    document.head
      .querySelectorAll('meta[data-rh="true"]')
      .forEach((el) => el.remove());

    trackEvent('page_view', {
      page_title: title,
      page_path: location.pathname,
    });
  }, [title, location.pathname]);

  return (
    <Helmet prioritizeSeoTags>
      <html lang="en-AU" />
      <title>{title}</title>
      <link rel="canonical" href={canonicalUrl} />
      <meta name="description" content={description} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      <meta
        name="robots"
        content={noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}
      />

      {/* OpenGraph social sharing metadata */}
      <meta property="og:type" content={ogType} />
      <meta property="og:locale" content="en_AU" />
      <meta property="og:site_name" content="ShineCraft" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedImageUrl} />
      <meta property="og:image:alt" content={resolvedImageAlt} />

      {/* Twitter / X social sharing metadata */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImageUrl} />
      <meta name="twitter:image:alt" content={resolvedImageAlt} />

      {verificationMeta ? (
        <meta name="google-site-verification" content={verificationMeta} />
      ) : null}

      {schemaData ? (
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      ) : null}
    </Helmet>
  );
}
