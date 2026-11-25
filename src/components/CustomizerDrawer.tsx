import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import {
  DEFAULT_APP_CONFIG,
  FONT_PAIRINGS,
  MOON_PHASES,
  THEME_PRESETS,
} from '../data/moonPhases';
import type {
  AppConfig,
  BorderLineStyle,
  BorderRadiusPreset,
  FontPairingId,
  JournalEntry,
  MedallionRingStyle,
  PhaseKey,
  ScaleDensity,
  ThemeColors,
  ThemePresetId,
} from '../types/lunar';
import { MoonMedallion } from './MoonMedallion';
import { PWAInstallControl } from './PWAInstallControl';

interface CustomizerDrawerProps {
  open: boolean;
  config: AppConfig;
  journalEntries: Record<string, JournalEntry>;
  onClose: () => void;
  onChangeConfig: (next: AppConfig) => void;
  onImportBackup: (config: AppConfig, entries: Record<string, JournalEntry>) => void;
}

type CustomizerTab = 'colors' | 'typography' | 'borders' | 'phases';

function getReadableTextForBg(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#09090B';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.52 ? '#09090B' : '#FFFFFF';
}

export function CustomizerDrawer({
  open,
  config,
  journalEntries,
  onClose,
  onChangeConfig,
  onImportBackup,
}: CustomizerDrawerProps) {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('colors');
  const [editingPhaseKey, setEditingPhaseKey] = useState<PhaseKey>('luna_piena');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const applyPreset = (presetId: Exclude<ThemePresetId, 'custom'>) => {
    const preset = THEME_PRESETS[presetId];
    onChangeConfig({
      ...config,
      presetId,
      colors: { ...preset.colors },
    });
  };

  const updateColor = (key: keyof ThemeColors, value: string) => {
    const nextColors: ThemeColors = {
      ...config.colors,
      [key]: value,
    };
    if (key === 'accent') {
      nextColors.accentText = getReadableTextForBg(value);
    }
    onChangeConfig({
      ...config,
      presetId: 'custom',
      colors: nextColors,
    });
  };

  const handleExport = () => {
    const payload = {
      app: 'Riga Lunare',
      version: 1,
      exportedAt: new Date().toISOString(),
      config,
      journalEntries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riga-lunare-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup JSON esportato.');
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.config) {
          setStatusMessage('File non valido: configurazione mancante.');
          return;
        }
        const mergedConfig: AppConfig = {
          ...DEFAULT_APP_CONFIG,
          ...parsed.config,
          colors: { ...DEFAULT_APP_CONFIG.colors, ...(parsed.config.colors || {}) },
          typography: {
            ...DEFAULT_APP_CONFIG.typography,
            ...(parsed.config.typography || {}),
          },
          borders: { ...DEFAULT_APP_CONFIG.borders, ...(parsed.config.borders || {}) },
          calendar: { ...DEFAULT_APP_CONFIG.calendar, ...(parsed.config.calendar || {}) },
          customPhases: { ...(parsed.config.customPhases || {}) },
        };
        const importedEntries =
          parsed.journalEntries && typeof parsed.journalEntries === 'object'
            ? parsed.journalEntries
            : journalEntries;
        onImportBackup(mergedConfig, importedEntries);
        setStatusMessage('Backup importato con successo.');
        window.setTimeout(() => setStatusMessage(null), 2500);
      } catch {
        setStatusMessage('Errore durante la lettura del file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const selectedPhaseDef =
    MOON_PHASES.find((p) => p.key === editingPhaseKey) || MOON_PHASES[4];
  const currentOverride = config.customPhases[editingPhaseKey];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Personalizza Riga Lunare"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Chiudi pannello personalizzazione"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        className="relative z-10 w-full max-w-md h-full flex flex-col overflow-hidden hairline-left"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between gap-4 shrink-0 hairline-bottom">
          <div>
            <h2 className="font-display text-2xl font-semibold">Personalizza</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Anteprima istantanea su tutta l’interfaccia
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center surface-elevated cursor-pointer transition-opacity hover:opacity-80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-6 py-3 grid grid-cols-4 gap-1.5 shrink-0 hairline-bottom">
          {(
            [
              { id: 'colors', label: 'Colori' },
              { id: 'typography', label: 'Tipografia' },
              { id: 'borders', label: 'Bordi' },
              { id: 'phases', label: 'Fasi' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="py-2 px-2 text-xs font-medium cursor-pointer whitespace-nowrap truncate transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent-text)' : 'var(--text-muted)',
                  borderRadius: 'var(--surface-radius-sm)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {activeTab === 'colors' && (
            <>
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Palette predefinite
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    Object.keys(THEME_PRESETS) as Exclude<ThemePresetId, 'custom'>[]
                  ).map((id) => {
                    const preset = THEME_PRESETS[id];
                    const active = config.presetId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => applyPreset(id)}
                        className="flex items-center justify-between gap-3 p-3 text-left cursor-pointer transition-colors"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        <div className="min-w-0">
                          <span className="block text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                            {preset.label}
                          </span>
                          <span className="block text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                            {preset.subtitle}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                          <span
                            className="w-4 h-4 rounded-full border border-white/15"
                            style={{ backgroundColor: preset.colors.canvas }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-white/15"
                            style={{ backgroundColor: preset.colors.surface }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-white/15"
                            style={{ backgroundColor: preset.colors.accent }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Colori personalizzati
                </h3>
                <div className="space-y-2.5">
                  {(
                    [
                      { key: 'canvas', label: 'Sfondo principale' },
                      { key: 'surface', label: 'Superfici pannelli' },
                      { key: 'elevated', label: 'Celle e controlli' },
                      { key: 'hairline', label: 'Linee e bordi' },
                      { key: 'text', label: 'Testo principale' },
                      { key: 'muted', label: 'Testo secondario' },
                      { key: 'accent', label: 'Accento (oro / evidenza)' },
                    ] as { key: keyof ThemeColors; label: string }[]
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-2.5 surface-elevated cursor-pointer"
                    >
                      <span className="text-xs font-medium">{item.label}</span>
                      <span className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-mono-tabular uppercase" style={{ color: 'var(--text-muted)' }}>
                          {config.colors[item.key]}
                        </span>
                        <input
                          type="color"
                          value={config.colors[item.key]}
                          onChange={(e) => updateColor(item.key, e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'typography' && (
            <>
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Abbinamento tipografico
                </h3>
                <div className="space-y-2">
                  {(Object.keys(FONT_PAIRINGS) as FontPairingId[]).map((id) => {
                    const pair = FONT_PAIRINGS[id];
                    const active = config.typography.pairing === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            typography: { ...config.typography, pairing: id },
                          })
                        }
                        className="w-full p-3.5 text-left cursor-pointer transition-colors"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        <span
                          className="block text-lg font-semibold"
                          style={{ fontFamily: pair.display, color: 'var(--text-primary)' }}
                        >
                          {pair.label}
                        </span>
                        <span className="block mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {pair.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Respiro e densità del layout
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'compact', label: 'Compatto' },
                      { id: 'standard', label: 'Bilanciato' },
                      { id: 'airy', label: 'Ampio' },
                    ] as { id: ScaleDensity; label: string }[]
                  ).map((opt) => {
                    const active = config.typography.scale === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            typography: { ...config.typography, scale: opt.id },
                          })
                        }
                        className="py-2.5 px-3 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'borders' && (
            <>
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Tratto dei bordi
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'solid', label: 'Continuo' },
                      { id: 'double', label: 'Doppio' },
                      { id: 'dashed', label: 'Tratteggiato' },
                      { id: 'none', label: 'Senza bordi' },
                    ] as { id: BorderLineStyle; label: string }[]
                  ).map((opt) => {
                    const active = config.borders.style === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            borders: { ...config.borders, style: opt.id },
                          })
                        }
                        className="py-2.5 px-3 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Spessore linee
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {([1, 2] as const).map((w) => {
                    const active = config.borders.width === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            borders: { ...config.borders, width: w },
                          })
                        }
                        className="py-2.5 px-3 text-xs font-mono-tabular font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        {w}px
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Raggio degli angoli
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'sharp', label: 'Vivo · 0px' },
                      { id: 'subtle', label: 'Minimo · 6px' },
                      { id: 'soft', label: 'Morbido · 12px' },
                      { id: 'round', label: 'Ampio · 18px' },
                    ] as { id: BorderRadiusPreset; label: string }[]
                  ).map((opt) => {
                    const active = config.borders.radius === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            borders: { ...config.borders, radius: opt.id },
                          })
                        }
                        className="py-2.5 px-3 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Cornice dei medaglioni lunari
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      { id: 'gold', label: 'Anello oro classico' },
                      { id: 'accent', label: 'Colore accento attivo' },
                      { id: 'minimal', label: 'Filetto sottile neutro' },
                      { id: 'double', label: 'Doppio anello inciso' },
                      { id: 'none', label: 'Nessuna cornice' },
                    ] as { id: MedallionRingStyle; label: string }[]
                  ).map((opt) => {
                    const active = config.borders.medallionRing === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            borders: { ...config.borders, medallionRing: opt.id },
                          })
                        }
                        className="flex items-center justify-between gap-3 p-2.5 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        <span className="text-xs font-medium">{opt.label}</span>
                        <MoonMedallion
                          phaseIndex={4}
                          size={30}
                          ringStyle={opt.id}
                          borderLineStyle={config.borders.style}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'phases' && (
            <>
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Impostazioni calendario
                </h3>
                <div className="space-y-2.5">
                  <div className="p-3 surface-elevated flex items-center justify-between gap-3">
                    <span className="text-xs font-medium">Inizio settimana</span>
                    <div className="inline-flex gap-1">
                      {(
                        [
                          { id: 'monday', label: 'Lunedì' },
                          { id: 'sunday', label: 'Domenica' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig({
                              ...config,
                              calendar: { ...config.calendar, weekStartsOn: opt.id },
                            })
                          }
                          className="px-2.5 py-1 text-xs cursor-pointer"
                          style={{
                            backgroundColor:
                              config.calendar.weekStartsOn === opt.id
                                ? 'var(--accent-primary)'
                                : 'var(--bg-surface)',
                            color:
                              config.calendar.weekStartsOn === opt.id
                                ? 'var(--accent-text)'
                                : 'var(--text-muted)',
                            borderRadius: 'var(--surface-radius-sm)',
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="p-3 surface-elevated flex items-center justify-between gap-3 cursor-pointer">
                    <span className="text-xs font-medium">Mostra nomi fase nella griglia</span>
                    <input
                      type="checkbox"
                      checked={config.calendar.showPhaseNamesOnGrid}
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          calendar: {
                            ...config.calendar,
                            showPhaseNamesOnGrid: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[var(--accent-primary)] cursor-pointer"
                    />
                  </label>

                  <label className="p-3 surface-elevated flex items-center justify-between gap-3 cursor-pointer">
                    <span className="text-xs font-medium">Mostra barra esposizione riga</span>
                    <input
                      type="checkbox"
                      checked={config.calendar.showExposureBarOnGrid}
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          calendar: {
                            ...config.calendar,
                            showExposureBarOnGrid: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[var(--accent-primary)] cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                  Personalizza nomi e testi delle 8 fasi
                </h3>

                <div className="grid grid-cols-4 gap-1.5 mb-3">
                  {MOON_PHASES.map((phase) => {
                    const active = phase.key === editingPhaseKey;
                    return (
                      <button
                        key={phase.key}
                        type="button"
                        onClick={() => setEditingPhaseKey(phase.key)}
                        className="p-1.5 flex flex-col items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? 'color-mix(in srgb, var(--accent-primary) 14%, var(--bg-elevated))'
                            : 'var(--bg-elevated)',
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          borderRadius: 'var(--surface-radius-sm)',
                        }}
                      >
                        <MoonMedallion
                          phaseIndex={phase.index}
                          size={28}
                          ringStyle={config.borders.medallionRing}
                        />
                        <span className="text-[10px] truncate w-full text-center">
                          {config.customPhases[phase.key]?.name?.trim() || phase.defaultName}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3.5 surface-elevated space-y-3">
                  <div>
                    <label
                      htmlFor="phase-name-edit"
                      className="block text-xs mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Nome fase ({selectedPhaseDef.defaultName})
                    </label>
                    <input
                      id="phase-name-edit"
                      type="text"
                      value={currentOverride?.name ?? selectedPhaseDef.defaultName}
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          customPhases: {
                            ...config.customPhases,
                            [editingPhaseKey]: {
                              name: e.target.value,
                              description:
                                currentOverride?.description ??
                                selectedPhaseDef.ironicDescription,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-xs surface-panel focus:outline-none focus-visible:ring-2"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phase-desc-edit"
                      className="block text-xs mb-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Descrizione della riga della luna
                    </label>
                    <textarea
                      id="phase-desc-edit"
                      rows={3}
                      value={
                        currentOverride?.description ?? selectedPhaseDef.ironicDescription
                      }
                      onChange={(e) =>
                        onChangeConfig({
                          ...config,
                          customPhases: {
                            ...config.customPhases,
                            [editingPhaseKey]: {
                              name: currentOverride?.name ?? selectedPhaseDef.defaultName,
                              description: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 text-xs leading-relaxed surface-panel focus:outline-none focus-visible:ring-2"
                    />
                  </div>

                  {currentOverride && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = { ...config.customPhases };
                        delete next[editingPhaseKey];
                        onChangeConfig({ ...config, customPhases: next });
                      }}
                      className="text-xs underline underline-offset-4 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Ripristina testo originale della fase
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer: Backup, Install & Reset */}
        <div className="px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3 shrink-0 hairline-top">
          {statusMessage && (
            <p className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
              {statusMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-medium surface-elevated cursor-pointer transition-opacity hover:opacity-80"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Esporta</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-medium surface-elevated cursor-pointer transition-opacity hover:opacity-80"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Importa</span>
              </button>
              <PWAInstallControl variant="button" />
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onChangeConfig(DEFAULT_APP_CONFIG);
                setStatusMessage('Stile predefinito ripristinato.');
                window.setTimeout(() => setStatusMessage(null), 2500);
              }}
              className="min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
              style={{ color: 'var(--text-muted)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ripristina</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
