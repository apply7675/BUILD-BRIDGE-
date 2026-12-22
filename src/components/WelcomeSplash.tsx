import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export const WelcomeSplash: React.FC = () => {
  const { showWelcome, dismissWelcome, t, lang, setLang } = useApp();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!showWelcome) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissWelcome();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showWelcome, dismissWelcome]);

  if (!showWelcome) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-splash-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/75 p-4 backdrop-blur-sm"
    >
      <div
        className={`relative w-full max-w-lg rounded-2xl border border-[#D8D3C8] bg-[#F7F5F0] p-6 shadow-2xl sm:p-8 ${
          prefersReducedMotion ? '' : 'animate-bb-fade-up'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className={prefersReducedMotion ? '' : 'animate-bb-mark'}>
            <BrandLogo size="lg" />
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={t.langLabel}
              className="inline-flex rounded-lg border border-[#D8D3C8] bg-white p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                  lang === 'hi'
                    ? 'bg-[#1F4D3A] text-[#F7F5F0]'
                    : 'text-[#5F5D57] hover:text-[#1C1B18]'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#1F4D3A] text-[#F7F5F0]'
                    : 'text-[#5F5D57] hover:text-[#1C1B18]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={dismissWelcome}
              aria-label={t.welcome.skipBtn}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E0D8] bg-white text-[#5F5D57] hover:bg-[#EDEAE2] hover:text-[#1C1B18]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium text-[#1F4D3A]">{t.welcome.badge}</p>
          <h2
            id="welcome-splash-title"
            className="mt-1.5 font-display text-2xl font-bold leading-snug tracking-tight text-[#1C1B18]"
          >
            {t.welcome.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5F5D57]">
            {t.welcome.subtitle}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-[#E4E0D8] bg-[#EDEAE2] px-4 py-3 text-xs leading-relaxed text-[#5F5D57]">
          {t.welcome.note}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={dismissWelcome}
            className="text-xs font-medium text-[#5F5D57] underline underline-offset-4 hover:text-[#1C1B18] whitespace-nowrap"
          >
            {t.welcome.skipBtn}
          </button>
          <button
            type="button"
            onClick={dismissWelcome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-medium text-[#F7F5F0] transition-colors hover:bg-[#16382A] whitespace-nowrap"
          >
            {t.welcome.continueBtn}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
