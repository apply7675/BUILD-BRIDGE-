import React from 'react';
import { AlertOctagon, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SupabaseSetupNoticeProps {
  compact?: boolean;
  className?: string;
}

/**
 * Renders either:
 * - A clear configuration error when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are present but invalid
 * - Or the Demo/Link-Only fallback notice ONLY when both public settings are genuinely missing.
 */
export const SupabaseSetupNotice: React.FC<SupabaseSetupNoticeProps> = ({
  compact = false,
  className = '',
}) => {
  const { lang, ta, supabaseConfigStatus, supabaseConfigError } = useApp();

  if (supabaseConfigStatus === 'configured') return null;

  if (supabaseConfigStatus === 'invalid' && supabaseConfigError) {
    return (
      <div
        role="alert"
        className={`rounded-2xl border border-red-300 bg-red-50 text-red-950 ${
          compact ? 'p-4 text-xs' : 'p-5 text-sm'
        } ${className}`}
      >
        <div className="flex items-start gap-3">
          <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {lang === 'hi'
                ? 'Supabase कॉन्फ़िगरेशन त्रुटि (अमान्य सेटिंग्स)'
                : 'Supabase Configuration Error (Invalid Settings)'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-900">
              {supabaseConfigError[lang]}
            </p>
            <p className="mt-1.5 text-[11px] text-red-800">
              {lang === 'hi'
                ? 'केवल VITE_SUPABASE_URL और पब्लिक VITE_SUPABASE_ANON_KEY (sb_publishable_ या anon कुंजी) सेट करें और प्रिव्यू रीलोड करें।'
                : 'Set VITE_SUPABASE_URL and your public VITE_SUPABASE_ANON_KEY (sb_publishable_ or anon key), then reload the preview.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`rounded-2xl border border-amber-300 bg-amber-50 text-amber-950 ${
        compact ? 'p-4 text-xs' : 'p-5 text-sm'
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-semibold">{ta.setupBanner.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            {ta.setupBanner.body}
          </p>
        </div>
      </div>
    </div>
  );
};
