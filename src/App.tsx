import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ActiveDayHero } from './components/ActiveDayHero';
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { DailyJournalPanel } from './components/DailyJournalPanel';
import { LunarCalendarGrid } from './components/LunarCalendarGrid';
import { LunarNotificationsPanel } from './components/LunarNotificationsPanel';
import { MoonMedallion } from './components/MoonMedallion';
import { PhaseAtlasSection } from './components/PhaseAtlasSection';
import { TopBar } from './components/TopBar';
import { UpcomingMoonsPanel } from './components/UpcomingMoonsPanel';
import { DEFAULT_APP_CONFIG, FONT_PAIRINGS } from './data/moonPhases';
import { useLunarNotifications } from './hooks/useLunarNotifications';
import type { AppConfig, JournalEntry } from './types/lunar';
import {
  formatDateISO,
  getLunarDayData,
  getMoonHorizonTimes,
  parseDateISO,
} from './utils/lunarCalculations';

const CONFIG_STORAGE_KEY = 'riga-lunare-config-v1';
const JOURNAL_STORAGE_KEY = 'riga-lunare-journal-v1';

function loadStoredConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_APP_CONFIG,
      ...parsed,
      colors: { ...DEFAULT_APP_CONFIG.colors, ...(parsed.colors || {}) },
      typography: { ...DEFAULT_APP_CONFIG.typography, ...(parsed.typography || {}) },
      borders: { ...DEFAULT_APP_CONFIG.borders, ...(parsed.borders || {}) },
      calendar: { ...DEFAULT_APP_CONFIG.calendar, ...(parsed.calendar || {}) },
      customPhases: { ...(parsed.customPhases || {}) },
    };
  } catch {
    return DEFAULT_APP_CONFIG;
  }
}

