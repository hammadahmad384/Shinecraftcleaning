import { useState } from 'react';
import { ShineCraftLogo } from './ShineCraftLogo';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand via-[#152540] to-brand-deep text-[#F8FAFC] p-6 text-center gap-3 ${className}`}
      >
        <ShineCraftLogo variant="light" size="sm" showWordmark={false} />
        <span className="text-xs font-medium text-[#CBD5E1] max-w-xs leading-relaxed">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
