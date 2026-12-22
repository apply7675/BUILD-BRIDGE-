import React from 'react';
import { useApp } from '../context/AppContext';

interface BrandLogoProps {
  theme?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'light',
  showWordmark = true,
  size = 'md',
}) => {
  const { siteSettings } = useApp();
  const customLogo = siteSettings?.logo_url?.trim();
  const brandLabel = siteSettings?.brand_name?.trim() || 'BuildBridge';

  const iconSizeClass =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const textSizeClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[1.15rem]';

  const isBuildBridge = brandLabel.toLowerCase() === 'buildbridge';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {customLogo ? (
        <img
          src={customLogo}
          alt={brandLabel}
          referrerPolicy="no-referrer"
          className={`${iconSizeClass} shrink-0 rounded-xl object-cover ring-1 ring-[#C99A35]/40`}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={`${iconSizeClass} shrink-0`}
        >
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="61"
            rx="15"
            fill="#0B3D2E"
            stroke="#C99A35"
            strokeWidth="2.4"
          />
          {/* Skyline towers */}
          <rect
            x="14"
            y="21"
            width="6"
            height="14"
            rx="1"
            fill="#F8F7F2"
            fillOpacity="0.9"
          />
          <path d="M22 33V15L29 12V30" fill="#F8F7F2" />
          <path d="M29 12L34 15V29" fill="#C99A35" />
          <path d="M36 30V18L42 21V33" fill="#F8F7F2" fillOpacity="0.9" />
          <path d="M44 35V24L50 27V37" fill="#C99A35" />
          {/* Pitched roofline & 2x2 gold window */}
          <path
            d="M16 40L32 27L48 40"
            stroke="#F8F7F2"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="29" y="33.5" width="2.4" height="2.4" rx="0.4" fill="#C99A35" />
          <rect x="32.6" y="33.5" width="2.4" height="2.4" rx="0.4" fill="#C99A35" />
          <rect x="29" y="37" width="2.4" height="2.4" rx="0.4" fill="#C99A35" />
          <rect x="32.6" y="37" width="2.4" height="2.4" rx="0.4" fill="#C99A35" />
          {/* Architectural bridge arch & piers */}
          <path
            d="M9 48C22 40 42 40 55 48"
            stroke="#C99A35"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M15 51.5C25 45.5 39 45.5 49 51.5"
            stroke="#F8F7F2"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="25"
            y1="47.5"
            x2="25"
            y2="53.5"
            stroke="#C99A35"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="32"
            y1="46.5"
            x2="32"
            y2="53.5"
            stroke="#C99A35"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="39"
            y1="47.5"
            x2="39"
            y2="53.5"
            stroke="#C99A35"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
      {showWordmark && (
        <span className={`font-display font-bold tracking-tight ${textSizeClass}`}>
          {isBuildBridge ? (
            <>
              <span className={theme === 'dark' ? 'text-[#F8F7F2]' : 'text-[#0B3D2E]'}>
                Build
              </span>
              <span className="text-[#C99A35]">Bridge</span>
            </>
          ) : (
            <span className={theme === 'dark' ? 'text-[#F8F7F2]' : 'text-[#0B3D2E]'}>
              {brandLabel}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
