import React from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useApp();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="print-hide fixed bottom-20 left-4 z-40 flex max-w-xs items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 shadow-sm md:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
      <span>{t.pwa.offlineBanner}</span>
    </div>
  );
};
