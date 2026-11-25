import { useState } from 'react';
import { Bell, Compass, MapPin, Send, Trash2 } from 'lucide-react';
import { CITY_LOCATION_PRESETS, MOON_PHASES } from '../data/moonPhases';
import type {
  AppConfig,
  MoonHorizonTimes,
  NotificationConfig,
  NotificationTimingMode,
  ScheduledLunarAlert,
  UserLocation,
} from '../types/lunar';
import { formatItalianDateShort } from '../utils/lunarCalculations';
import { MoonMedallion } from './MoonMedallion';

interface LunarNotificationsPanelProps {
  config: AppConfig;
  notifConfig: NotificationConfig;
  location: UserLocation | null;
  horizonToday: MoonHorizonTimes | null;
  locating: boolean;
  locationError: string | null;
  permission: NotificationPermission | 'unsupported';
  scheduledAlerts: ScheduledLunarAlert[];
  onChangeNotifConfig: (next: NotificationConfig) => void;
  onRequestPermission: () => void;
  onDetectLocation: () => void;
  onSelectManualLocation: (
    lat: number,
    lon: number,
    label: string,
    source: 'manual' | 'preset'
  ) => void;
  onClearLocation: () => void;
  onSendTestNotification: () => void;
  onSelectDate: (dateISO: string) => void;
}

const MAJOR_PHASE_TOGGLES = [
  { key: 'luna_piena' as const, index: 4, defaultLabel: 'Luna Piena' },
  { key: 'riga_nuova' as const, index: 0, defaultLabel: 'Riga Nuova' },
  { key: 'primo_quarto' as const, index: 2, defaultLabel: 'Primo Quarto' },
  { key: 'ultimo_quarto' as const, index: 6, defaultLabel: 'Ultimo Quarto' },
];

