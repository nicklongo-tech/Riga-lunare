import { SlidersHorizontal } from 'lucide-react';

interface TopBarProps {
  onOpenCustomizer: () => void;
}

export function TopBar({ onOpenCustomizer }: TopBarProps) {
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md hairline-bottom"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2"
          style={{ color: 'var(--text-primary)' }}
        >
          Riga Lunare
        </a>

        <nav
          aria-label="Navigazione principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          <a
            href="#calendario"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Calendario
          </a>
          <a
            href="#diario"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Diario
          </a>
          <a
            href="#previsioni"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Previsioni
          </a>
          <a
            href="#notifiche"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Notifiche
          </a>
          <a
            href="#atlante"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Atlante
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-text)',
              borderRadius: 'var(--surface-radius-sm)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personalizza</span>
          </button>
        </div>
      </div>
    </header>
  );
}
