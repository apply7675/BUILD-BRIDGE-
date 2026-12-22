import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'panel' }> = ({
  variant = 'compact',
}) => {
  const { lang, t } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && variant === 'compact') {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1F4D3A] bg-[#1F4D3A] px-3.5 py-2 text-xs font-medium text-[#F7F5F0] transition-colors hover:bg-[#16382A] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {t.pwa.installBtn}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1B18] transition-colors hover:bg-[#EDEAE2] whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#1F4D3A]" aria-hidden="true" />
          {isIOS ? t.pwa.guideIosBtn : t.pwa.guideBtn}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E4E0D8] bg-[#F7F5F0] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-semibold text-[#1C1B18]"
                >
                  {t.pwa.modalTitle}
                </h3>
                <p className="mt-1 text-sm text-[#5F5D57]">{t.pwa.modalDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.pwa.doneBtn}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#5F5D57] hover:bg-[#EDEAE2] hover:text-[#1C1B18]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#1C1B18]">
              <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
                <p className="font-semibold">{t.pwa.androidTitle}</p>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-[#5F5D57]">
                  {t.pwa.androidSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
                <p className="font-semibold">{t.pwa.iosTitle}</p>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-[#5F5D57]">
                  {t.pwa.iosSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
                <p className="font-semibold">{t.pwa.desktopTitle}</p>
                <p className="mt-1 text-xs text-[#5F5D57]">{t.pwa.desktopDesc}</p>
              </div>

              <p className="rounded-lg border border-[#E4E0D8] bg-[#EDEAE2] px-3 py-2 text-xs text-[#5F5D57]">
                {lang === 'hi'
                  ? 'यह केवल वेबसाइट (PWA) को होम स्क्रीन पर जोड़ता है — कोई APK डाउनलोड नहीं है। अलग Play Store / App Store ऐप पब्लिश करने की प्रक्रिया अलग है।'
                  : 'This adds the website (PWA) to your home screen where supported—not an APK download. Publishing a separate Android/iOS store app is a different process.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-lg bg-[#1F4D3A] py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-[#16382A]"
            >
              {t.pwa.doneBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
