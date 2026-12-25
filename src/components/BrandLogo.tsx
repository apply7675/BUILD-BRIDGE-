import React from 'react';
import { BUSINESS_NAME, BUSINESS_SHORT_NAME } from '../config/siteConfig';
import { useApp } from '../context/AppContext';

interface BrandLogoProps {
  theme?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  compactOnMobile?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'light',
  showWordmark = true,
  size = 'md',
  compactOnMobile = false,
}) => {
  const { siteSettings } = useApp();
  const customLogo = siteSettings?.logo_url?.trim();
  const rawBrand = siteSettings?.brand_name?.trim() || BUSINESS_NAME;
  // Treat legacy saved 'BuildBridge' default in database as our new rebranded name
  const effectiveBrand =
    rawBrand.toLowerCase() === 'buildbridge' || rawBrand.toLowerCase() === 'build bridge'
      ? BUSINESS_NAME
      : rawBrand;

  const isDefaultMnBrand =
    effectiveBrand.toUpperCase() === BUSINESS_NAME ||
    effectiveBrand.toUpperCase() === BUSINESS_SHORT_NAME;

  const iconSizeClass =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-12 w-12'
        : 'h-9 w-9 sm:h-10 sm:w-10';

  const logoSrc = customLogo || '/brand/mn-logo-square.png';

  return (
    <span className="inline-flex min-w-0 items-center gap-2 sm:gap-2.5 shrink-0">
      <img
        src={logoSrc}
        alt={effectiveBrand}
        referrerPolicy="no-referrer"
        className={`${iconSizeClass} shrink-0 rounded-xl object-cover ring-1 ring-[#C99A35]/45 bg-[#0B3D2E]`}
      />
      {showWordmark && (
        <span className="flex min-w-0 flex-col leading-none">
          {isDefaultMnBrand ? (
            <>
              <span
                className={`font-display font-extrabold tracking-tight truncate ${
                  size === 'sm'
                    ? 'text-xs sm:text-sm'
                    : size === 'lg'
                      ? 'text-lg sm:text-xl'
                      : 'text-[13px] sm:text-[15px]'
                }`}
              >
                <span className={theme === 'dark' ? 'text-[#F8F7F2]' : 'text-[#0B3D2E]'}>
                  M N{' '}
                </span>
                <span className={theme === 'dark' ? 'text-[#E3BE62]' : 'text-[#102A43]'}>
                  CONSTRUCTION
                </span>
              </span>
              <span
                className={`mt-0.5 font-semibold tracking-[0.12em] uppercase truncate ${
                  compactOnMobile ? 'text-[8.5px] sm:text-[9.5px]' : 'text-[9px] sm:text-[10px]'
                } ${theme === 'dark' ? 'text-[#CBD6D0]' : 'text-[#8A671F]'}`}
              >
                AND PAINT WORKS
              </span>
            </>
          ) : (
            <span
              className={`font-display font-bold tracking-tight truncate ${
                size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]'
              } ${theme === 'dark' ? 'text-[#F8F7F2]' : 'text-[#0B3D2E]'}`}
            >
              {effectiveBrand}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
