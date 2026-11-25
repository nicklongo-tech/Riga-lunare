import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 left-4 right-4 sm:right-auto z-40 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium surface-panel"
      style={{
        color: 'var(--accent-primary)',
        borderColor: 'var(--accent-primary)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Modalità offline · Dati locali attivi</span>
    </div>
  );
}
