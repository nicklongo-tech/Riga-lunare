import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { MOON_PHASES } from '../data/moonPhases';
import type { AppConfig, LunarDayData, MoonHorizonTimes, UserLocation } from '../types/lunar';
import { formatItalianDateLong } from '../utils/lunarCalculations';
import { MoonMedallion } from './MoonMedallion';

interface ActiveDayHeroProps {
  lunar: LunarDayData;
  isToday: boolean;
  config: AppConfig;
  location: UserLocation | null;
  horizonTimes: MoonHorizonTimes | null;
  onShiftDay: (delta: number) => void;
  onGoToday: () => void;
  onFocusJournal: () => void;
}

export function ActiveDayHero({
  lunar,
  isToday,
  config,
  location,
  horizonTimes,
  onShiftDay,
  onGoToday,
  onFocusJournal,
}: ActiveDayHeroProps) {
  const phaseDef = MOON_PHASES[lunar.phaseIndex];
  const customOverride = config.customPhases[phaseDef.key];
  const phaseName = customOverride?.name?.trim() || phaseDef.defaultName;
  const phaseDescription = customOverride?.description?.trim() || phaseDef.ironicDescription;

  const formattedDate = formatItalianDateLong(lunar.date);
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  return (
    <section
      id="top"
      className="surface-panel p-6 sm:p-8 lg:p-10 transition-colors duration-150"
    >
      {/* Quiet date metadata & quick day stepping */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 hairline-bottom">
        <div
          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {isToday ? 'Oggi' : 'Data selezionata'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{capitalizedDate}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            Giorno {lunar.cycleAgeDays.toFixed(1)} / 29.5
          </span>
          {lunar.exactMilestone && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: 'var(--accent-primary)' }}>
                Culmine esatto alle {lunar.exactMilestone.timeStr}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShiftDay(-1)}
            aria-label="Giorno precedente"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center surface-elevated cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          {!isToday && (
            <button
              type="button"
              onClick={onGoToday}
              className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium surface-elevated cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
              style={{ color: 'var(--accent-primary)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Torna a Oggi</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onShiftDay(1)}
            aria-label="Giorno successivo"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center surface-elevated cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 2-column split: Medallion focal anchor + Riga della Luna details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Focal moon medallion & cycle progress */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <MoonMedallion
            phaseIndex={lunar.phaseIndex}
            size={210}
            ringStyle={config.borders.medallionRing}
            borderLineStyle={config.borders.style}
            label={phaseName}
            highlight
          />

          <div className="mt-6 w-full max-w-xs">
            <div className="flex items-center justify-between text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              <span>Esposizione della riga</span>
              <span className="font-mono-tabular font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {lunar.rigaExposurePct}%
              </span>
            </div>
            <div
              className="w-full h-1.5 overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderRadius: 'var(--surface-radius-sm)',
              }}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${lunar.rigaExposurePct}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>
            <p className="mt-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              {phaseDef.astronomicalName} · {lunar.isWaxing ? 'Fase crescente' : 'Fase calante'}
            </p>
          </div>
        </div>

        {/* Right: Headline, narrative, and structured Riga della Luna parameters */}
        <div className="lg:col-span-7 flex flex-col">
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight"
            style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
          >
            {phaseName}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base" style={{ color: 'var(--accent-primary)' }}>
            {phaseDef.subtitle}
          </p>

          <p
            className="mt-5 text-sm sm:text-base leading-relaxed max-w-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {phaseDescription}
          </p>

          {/* 4-cell tabular spec grid (hairline separated, no nested pill clutter) */}
          <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 hairline-top">
            <div>
              <dt className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Illuminazione
              </dt>
              <dd className="mt-1 text-lg font-semibold font-mono-tabular" style={{ color: 'var(--text-primary)' }}>
                {lunar.illuminationPct}%
              </dd>
            </div>

            <div>
              <dt className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Fascia Riga
              </dt>
              <dd className="mt-1 text-lg font-semibold font-mono-tabular" style={{ color: 'var(--accent-primary)' }}>
                {phaseDef.rigaExposureRange}
              </dd>
            </div>

            <div>
              <dt className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Margine Maglia
              </dt>
              <dd className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {phaseDef.shirtMargin}
              </dd>
            </div>

            <div>
              <dt className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Tensione Cintura
              </dt>
              <dd className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {phaseDef.beltTension}
              </dd>
            </div>
          </dl>

          {/* Detailed Riga telemetry & daily operational advice */}
          <div className="mt-6 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 hairline-top">
            <div>
              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                Stato cintura e denim · {phaseDef.denimHeight}
              </span>
              <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {phaseDef.postureAlert}
              </p>
            </div>

            <div className="flex flex-col justify-between items-start sm:items-end gap-3">
              <p className="text-xs sm:text-right leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {phaseDef.celestialAdvice}
              </p>
              <button
                type="button"
                onClick={onFocusJournal}
                className="text-xs font-semibold underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
                style={{ color: 'var(--accent-primary)' }}
              >
                Annota nel diario del giorno
              </button>
            </div>
          </div>

          {location && horizonTimes && (
            <div className="mt-5 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs hairline-top">
              <span style={{ color: 'var(--text-muted)' }}>
                Orizzonte locale ({location.label})
              </span>
              <span className="font-mono-tabular" style={{ color: 'var(--text-primary)' }}>
                Sorgere {horizonTimes.moonriseStr || '—'} · Culmine {horizonTimes.transitStr || '—'} · Tramonto{' '}
                {horizonTimes.moonsetStr || '—'}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
