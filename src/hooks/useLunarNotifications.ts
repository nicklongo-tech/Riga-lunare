import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_NOTIFICATION_CONFIG,
  MOON_PHASES,
  MOON_SPRITE_IMAGE_PATH,
} from '../data/moonPhases';
import type {
  CustomPhaseOverride,
  NotificationConfig,
  PhaseKey,
  ScheduledLunarAlert,
  UserLocation,
} from '../types/lunar';
import {
  getLunarDayData,
  getMoonHorizonTimes,
  getScheduledLunarAlerts,
} from '../utils/lunarCalculations';
import { getCachedMoonSprites } from '../utils/moonSpriteExtractor';

const NOTIF_CONFIG_KEY = 'riga-lunare-notif-config-v1';
const LOCATION_STORAGE_KEY = 'riga-lunare-location-v1';
const SENT_NOTIFS_KEY = 'riga-lunare-sent-notifs-v1';

export interface InAppNotificationBanner {
  id: string;
  title: string;
  body: string;
  phaseIndex: number;
  timeStr: string;
}

function loadNotifConfig(): NotificationConfig {
  try {
    const raw = localStorage.getItem(NOTIF_CONFIG_KEY);
    if (!raw) return DEFAULT_NOTIFICATION_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_NOTIFICATION_CONFIG,
      ...parsed,
      phases: {
        ...DEFAULT_NOTIFICATION_CONFIG.phases,
        ...(parsed.phases || {}),
      },
    };
  } catch {
    return DEFAULT_NOTIFICATION_CONFIG;
  }
}

function loadLocation(): UserLocation | null {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.latitude === 'number' &&
      typeof parsed?.longitude === 'number'
    ) {
      return parsed as UserLocation;
    }
    return null;
  } catch {
    return null;
  }
}

