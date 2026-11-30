export const SHINECRAFT_LOGO_PATH =
  '/assets/aistudio/6F3E2FA9-0B21-4E95-8449-AC5E605243A6_912f9f9f.png';
export const SHINECRAFT_LOGO_WEBP_PATH =
  '/assets/aistudio/6F3E2FA9-0B21-4E95-8449-AC5E605243A6_912f9f9f.webp';

interface ShineCraftLogoProps {
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ShineCraftLogo({
  variant = 'dark',
  showWordmark = true,
  size = 'md',
  className = '',
}: ShineCraftLogoProps) {
  const isLight = variant === 'light';

  const frameSizes = isLight
    ? {
        sm: 'h-12 w-[96px]',
        md: 'h-24 w-[196px]',
        lg: 'h-28 w-[224px]',
      }
    : {
        sm: 'h-9 w-[76px]',
        md: 'h-11 w-[94px]',
        lg: 'h-14 w-[118px]',
      };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 ${frameSizes[size]} ${
          isLight
            ? 'rounded-xl bg-brand-deep border border-white/10 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.65)]'
            : 'rounded-xl bg-brand-deep border border-brand/15 shadow-[0_6px_18px_-8px_rgba(16,29,50,0.4)]'
        }`}
      >
        <picture className="w-full h-full block">
          <source srcSet={SHINECRAFT_LOGO_WEBP_PATH} type="image/webp" />
          <img
            src={SHINECRAFT_LOGO_PATH}
            alt="ShineCraft — A Cleaner Space. A Brighter Life."
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover select-none ${
              isLight ? 'scale-[1.08]' : 'scale-[1.1]'
            }`}
          />
        </picture>
      </span>

      {!isLight && showWordmark && (
        <span
          className={`hidden sm:inline-block font-display font-semibold tracking-[-0.03em] leading-none text-brand ${textSizes[size]}`}
        >
          ShineCraft
        </span>
      )}
    </span>
  );
}
