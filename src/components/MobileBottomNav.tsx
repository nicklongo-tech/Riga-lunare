import { useState } from 'react';
import { BookOpen, Calendar, Moon, Sparkles } from 'lucide-react';

type MobileSection = 'top' | 'calendario' | 'diario' | 'previsioni';

export function MobileBottomNav() {
  const [active, setActive] = useState<MobileSection>('top');

  const navigateTo = (section: MobileSection) => {
    setActive(section);
    const el = document.getElementById(section);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const items: { id: MobileSection; label: string; icon: typeof Moon }[] = [
    { id: 'top', label: 'Oggi', icon: Moon },
    { id: 'calendario', label: 'Calendario', icon: Calendar },
    { id: 'diario', label: 'Diario', icon: BookOpen },
    { id: 'previsioni', label: 'Lune', icon: Sparkles },
  ];

  return (
    <nav
      aria-label="Navigazione rapida mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md hairline-top pb-[env(safe-area-inset-bottom)]"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
      }}
    >
      <div className="grid grid-cols-4 h-14">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
              style={{
                color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