function loadSentIds(): string[] {
  try {
    const raw = localStorage.getItem(SENT_NOTIFS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useLunarNotifications(
  customPhases: Partial<Record<PhaseKey, CustomPhaseOverride>>
) {
  const [notifConfig, setNotifConfig] = useState<NotificationConfig>(loadNotifConfig);
  const [location, setLocation] = useState<UserLocation | null>(loadLocation);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    () =>
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported'
  );
  const [activeToast, setActiveToast] = useState<InAppNotificationBanner | null>(null);

  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  // Register lightweight Service Worker for reliable local push notifications
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          swRegRef.current = reg;
        })
        .catch(() => {
          // Graceful fallback to standard Notification API
        });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIF_CONFIG_KEY, JSON.stringify(notifConfig));
    } catch {
      // Ignore quota errors
    }
  }, [notifConfig]);

  useEffect(() => {
    try {
      if (location) {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
      } else {
        localStorage.removeItem(LOCATION_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [location]);

  const scheduledAlerts: ScheduledLunarAlert[] = useMemo(() => {
    return getScheduledLunarAlerts(new Date(), notifConfig, location, customPhases, 6);
  }, [notifConfig, location, customPhases]);

  const dispatchNotification = useCallback(
    async (title: string, body: string, phaseIndex: number, tag: string) => {
      const sprites = getCachedMoonSprites();
      const iconUrl = sprites?.[phaseIndex] || MOON_SPRITE_IMAGE_PATH;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      setActiveToast({
        id: `${tag}-${now.getTime()}`,
        title,
        body,
        phaseIndex,
        timeStr,
      });

      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      try {
        if (swRegRef.current) {
          await swRegRef.current.showNotification(title, {
            body,
            icon: iconUrl,
            tag,
          });
          return;
        }
      } catch {
        // Fall through to window.Notification
      }

      try {
        new Notification(title, { body, icon: iconUrl, tag });
      } catch {
        // In-app toast already displays the notification cleanly
      }
    },
    []
  );

  const requestPermission = useCallback(async (): Promise<
    NotificationPermission | 'unsupported'
  > => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        setNotifConfig((prev) => ({ ...prev, enabled: true }));
      }
      return result;
    } catch {
      return permission;
    }
  }, [permission]);

  const detectCurrentLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationError('Geolocalizzazione non supportata da questo browser.');
      return;
    }
    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        setLocation({
          latitude: lat,
          longitude: lon,
          label: 'Posizione attuale GPS',
          source: 'gps',
          updatedAt: new Date().toISOString(),
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            'Permesso posizione negato. Puoi selezionare una città o inserire le coordinate manualmente.'
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError('Rilevamento posizione scaduto. Riprova o imposta manualmente.');
        } else {
          setLocationError('Posizione non rilevabile al momento.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  const setManualLocation = useCallback(
    (latitude: number, longitude: number, label: string, source: 'manual' | 'preset') => {
      setLocationError(null);
      setLocation({
        latitude: Number(latitude.toFixed(4)),
        longitude: Number(longitude.toFixed(4)),
        label,
        source,
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const clearLocation = useCallback(() => {
    setLocation(null);
    setLocationError(null);
    setNotifConfig((prev) => ({
      ...prev,
      timingMode: prev.timingMode === 'at_moonrise' ? 'at_peak' : prev.timingMode,
    }));
  }, []);

  const sendTestNotification = useCallback(async () => {
    if (permission === 'default') {
      await requestPermission();
    }
    const now = new Date();
    const todayLunar = getLunarDayData(now);
    const phaseDef = MOON_PHASES[todayLunar.phaseIndex];
    const phaseName =
      customPhases[phaseDef.key]?.name?.trim() || phaseDef.defaultName;

    const nextAlert = scheduledAlerts[0];
    let locationDetail = 'Imposta la posizione per orari di sorgere locali.';
    if (location) {
      const horizon = getMoonHorizonTimes(
        now,
        location.latitude,
        location.longitude,
        now
      );
      locationDetail = `${location.label} · Sorgere ${
        horizon.moonriseStr || '—'
      }, Tramonto ${horizon.moonsetStr || '—'}`;
    }

    const title = nextAlert
      ? `Riga Lunare · ${nextAlert.phaseName} in arrivo`
      : `Riga Lunare · ${phaseName}`;
    const body = nextAlert
      ? `Avviso: ${nextAlert.reasonLabel} (${nextAlert.triggerDateISO} alle ${nextAlert.triggerTimeStr}). ${locationDetail}`
      : `Fase attuale: ${phaseName} (${todayLunar.rigaExposurePct}% riga). ${locationDetail}`;

    await dispatchNotification(
      title,
      body,
      nextAlert ? nextAlert.phaseIndex : todayLunar.phaseIndex,
      'riga-lunare-test'
    );
  }, [
    permission,
    requestPermission,
    customPhases,
    scheduledAlerts,
    location,
    dispatchNotification,
  ]);

  // Background check for due local notifications
  useEffect(() => {
    if (!notifConfig.enabled) return;

    const checkDueAlerts = () => {
      const nowMs = Date.now();
      const alerts = getScheduledLunarAlerts(
        new Date(nowMs - 15 * 60000),
        notifConfig,
        location,
        customPhases,
        4
      );
      const sentIds = loadSentIds();
      let updated = false;

      for (const alert of alerts) {
        const diff = nowMs - alert.triggerDate.getTime();
        if (diff >= 0 && diff <= 15 * 60000 && !sentIds.includes(alert.id)) {
          const locSuffix = location
            ? ` · ${location.label}`
            : '';
          dispatchNotification(
            `Riga Lunare · ${alert.phaseName}`,
            `${alert.reasonLabel} · Esposizione riga ${alert.rigaExposurePct}%${locSuffix}`,
            alert.phaseIndex,
            alert.id
          );
          sentIds.push(alert.id);
          updated = true;
        }
      }

      if (updated) {
        try {
          localStorage.setItem(SENT_NOTIFS_KEY, JSON.stringify(sentIds.slice(-30)));
        } catch {
          // Ignore
        }
      }
    };

    checkDueAlerts();
    const timer = window.setInterval(checkDueAlerts, 30000);
    return () => window.clearInterval(timer);
  }, [notifConfig, location, customPhases, dispatchNotification]);

  return {
    notifConfig,
    setNotifConfig,
    location,
    locating,
    locationError,
    permission,
    scheduledAlerts,
    activeToast,
    dismissToast: () => setActiveToast(null),
    requestPermission,
    detectCurrentLocation,
    setManualLocation,
    clearLocation,
    sendTestNotification,
  };
}
