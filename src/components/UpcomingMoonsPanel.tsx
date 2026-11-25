import { useMemo, useState } from 'react';
import { MOON_PHASES } from '../data/moonPhases';
import type { AppConfig } from '../types/lunar';
import {
  formatItalianDateShort,
  getUpcomingLunarEvents,
} from '../utils/lunarCalculations';
import { MoonMedallion } from './MoonMedallion';

interface UpcomingMoonsPanelProps {
  baseDate: Date;
  selectedDateISO: string;
  config: AppConfig;
  onSelectDate: (dateISO: string) => void;
}

export function UpcomingMoonsPanel({
  baseDate,
  selectedDateISO,
  config,
  onSelectDate,
}: UpcomingMoonsPanelProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'major'>('major');

  const events = useMemo(
    () => getUpcomingLunarEvents(baseDate, 8, filterMode === 'major'),
    [baseDate, filterMode]
  );

  return (
    <section
      id="previsioni"
      className="surface-panel p-5 sm:p-7 transition-colors duration-150"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Previsioni prossime lune
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            Prossimi passaggi astronomici e picchi di esposizione della riga
          </p>
        </div>

        {/* Interactive filter tabs */}
        <div
          className="inline-flex items-center p-1 gap-1"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderWidth: 'var(--surface-border-width)',
            borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
            borderColor: 'var(--border-hairline)',
            borderRadius: 'var(--surface-radius-sm)',
          }}
        >
          <button
            type="button"
            onClick={() => setFilterMode('major')}
            className="px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150"
            style={{
              backgroundColor:
                filterMode === 'major' ? 'var(--accent-primary)' : 'transparent',
              color:
                filterMode === 'major' ? 'var(--accent-text)' : 'var(--text-muted)',
              borderRadius: 'var(--surface-radius-sm)',
            }}
          >
            Fasi principali
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150"
            style={{
              backgroundColor:
                filterMode === 'all' ? 'var(--accent-primary)' : 'transparent',
              color:
                filterMode === 'all' ? 'var(--accent-text)' : 'var(--text-muted)',
              borderRadius: 'var(--surface-radius-sm)',
            }}
          >
            Tutte le 8 fasi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {events.map((event) => {
          const phaseDef = MOON_PHASES[event.phaseIndex];
          const phaseName =
            config.customPhases[phaseDef.key]?.name?.trim() || phaseDef.defaultName;
          const isSelected = event.dateISO === selectedDateISO;

          const countdownText =
            event.daysFromToday === 0
              ? 'Oggi'
              : event.daysFromToday === 1
              ? 'Domani'
              : `Tra ${event.daysFromToday} giorni`;

          return (
            <button
              key={event.id}
              type="button"
              onClick={() => onSelectDate(event.dateISO)}
              className="flex items-center gap-3.5 p-3.5 text-left cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: isSelected
                  ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-elevated))'
                  : 'var(--bg-elevated)',
                borderWidth: 'var(--surface-border-width)',
                borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-hairline)',
                borderRadius: 'var(--surface-radius-sm)',
              }}
            >
              <MoonMedallion
                phaseIndex={event.phaseIndex}
                size={46}
                ringStyle={config.borders.medallionRing}
                borderLineStyle={config.borders.style}
                label={phaseName}
                highlight={event.phaseIndex === 4 || isSelected}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-medium truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {phaseName}
                  </span>
                </div>

                <div
                  className="mt-1 flex items-center gap-1.5 text-xs font-mono-tabular"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>{formatItalianDateShort(event.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{event.timeStr}</span>
                </div>

                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <span style={{ color: 'var(--accent-primary)' }}>{countdownText}</span>
                  <span className="font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                    {event.rigaExposurePct}% riga
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
