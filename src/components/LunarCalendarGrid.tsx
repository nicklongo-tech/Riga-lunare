import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MOON_PHASES } from '../data/moonPhases';
import type { AppConfig, JournalEntry } from '../types/lunar';
import {
  formatItalianMonthYear,
  getMonthGridDays,
} from '../utils/lunarCalculations';
import { MoonMedallion } from './MoonMedallion';

interface LunarCalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedDateISO: string;
  todayISO: string;
  config: AppConfig;
  journalEntries: Record<string, JournalEntry>;
  onChangeMonth: (delta: number) => void;
  onGoToday: () => void;
  onSelectDate: (dateISO: string) => void;
}

const WEEKDAYS_MONDAY = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
const WEEKDAYS_SUNDAY = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];

export function LunarCalendarGrid({
  viewYear,
  viewMonth,
  selectedDateISO,
  todayISO,
  config,
  journalEntries,
  onChangeMonth,
  onGoToday,
  onSelectDate,
}: LunarCalendarGridProps) {
  const cells = getMonthGridDays(
    viewYear,
    viewMonth,
    config.calendar.weekStartsOn,
    todayISO
  );
  const weekdays =
    config.calendar.weekStartsOn === 'monday' ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY;

  const monthTitle = formatItalianMonthYear(viewYear, viewMonth);
  const capitalizedMonth = monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1);

  return (
    <section
      id="calendario"
      className="surface-panel p-5 sm:p-7 transition-colors duration-150"
    >
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {capitalizedMonth}
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            Seleziona un giorno per esplorare la fase della riga e scrivere nel diario
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            aria-label="Mese precedente"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center surface-elevated cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onGoToday}
            className="min-h-[40px] px-3.5 text-xs font-medium surface-elevated cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            Oggi
          </button>
          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            aria-label="Mese successivo"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center surface-elevated cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Row */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
        {weekdays.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium py-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {cells.map((cell) => {
          const isSelected = cell.dateISO === selectedDateISO;
          const phaseDef = MOON_PHASES[cell.lunar.phaseIndex];
          const phaseLabel =
            config.customPhases[phaseDef.key]?.name?.trim() || phaseDef.defaultName;
          const hasNote = Boolean(journalEntries[cell.dateISO]?.note?.trim());

          return (
            <button
              key={cell.dateISO}
              type="button"
              onClick={() => onSelectDate(cell.dateISO)}
              aria-label={`${cell.dayNumber} ${capitalizedMonth}, ${phaseLabel}${
                hasNote ? ', contiene una nota nel diario' : ''
              }`}
              aria-pressed={isSelected}
              className="group relative flex flex-col items-center justify-between p-1.5 sm:p-2.5 min-h-[76px] sm:min-h-[96px] cursor-pointer text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: isSelected
                  ? 'color-mix(in srgb, var(--accent-primary) 12%, var(--bg-elevated))'
                  : cell.isCurrentMonth
                  ? 'var(--bg-elevated)'
                  : 'transparent',
                borderWidth: 'var(--surface-border-width)',
                borderStyle: isSelected
                  ? 'solid'
                  : config.borders.style === 'none'
                  ? 'solid'
                  : config.borders.style,
                borderColor: isSelected
                  ? 'var(--accent-primary)'
                  : cell.isCurrentMonth
                  ? 'var(--border-hairline)'
                  : 'transparent',
                borderRadius: 'var(--surface-radius-sm)',
                opacity: cell.isCurrentMonth ? 1 : 0.38,
              }}
            >
              {/* Top row: Day number + Today/Journal cues */}
              <div className="w-full flex items-center justify-between gap-1">
                <span
                  className="text-xs sm:text-sm font-mono-tabular font-medium leading-none"
                  style={{
                    color: cell.isToday
                      ? 'var(--accent-primary)'
                      : isSelected
                      ? 'var(--text-primary)'
                      : 'var(--text-primary)',
                  }}
                >
                  {cell.dayNumber}
                </span>

                <span className="flex items-center gap-1">
                  {cell.isToday && (
                    <span
                      className="hidden sm:inline text-[10px] font-medium"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Oggi
                    </span>
                  )}
                  {hasNote && (
                    <span
                      className="text-[10px] font-mono-tabular"
                      style={{ color: 'var(--accent-primary)' }}
                      title="Nota salvata nel diario"
                    >
                      ✎
                    </span>
                  )}
                </span>
              </div>

              {/* Center: Custom Moon Medallion */}
              <div className="my-1 flex items-center justify-center">
                <MoonMedallion
                  phaseIndex={cell.lunar.phaseIndex}
                  size={34}
                  ringStyle={config.borders.medallionRing}
                  borderLineStyle={config.borders.style}
                  label={phaseLabel}
                  highlight={isSelected || Boolean(cell.lunar.exactMilestone)}
                  className="sm:w-[38px]! sm:h-[38px]!"
                />
              </div>

              {/* Bottom: Optional Phase Label & Exposure Hairline */}
              <div className="w-full flex flex-col items-center gap-1">
                {config.calendar.showPhaseNamesOnGrid && (
                  <span
                    className="hidden sm:block w-full text-center text-[10px] leading-tight truncate"
                    style={{
                      color: cell.lunar.exactMilestone
                        ? 'var(--accent-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {phaseLabel}
                  </span>
                )}
                {config.calendar.showExposureBarOnGrid && (
                  <div
                    className="w-full h-[2px] overflow-hidden"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--border-hairline) 75%, transparent)',
                    }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${cell.lunar.rigaExposurePct}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
