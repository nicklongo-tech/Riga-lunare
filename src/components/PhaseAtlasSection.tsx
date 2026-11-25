import { useMemo } from 'react';
import { MOON_PHASES } from '../data/moonPhases';
import type { AppConfig } from '../types/lunar';
import { formatItalianDateShort, getUpcomingLunarEvents } from '../utils/lunarCalculations';
import { MoonMedallion } from './MoonMedallion';

interface PhaseAtlasSectionProps {
  activePhaseIndex: number;
  baseDate: Date;
  config: AppConfig;
  onSelectDate: (dateISO: string) => void;
}

export function PhaseAtlasSection({
  activePhaseIndex,
  baseDate,
  config,
  onSelectDate,
}: PhaseAtlasSectionProps) {
  const nextOccurrenceByPhase = useMemo(() => {
    const events = getUpcomingLunarEvents(baseDate, 16, false);
    const map = new Map<number, (typeof events)[number]>();
    for (const ev of events) {
      if (!map.has(ev.phaseIndex)) {
        map.set(ev.phaseIndex, ev);
      }
    }
    return map;
  }, [baseDate]);

  return (
    <section
      id="atlante"
      className="surface-panel p-5 sm:p-7 transition-colors duration-150"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Atlante delle otto fasi
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            Le otto illustrazioni della riga della luna · Clicca una fase per raggiungere la sua prossima data
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {MOON_PHASES.map((phase) => {
          const isCurrent = phase.index === activePhaseIndex;
          const custom = config.customPhases[phase.key];
          const title = custom?.name?.trim() || phase.defaultName;
          const nextEv = nextOccurrenceByPhase.get(phase.index);

          return (
            <button
              key={phase.key}
              type="button"
              onClick={() => {
                if (nextEv) onSelectDate(nextEv.dateISO);
              }}
              className="flex flex-col items-center text-center p-4 cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: isCurrent
                  ? 'color-mix(in srgb, var(--accent-primary) 10%, var(--bg-elevated))'
                  : 'var(--bg-elevated)',
                borderWidth: 'var(--surface-border-width)',
                borderStyle: config.borders.style === 'none' ? 'solid' : config.borders.style,
                borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-hairline)',
                borderRadius: 'var(--surface-radius-sm)',
              }}
            >
              <MoonMedallion
                phaseIndex={phase.index}
                size={84}
                ringStyle={config.borders.medallionRing}
                borderLineStyle={config.borders.style}
                label={title}
                highlight={isCurrent}
              />

              <span
                className="mt-3.5 font-display text-lg font-semibold leading-tight"
                style={{ color: isCurrent ? 'var(--accent-primary)' : 'var(--text-primary)' }}
              >
                {title}
              </span>

              <span className="mt-1 text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                Riga {phase.rigaExposureRange}
              </span>

              {nextEv && (
                <span className="mt-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Prossima: {formatItalianDateShort(nextEv.date)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