function loadStoredJournal(): Record<string, JournalEntry> {
  try {
    const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const RADIUS_VALUES: Record<AppConfig['borders']['radius'], { card: string; sm: string }> = {
  sharp: { card: '0px', sm: '0px' },
  subtle: { card: '6px', sm: '4px' },
  soft: { card: '12px', sm: '8px' },
  round: { card: '18px', sm: '12px' },
};

const SCALE_CLASSES: Record<AppConfig['typography']['scale'], string> = {
  compact: 'py-5 space-y-5',
  standard: 'py-8 space-y-8',
  airy: 'py-11 space-y-11',
};

export default function App() {
  const todayDate = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatDateISO(todayDate), [todayDate]);

  const [config, setConfig] = useState<AppConfig>(loadStoredConfig);
  const [journalEntries, setJournalEntries] =
    useState<Record<string, JournalEntry>>(loadStoredJournal);
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);
  const [viewYear, setViewYear] = useState<number>(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(todayDate.getMonth());
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const journalTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync theme CSS custom properties to :root in real time
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-canvas', config.colors.canvas);
    root.style.setProperty('--bg-surface', config.colors.surface);
    root.style.setProperty('--bg-elevated', config.colors.elevated);
    root.style.setProperty('--border-hairline', config.colors.hairline);
    root.style.setProperty('--text-primary', config.colors.text);
    root.style.setProperty('--text-muted', config.colors.muted);
    root.style.setProperty('--accent-primary', config.colors.accent);
    root.style.setProperty('--accent-text', config.colors.accentText);

    const fontPair = FONT_PAIRINGS[config.typography.pairing] || FONT_PAIRINGS.editorial;
    root.style.setProperty('--font-display', fontPair.display);
    root.style.setProperty('--font-body', fontPair.body);
    root.style.setProperty('--font-mono', fontPair.mono);

    const borderStyle = config.borders.style;
    root.style.setProperty(
      '--surface-border-width',
      borderStyle === 'none'
        ? '0px'
        : borderStyle === 'double'
        ? `${Math.max(3, config.borders.width * 2 + 1)}px`
        : `${config.borders.width}px`
    );
    root.style.setProperty('--surface-border-style', borderStyle);

    const rad = RADIUS_VALUES[config.borders.radius] || RADIUS_VALUES.subtle;
    root.style.setProperty('--surface-radius', rad.card);
    root.style.setProperty('--surface-radius-sm', rad.sm);

    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(journalEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [journalEntries]);

  const selectedDate = useMemo(() => parseDateISO(selectedDateISO), [selectedDateISO]);
  const selectedLunar = useMemo(() => getLunarDayData(selectedDate), [selectedDate]);

  const {
    notifConfig,
    setNotifConfig,
    location,
    locating,
    locationError,
    permission,
    scheduledAlerts,
    activeToast,
    dismissToast,
    requestPermission,
    detectCurrentLocation,
    setManualLocation,
    clearLocation,
    sendTestNotification,
  } = useLunarNotifications(config.customPhases);

  const selectedHorizonTimes = useMemo(() => {
    if (!location) return null;
    return getMoonHorizonTimes(selectedDate, location.latitude, location.longitude, todayDate);
  }, [location, selectedDate, todayDate]);

  const todayHorizonTimes = useMemo(() => {
    if (!location) return null;
    return getMoonHorizonTimes(todayDate, location.latitude, location.longitude, todayDate);
  }, [location, todayDate]);

  const handleSelectDate = (dateISO: string) => {
    setSelectedDateISO(dateISO);
    const parsed = parseDateISO(dateISO);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  };

  const handleShiftDay = (delta: number) => {
    const next = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate() + delta,
      12,
      0,
      0,
      0
    );
    handleSelectDate(formatDateISO(next));
  };

  const handleGoToday = () => {
    handleSelectDate(todayISO);
  };

  const handleChangeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0, 0);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSaveEntry = (entry: JournalEntry) => {
    setJournalEntries((prev) => ({
      ...prev,
      [entry.dateISO]: entry,
    }));
  };

  const handleDeleteEntry = (dateISO: string) => {
    setJournalEntries((prev) => {
      const next = { ...prev };
      delete next[dateISO];
      return next;
    });
  };

  const handleFocusJournal = () => {
    const el = document.getElementById('diario');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      journalTextareaRef.current?.focus();
    }, 300);
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
        paddingTop: 'max(env(safe-area-inset-top, 0px), 36px)',
      }}
    >
      <TopBar onOpenCustomizer={() => setCustomizerOpen(true)} />

      <main
        className={`flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 ${
          SCALE_CLASSES[config.typography.scale]
        }`}
      >
        <ActiveDayHero
          lunar={selectedLunar}
          isToday={selectedDateISO === todayISO}
          config={config}
          location={location}
          horizonTimes={selectedHorizonTimes}
          onShiftDay={handleShiftDay}
          onGoToday={handleGoToday}
          onFocusJournal={handleFocusJournal}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-7">
            <LunarCalendarGrid
              viewYear={viewYear}
              viewMonth={viewMonth}
              selectedDateISO={selectedDateISO}
              todayISO={todayISO}
              config={config}
              journalEntries={journalEntries}
              onChangeMonth={handleChangeMonth}
              onGoToday={handleGoToday}
              onSelectDate={handleSelectDate}
            />
          </div>

          <div className="xl:col-span-5">
            <DailyJournalPanel
              lunar={selectedLunar}
              config={config}
              entries={journalEntries}
              onSaveEntry={handleSaveEntry}
              onDeleteEntry={handleDeleteEntry}
              onSelectDate={handleSelectDate}
              textareaRef={journalTextareaRef}
            />
          </div>
        </div>

        <UpcomingMoonsPanel
          baseDate={todayDate}
          selectedDateISO={selectedDateISO}
          config={config}
          onSelectDate={handleSelectDate}
        />

        <LunarNotificationsPanel
          config={config}
          notifConfig={notifConfig}
          location={location}
          horizonToday={todayHorizonTimes}
          locating={locating}
          locationError={locationError}
          permission={permission}
          scheduledAlerts={scheduledAlerts}
          onChangeNotifConfig={setNotifConfig}
          onRequestPermission={requestPermission}
          onDetectLocation={detectCurrentLocation}
          onSelectManualLocation={setManualLocation}
          onClearLocation={clearLocation}
          onSendTestNotification={sendTestNotification}
          onSelectDate={handleSelectDate}
        />

        <PhaseAtlasSection
          activePhaseIndex={selectedLunar.phaseIndex}
          baseDate={todayDate}
          config={config}
          onSelectDate={handleSelectDate}
        />
      </main>

      {activeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100%-2rem)] surface-panel p-4 flex items-start gap-3 shadow-lg"
          style={{
            borderColor: 'var(--accent-primary)',
          }}
        >
          <MoonMedallion
            phaseIndex={activeToast.phaseIndex}
            size={40}
            ringStyle={config.borders.medallionRing}
            highlight
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold truncate" style={{ color: 'var(--accent-primary)' }}>
                {activeToast.title}
              </span>
              <span className="text-[11px] font-mono-tabular shrink-0" style={{ color: 'var(--text-muted)' }}>
                {activeToast.timeStr}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {activeToast.body}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Chiudi notifica"
            className="p-1 cursor-pointer shrink-0 opacity-75 hover:opacity-100"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <footer className="mt-10 py-6 hairline-top">
        <div
          className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>Riga Lunare · Calendario sinodico e archivio personale</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleGoToday}
              className="cursor-pointer hover:underline underline-offset-4"
            >
              Torna a Oggi
            </button>
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="cursor-pointer hover:underline underline-offset-4"
            >
              Personalizza interfaccia
            </button>
          </div>
        </div>
      </footer>

      <CustomizerDrawer
        open={customizerOpen}
        config={config}
        journalEntries={journalEntries}
        onClose={() => setCustomizerOpen(false)}
        onChangeConfig={setConfig}
        onImportBackup={(nextCfg, nextEntries) => {
          setConfig(nextCfg);
          setJournalEntries(nextEntries);
        }}
      />
    </div>
  );
}
