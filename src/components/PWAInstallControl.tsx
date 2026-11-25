import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallControlProps {
  variant?: 'banner' | 'button';
}

const DISMISS_STORAGE_KEY = 'riga-lunare-pwa-banner-dismissed';

export function PWAInstallControl({ variant = 'banner' }: PWAInstallControlProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled) {
    return null;
  }

  const handleInstallAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  const handleDismissBanner = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  const actionLabel = isInstallable
    ? 'Installa App'
    : isIOS
    ? 'Installa su iPhone'
    : isAndroid
    ? 'Installa su Android'
    : 'Installa su Telefono';

  const guideModal = showGuideModal && (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Istruzioni installazione su Android e iPhone"
    >
      <button
        type="button"
        aria-label="Chiudi finestra"
        onClick={() => setShowGuideModal(false)}
        className="fixed inset-0 bg-black/65 cursor-pointer"
      />
      <div
        className="relative z-10 w-full max-w-md surface-panel p-6 space-y-5"
        style={{ color: 'var(--text-primary)' }}
      >
        <div className="flex items-start justify-between gap-4 pb-4 hairline-bottom">
          <div>
            <h3 className="font-display text-2xl font-semibold">
              Installa Riga Lunare
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              Funziona come app nativa anche offline su iPhone e Android
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuideModal(false)}
            aria-label="Chiudi"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center surface-elevated cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="p-3.5 surface-elevated space-y-1.5">
            <p className="font-semibold flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
              <Share className="w-4 h-4" aria-hidden="true" />
              <span>Su iPhone e iPad (Safari)</span>
            </p>
            <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              <li>Apri l’app in Safari e tocca il pulsante <strong>Condividi</strong> in basso.</li>
              <li>Scorri verso il basso e seleziona <strong>Aggiungi alla schermata Home</strong>.</li>
              <li>Tocca <strong>Aggiungi</strong> in alto a destra.</li>
            </ol>
          </div>

          <div className="p-3.5 surface-elevated space-y-1.5">
            <p className="font-semibold flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>Su Android (Chrome)</span>
            </p>
            <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              <li>Apri il menu del browser <strong>⋮</strong> in alto a destra.</li>
              <li>Tocca <strong>Installa app</strong> oppure <strong>Aggiungi a schermata Home</strong>.</li>
              <li>Conferma per avere l’icona sul telefono.</li>
            </ol>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowGuideModal(false)}
          className="w-full min-h-[44px] text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-text)',
            borderRadius: 'var(--surface-radius-sm)',
          }}
        >
          Ho capito
        </button>
      </div>
    </div>
  );

  if (variant === 'button') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallAction}
          className="min-h-[40px] px-3.5 inline-flex items-center gap-2 text-xs font-medium surface-elevated cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
          style={{ color: 'var(--accent-primary)' }}
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{actionLabel}</span>
        </button>
        {guideModal}
      </>
    );
  }

  if (dismissed) {
    return guideModal || null;
  }

  return (
    <>
      <div className="surface-panel px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Smartphone
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
            Installa <strong>Riga Lunare</strong> su Android o iPhone per usarla a schermo intero e offline.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleInstallAction}
            className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-text)',
              borderRadius: 'var(--surface-radius-sm)',
            }}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
          <button
            type="button"
            onClick={handleDismissBanner}
            aria-label="Nascondi avviso installazione"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      {guideModal}
    </>
  );
}