export function LunarNotificationsPanel({
  config,
  notifConfig,
  location,
  horizonToday,
  locating,
  locationError,
  permission,
  scheduledAlerts,
  onChangeNotifConfig,
  onRequestPermission,
  onDetectLocation,
  onSelectManualLocation,
  onClearLocation,
  onSendTestNotification,
  onSelectDate,
}: LunarNotificationsPanelProps) {
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualLat, setManualLat] = useState(location ? String(location.latitude) : '41.9028');
  const [manualLon, setManualLon] = useState(location ? String(location.longitude) : '12.4964');
  const [manualLabel, setManualLabel] = useState(location?.label || 'Posizione personalizzata');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (Number.isNaN(lat) || Number.isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return;
    }
    onSelectManualLocation(lat, lon, manualLabel.trim() || 'Coordinate manuali', 'manual');
    setShowManualForm(false);
  };

  const permissionStatusText =
    permission === 'granted'
      ? 'Permesso notifiche attivo'
      : permission === 'denied'
      ? 'Notifiche bloccate dal browser (attivi solo avvisi in-app)'
      : permission === 'unsupported'
      ? 'Notifiche browser non supportate (attivi avvisi in-app)'
      : 'Permesso notifiche da autorizzare';

  return (
    <section
      id="notifiche"
      className="surface-panel p-5 sm:p-7 transition-colors duration-150"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-6 hairline-bottom">
        <div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Notifiche locali e posizione
          </h2>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            Ricevi avvisi locali per le fasi significative calibrati su orari e orizzonte della tua posizione
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {permission !== 'granted' && permission !== 'unsupported' && (
            <button
              type="button"
              onClick={onRequestPermission}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-text)',
                borderRadius: 'var(--surface-radius-sm)',
              }}
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Attiva notifiche browser</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSendTestNotification}
            className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-2 text-xs font-medium surface-elevated cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-primary)' }}
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Invia notifica di prova</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left column: Location & Local Horizon */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Posizione attuale
            </h3>
            {location && (
              <button
                type="button"
                onClick={onClearLocation}
                className="inline-flex items-center gap-1 text-xs cursor-pointer hover:underline underline-offset-4"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                <span>Rimuovi</span>
              </button>
            )}
          </div>

          <div className="p-4 surface-elevated space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={locating}
                className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-text)',
                  borderRadius: 'var(--surface-radius-sm)',
                }}
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locating ? 'Rilevamento in corso...' : 'Rileva posizione attuale'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowManualForm((v) => !v)}
                className="min-h-[40px] px-3 py-2 text-xs font-medium surface-panel cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
                style={{ color: 'var(--text-primary)' }}
              >
                {showManualForm ? 'Chiudi coordinate' : 'Imposta manualmente'}
              </button>
            </div>

            {locationError && (
              <p className="text-xs leading-relaxed" style={{ color: '#F59E0B' }}>
                {locationError}
              </p>
            )}

            {/* Quick City Presets */}
            <div>
              <span className="block text-[11px] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Città di riferimento rapide
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CITY_LOCATION_PRESETS.map((city) => {
                  const isActive =
                    location?.label === city.label && location?.source === 'preset';
                  return (
                    <button
                      key={city.label}
                      type="button"
                      onClick={() =>
                        onSelectManualLocation(
                          city.latitude,
                          city.longitude,
                          city.label,
                          'preset'
                        )
                      }
                      className="px-2.5 py-1 text-xs cursor-pointer transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? 'color-mix(in srgb, var(--accent-primary) 18%, var(--bg-surface))'
                          : 'var(--bg-surface)',
                        color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-hairline)',
                        borderRadius: 'var(--surface-radius-sm)',
                      }}
                    >
                      {city.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {showManualForm && (
              <form onSubmit={handleManualSubmit} className="pt-3 space-y-2.5 hairline-top">
                <input
                  type="text"
                  value={manualLabel}
                  onChange={(e) => setManualLabel(e.target.value)}
                  placeholder="Nome località"
                  className="w-full px-3 py-2 text-xs surface-panel focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.0001"
                    min="-90"
                    max="90"
                    value={manualLat}
                    onChange={(e) => setManualLat(e.target.value)}
                    placeholder="Latitudine"
                    className="w-full px-3 py-2 text-xs font-mono-tabular surface-panel focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    min="-180"
                    max="180"
                    value={manualLon}
                    onChange={(e) => setManualLon(e.target.value)}
                    placeholder="Longitudine"
                    className="w-full px-3 py-2 text-xs font-mono-tabular surface-panel focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[36px] px-3 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-text)',
                    borderRadius: 'var(--surface-radius-sm)',
                  }}
                >
                  Applica coordinate
                </button>
              </form>
            )}

            {/* Active location & local lunar horizon telemetry */}
            {location && horizonToday ? (
              <div className="pt-3 space-y-3 hairline-top">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {location.label}
                  </span>
                  <span className="font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                    {location.latitude.toFixed(2)}° N · {location.longitude.toFixed(2)}° E
                  </span>
                </div>

                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt style={{ color: 'var(--text-muted)' }}>Sorgere</dt>
                    <dd className="mt-0.5 font-mono-tabular font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {horizonToday.moonriseStr || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-muted)' }}>Culmine</dt>
                    <dd className="mt-0.5 font-mono-tabular font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      {horizonToday.transitStr || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: 'var(--text-muted)' }}>Tramonto</dt>
                    <dd className="mt-0.5 font-mono-tabular font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {horizonToday.moonsetStr || '—'}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <Compass className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  <span>
                    {horizonToday.isAboveHorizon ? 'Luna sopra l’orizzonte' : 'Luna sotto l’orizzonte'} ·{' '}
                    <span className="font-mono-tabular">
                      {horizonToday.currentAltitudeDeg}° alt · {horizonToday.currentAzimuthCardinal}
                    </span>
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs pt-2 hairline-top" style={{ color: 'var(--text-muted)' }}>
                Nessuna posizione impostata. Rileva il GPS o scegli una città per abilitare gli avvisi al sorgere locale della Luna.
              </p>
            )}
          </div>
        </div>

        {/* Right column: Notification Rules & Scheduled Triggers */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Stato: <span style={{ color: 'var(--text-primary)' }}>{permissionStatusText}</span>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <span>Notifiche automatiche</span>
              <input
                type="checkbox"
                checked={notifConfig.enabled}
                onChange={async (e) => {
                  const wantEnable = e.target.checked;
                  if (wantEnable && permission === 'default') {
                    await onRequestPermission();
                  }
                  onChangeNotifConfig({ ...notifConfig, enabled: wantEnable });
                }}
                className="w-4 h-4 accent-[var(--accent-primary)] cursor-pointer"
              />
            </label>
          </div>

          {/* Phases to alert */}
          <div>
            <span className="block text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              Fasi significative da segnalare
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MAJOR_PHASE_TOGGLES.map((item) => {
                const phaseDef = MOON_PHASES[item.index];
                const label =
                  config.customPhases[phaseDef.key]?.name?.trim() || item.defaultLabel;
                const active = notifConfig.phases[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      onChangeNotifConfig({
                        ...notifConfig,
                        phases: {
                          ...notifConfig.phases,
                          [item.key]: !active,
                        },
                      })
                    }
                    className="flex items-center gap-2.5 p-2.5 text-left cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'color-mix(in srgb, var(--accent-primary) 14%, var(--bg-elevated))'
                        : 'var(--bg-elevated)',
                      borderWidth: 'var(--surface-border-width)',
                      borderStyle:
                        config.borders.style === 'none' ? 'solid' : config.borders.style,
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
                      borderRadius: 'var(--surface-radius-sm)',
                    }}
                  >
                    <MoonMedallion
                      phaseIndex={item.index}
                      size={28}
                      ringStyle={config.borders.medallionRing}
                      highlight={active}
                    />
                    <span
                      className="text-xs font-medium truncate"
                      style={{ color: active ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timing Mode */}
          <div className="space-y-2.5">
            <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
              Momento di notifica
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'at_peak', label: 'Al culmine esatto' },
                  {
                    id: 'at_moonrise',
                    label: location
                      ? 'Al sorgere locale'
                      : 'Al sorgere locale (richiede GPS)',
                    disabled: !location,
                  },
                  { id: 'lead_hours', label: 'Con anticipo' },
                ] as { id: NotificationTimingMode; label: string; disabled?: boolean }[]
              ).map((opt) => {
                const active = notifConfig.timingMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={opt.disabled}
                    onClick={() =>
                      onChangeNotifConfig({ ...notifConfig, timingMode: opt.id })
                    }
                    className="min-h-[40px] px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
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

            {notifConfig.timingMode === 'lead_hours' && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Anticipo:
                </span>
                {([1, 3, 12] as const).map((hrs) => {
                  const active = notifConfig.leadHours === hrs;
                  return (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() =>
                        onChangeNotifConfig({ ...notifConfig, leadHours: hrs })
                      }
                      className="px-2.5 py-1 text-xs font-mono-tabular cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? 'var(--accent-primary)'
                          : 'var(--bg-elevated)',
                        color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                        borderRadius: 'var(--surface-radius-sm)',
                      }}
                    >
                      {hrs}h prima
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Scheduled Alerts List */}
          <div className="pt-4 hairline-top">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Prossimi avvisi programmati
              </span>
              <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                {scheduledAlerts.length}
              </span>
            </div>

            {scheduledAlerts.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Seleziona almeno una fase lunare significativa per generare gli avvisi.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {scheduledAlerts.slice(0, 4).map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => onSelectDate(alert.triggerDateISO)}
                    className="flex items-center gap-3 p-2.5 text-left surface-elevated cursor-pointer transition-opacity hover:opacity-85"
                  >
                    <MoonMedallion
                      phaseIndex={alert.phaseIndex}
                      size={32}
                      ringStyle={config.borders.medallionRing}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {alert.phaseName}
                        </span>
                        <span className="font-mono-tabular shrink-0" style={{ color: 'var(--accent-primary)' }}>
                          {formatItalianDateShort(alert.triggerDate)} · {alert.triggerTimeStr}
                        </span>
                      </div>
                      <span className="block mt-0.5 text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {alert.reasonLabel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
