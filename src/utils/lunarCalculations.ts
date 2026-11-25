import { MOON_PHASES } from '../data/moonPhases';
import type {
  CustomPhaseOverride,
  LunarDayData,
  LunarForecastEvent,
  MoonHorizonTimes,
  NotificationConfig,
  PhaseKey,
  ScheduledLunarAlert,
  UserLocation,
} from '../types/lunar';

const SYNODIC_MONTH_DAYS = 29.530588853;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
const MS_PER_DAY = 86400000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function normalizeDeg(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Computes Moon-Sun ecliptic elongation angle in degrees [0, 360)
 * using simplified Jean Meeus orbital terms.
 * 0° = New Moon (Riga Nuova), 90° = First Quarter, 180° = Full Moon (Luna Piena), 270° = Last Quarter.
 */
export function getMoonElongationDeg(date: Date): number {
  const d = (date.getTime() - J2000_MS) / MS_PER_DAY;

  const meanElongation = normalizeDeg(297.8501921 + 12.190749117 * d);
  const sunAnomaly = toRad(normalizeDeg(357.5291092 + 0.98560028 * d));
  const moonAnomaly = toRad(normalizeDeg(134.9633964 + 13.06499295 * d));
  const meanElongRad = toRad(meanElongation);

  const sunLon =
    280.46646 +
    0.9856474 * d +
    1.9146 * Math.sin(sunAnomaly) +
    0.02 * Math.sin(2 * sunAnomaly);

  const moonLon =
    218.31645 +
    13.17639648 * d +
    6.28877 * Math.sin(moonAnomaly) +
    1.27402 * Math.sin(2 * meanElongRad - moonAnomaly) +
    0.65831 * Math.sin(2 * meanElongRad) +
    0.21362 * Math.sin(2 * moonAnomaly) -
    0.18511 * Math.sin(sunAnomaly);

  return normalizeDeg(moonLon - sunLon);
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function getPhaseIndexFromElongation(elongDeg: number): number {
  return Math.floor(normalizeDeg(elongDeg + 22.5) / 45) % 8;
}

export function getIlluminationFromElongation(elongDeg: number): number {
  return Math.round(((1 - Math.cos(toRad(elongDeg))) / 2) * 100);
}

/**
 * Checks if any exact 45-degree phase milestone occurs within the local calendar day of `date`.
 */
function findExactMilestoneOnDay(date: Date): {
  phaseIndex: number;
  label: string;
  timeStr: string;
} | null {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

  const eStart = getMoonElongationDeg(start);
  const eEnd = getMoonElongationDeg(end);

  const span = normalizeDeg(eEnd - eStart);
  for (let idx = 0; idx < 8; idx++) {
    const target = idx * 45;
    const dist = normalizeDeg(target - eStart);
    if (dist <= span) {
      // Binary search for exact minute
      let lo = start.getTime();
      let hi = end.getTime();
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        const eMid = getMoonElongationDeg(new Date(mid));
        const dMid = normalizeDeg(eMid - eStart);
        if (dMid < dist) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const peakDate = new Date((lo + hi) / 2);
      const hh = String(peakDate.getHours()).padStart(2, '0');
      const mm = String(peakDate.getMinutes()).padStart(2, '0');
      return {
        phaseIndex: idx,
        label: MOON_PHASES[idx].defaultName,
        timeStr: `${hh}:${mm}`,
      };
    }
  }
  return null;
}

export function getLunarDayData(dateInput: Date): LunarDayData {
  const noonDate = new Date(
    dateInput.getFullYear(),
    dateInput.getMonth(),
    dateInput.getDate(),
    12,
    0,
    0,
    0
  );

  const elongationDeg = getMoonElongationDeg(noonDate);
  const exactMilestone = findExactMilestoneOnDay(noonDate);
  const phaseIndex = exactMilestone
    ? exactMilestone.phaseIndex
    : getPhaseIndexFromElongation(elongationDeg);
  const phaseKey: PhaseKey = MOON_PHASES[phaseIndex].key;

  const cycleProgress = elongationDeg / 360;
  const cycleAgeDays = Number((cycleProgress * SYNODIC_MONTH_DAYS).toFixed(1));
  const illuminationPct = getIlluminationFromElongation(elongationDeg);

  // Riga exposure tracks lunar fullness with slightly sharper curve near full moon
  const rawExposure = Math.pow((1 - Math.cos(toRad(elongationDeg))) / 2, 0.92) * 100;
  const rigaExposurePct = Math.max(0, Math.min(100, Math.round(rawExposure)));

  return {
    dateISO: formatDateISO(noonDate),
    date: noonDate,
    elongationDeg,
    cycleAgeDays,
    cycleProgress,
    illuminationPct,
    rigaExposurePct,
    phaseIndex,
    phaseKey,
    isWaxing: elongationDeg < 180,
    exactMilestone,
  };
}

/**
 * Finds the next `count` lunar phase milestones (every 45° or major 90° phases) from `fromDate`.
 */
export function getUpcomingLunarEvents(
  fromDate: Date,
  count = 8,
  majorOnly = false
): LunarForecastEvent[] {
  const events: LunarForecastEvent[] = [];
  const todayStart = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate(),
    0,
    0,
    0,
    0
  );

  let cursor = new Date(fromDate.getTime());
  const maxDays = 140;

  for (let dayOffset = 0; dayOffset < maxDays && events.length < count; dayOffset++) {
    const dayStart = new Date(
      todayStart.getFullYear(),
      todayStart.getMonth(),
      todayStart.getDate() + dayOffset,
      0,
      0,
      0,
      0
    );
    const dayEnd = new Date(
      todayStart.getFullYear(),
      todayStart.getMonth(),
      todayStart.getDate() + dayOffset,
      23,
      59,
      59,
      999
    );

    const checkStart = dayOffset === 0 ? cursor : dayStart;
    const eStart = getMoonElongationDeg(checkStart);
    const eEnd = getMoonElongationDeg(dayEnd);
    const span = normalizeDeg(eEnd - eStart);

    for (let idx = 0; idx < 8; idx++) {
      const isMajor = idx % 2 === 0;
      if (majorOnly && !isMajor) continue;

      const target = idx * 45;
      const dist = normalizeDeg(target - eStart);
      if (dist <= span && dist >= 0) {
        let lo = checkStart.getTime();
        let hi = dayEnd.getTime();
        for (let i = 0; i < 16; i++) {
          const mid = (lo + hi) / 2;
          const eMid = getMoonElongationDeg(new Date(mid));
          if (normalizeDeg(eMid - eStart) < dist) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        const eventDate = new Date((lo + hi) / 2);
        const dateISO = formatDateISO(eventDate);
        const hh = String(eventDate.getHours()).padStart(2, '0');
        const mm = String(eventDate.getMinutes()).padStart(2, '0');
        const ill = getIlluminationFromElongation(target);

        events.push({
          id: `${dateISO}-${idx}`,
          dateISO,
          date: eventDate,
          phaseIndex: idx,
          phaseKey: MOON_PHASES[idx].key,
          isMajor,
          daysFromToday: dayOffset,
          timeStr: `${hh}:${mm}`,
          illuminationPct: ill,
          rigaExposurePct: ill,
        });

        if (events.length >= count) break;
      }
    }
    cursor = dayEnd;
  }

  return events;
}

export interface CalendarCellDay {
  date: Date;
  dateISO: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  lunar: LunarDayData;
}

export function getMonthGridDays(
  year: number,
  month: number,
  weekStartsOn: 'monday' | 'sunday',
  todayISO: string
): CalendarCellDay[] {
  const firstOfMonth = new Date(year, month, 1, 12, 0, 0, 0);
  const lastOfMonth = new Date(year, month + 1, 0, 12, 0, 0, 0);
  const daysInMonth = lastOfMonth.getDate();

  const firstDayOfWeek = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const leadingEmpty =
    weekStartsOn === 'monday' ? (firstDayOfWeek + 6) % 7 : firstDayOfWeek;

  const totalCells = Math.ceil((leadingEmpty + daysInMonth) / 7) * 7;
  const cells: CalendarCellDay[] = [];

  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - leadingEmpty + 1;
    const cellDate = new Date(year, month, dayOffset, 12, 0, 0, 0);
    const dateISO = formatDateISO(cellDate);
    cells.push({
      date: cellDate,
      dateISO,
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month,
      isToday: dateISO === todayISO,
      lunar: getLunarDayData(cellDate),
    });
  }

  return cells;
}

export function formatItalianDateLong(date: Date): string {
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatItalianDateShort(date: Date): string {
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatItalianMonthYear(year: number, month: number): string {
  return new Intl.DateTimeFormat('it-IT', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month, 1));
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

const CARDINALS_IT = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSO',
  'SO',
  'OSO',
  'O',
  'ONO',
  'NO',
  'NNO',
];

function azimuthToCardinal(azDeg: number): string {
  const norm = normalizeDeg(azDeg);
  const idx = Math.round(norm / 22.5) % 16;
  return CARDINALS_IT[idx];
}

export function getMoonHorizonPosition(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number
): {
  geocentricAltDeg: number;
  apparentAltDeg: number;
  azimuthDeg: number;
  cardinal: string;
} {
  const d = (date.getTime() - J2000_MS) / MS_PER_DAY;

  const lm = toRad(normalizeDeg(218.31645 + 13.17639648 * d));
  const meanElong = toRad(normalizeDeg(297.8501921 + 12.190749117 * d));
  const sunM = toRad(normalizeDeg(357.5291092 + 0.98560028 * d));
  const moonM = toRad(normalizeDeg(134.9633964 + 13.06499295 * d));
  const moonF = toRad(normalizeDeg(93.272095 + 13.22935024 * d));

  const lambdaDeg =
    toDeg(lm) +
    6.28877 * Math.sin(moonM) +
    1.27402 * Math.sin(2 * meanElong - moonM) +
    0.65831 * Math.sin(2 * meanElong) +
    0.21362 * Math.sin(2 * moonM) -
    0.18511 * Math.sin(sunM);

  const betaDeg =
    5.12812 * Math.sin(moonF) +
    0.2806 * Math.sin(moonM + moonF) +
    0.27769 * Math.sin(moonM - moonF) +
    0.17324 * Math.sin(2 * meanElong - moonF);

  const lambda = toRad(normalizeDeg(lambdaDeg));
  const beta = toRad(betaDeg);
  const eps = toRad(23.43929 - 0.000000356 * d);

  const sinDec =
    Math.sin(beta) * Math.cos(eps) + Math.cos(beta) * Math.sin(eps) * Math.sin(lambda);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const ra = Math.atan2(
    Math.sin(lambda) * Math.cos(eps) - Math.tan(beta) * Math.sin(eps),
    Math.cos(lambda)
  );

  const gmstDeg = normalizeDeg(280.46061837 + 360.98564736629 * d);
  const lst = toRad(normalizeDeg(gmstDeg + longitudeDeg));
  const hourAngle = lst - ra;

  const lat = toRad(latitudeDeg);
  const sinAlt =
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hourAngle);
  const geocentricAltRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const geocentricAltDeg = toDeg(geocentricAltRad);
  const apparentAltDeg = geocentricAltDeg - 0.9507 * Math.cos(geocentricAltRad);

  const azRad = Math.atan2(
    Math.sin(hourAngle),
    Math.cos(hourAngle) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)
  );
  const azimuthDeg = normalizeDeg(toDeg(azRad) + 180);

  return {
    geocentricAltDeg,
    apparentAltDeg,
    azimuthDeg,
    cardinal: azimuthToCardinal(azimuthDeg),
  };
}

function formatTimeHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(
    2,
    '0'
  )}`;
}

export function getMoonHorizonTimes(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  nowRef: Date = new Date()
): MoonHorizonTimes {
  const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  const RISE_SET_THRESHOLD = 0.125;
  const STEP_MIN = 15;
  const STEPS = (24 * 60) / STEP_MIN;

  let moonriseDate: Date | null = null;
  let moonsetDate: Date | null = null;
  let maxAlt = -90;
  let transitDate: Date | null = null;

  let prevMs = dayStart.getTime();
  let prevPos = getMoonHorizonPosition(new Date(prevMs), latitudeDeg, longitudeDeg);
  maxAlt = prevPos.apparentAltDeg;
  transitDate = new Date(prevMs);

  for (let i = 1; i <= STEPS; i++) {
    const curMs = dayStart.getTime() + i * STEP_MIN * 60000;
    const curPos = getMoonHorizonPosition(new Date(curMs), latitudeDeg, longitudeDeg);

    if (curPos.apparentAltDeg > maxAlt) {
      maxAlt = curPos.apparentAltDeg;
      transitDate = new Date(curMs);
    }

    const prevAbove = prevPos.geocentricAltDeg >= RISE_SET_THRESHOLD;
    const curAbove = curPos.geocentricAltDeg >= RISE_SET_THRESHOLD;

    if (!prevAbove && curAbove && !moonriseDate) {
      let lo = prevMs;
      let hi = curMs;
      for (let b = 0; b < 10; b++) {
        const mid = (lo + hi) / 2;
        const mPos = getMoonHorizonPosition(new Date(mid), latitudeDeg, longitudeDeg);
        if (mPos.geocentricAltDeg >= RISE_SET_THRESHOLD) hi = mid;
        else lo = mid;
      }
      moonriseDate = new Date((lo + hi) / 2);
    } else if (prevAbove && !curAbove && !moonsetDate) {
      let lo = prevMs;
      let hi = curMs;
      for (let b = 0; b < 10; b++) {
        const mid = (lo + hi) / 2;
        const mPos = getMoonHorizonPosition(new Date(mid), latitudeDeg, longitudeDeg);
        if (mPos.geocentricAltDeg >= RISE_SET_THRESHOLD) lo = mid;
        else hi = mid;
      }
      moonsetDate = new Date((lo + hi) / 2);
    }

    prevMs = curMs;
    prevPos = curPos;
  }

  const currentPos = getMoonHorizonPosition(nowRef, latitudeDeg, longitudeDeg);

  return {
    moonriseStr: moonriseDate ? formatTimeHHMM(moonriseDate) : null,
    transitStr: transitDate ? formatTimeHHMM(transitDate) : null,
    moonsetStr: moonsetDate ? formatTimeHHMM(moonsetDate) : null,
    maxAltitudeDeg: Math.round(maxAlt),
    currentAltitudeDeg: Math.round(currentPos.apparentAltDeg),
    currentAzimuthDeg: Math.round(currentPos.azimuthDeg),
    currentAzimuthCardinal: currentPos.cardinal,
    isAboveHorizon: currentPos.geocentricAltDeg >= RISE_SET_THRESHOLD,
  };
}

export function getScheduledLunarAlerts(
  fromDate: Date,
  notifConfig: NotificationConfig,
  location: UserLocation | null,
  customPhases: Partial<Record<PhaseKey, CustomPhaseOverride>> = {},
  count = 6
): ScheduledLunarAlert[] {
  const majorEvents = getUpcomingLunarEvents(fromDate, 12, true);
  const alerts: ScheduledLunarAlert[] = [];

  for (const ev of majorEvents) {
    const key = ev.phaseKey;
    if (
      (key === 'luna_piena' && !notifConfig.phases.luna_piena) ||
      (key === 'riga_nuova' && !notifConfig.phases.riga_nuova) ||
      (key === 'primo_quarto' && !notifConfig.phases.primo_quarto) ||
      (key === 'ultimo_quarto' && !notifConfig.phases.ultimo_quarto)
    ) {
      continue;
    }

    const phaseDef = MOON_PHASES[ev.phaseIndex];
    const phaseName = customPhases[key]?.name?.trim() || phaseDef.defaultName;
    let triggerDate = new Date(ev.date.getTime());
    let reasonLabel = 'Al culmine esatto della fase';

    if (notifConfig.timingMode === 'lead_hours') {
      triggerDate = new Date(ev.date.getTime() - notifConfig.leadHours * 3600000);
      reasonLabel = `${notifConfig.leadHours} ${
        notifConfig.leadHours === 1 ? 'ora' : 'ore'
      } prima del culmine`;
    } else if (notifConfig.timingMode === 'at_moonrise' && location) {
      const horizon = getMoonHorizonTimes(
        ev.date,
        location.latitude,
        location.longitude,
        fromDate
      );
      if (horizon.moonriseStr) {
        const [hh, mm] = horizon.moonriseStr.split(':').map(Number);
        triggerDate = new Date(
          ev.date.getFullYear(),
          ev.date.getMonth(),
          ev.date.getDate(),
          hh,
          mm,
          0,
          0
        );
        reasonLabel = `Al sorgere della Luna (${location.label})`;
      } else {
        reasonLabel = 'Culmine locale (sorgere oltre la mezzanotte)';
      }
    }

    if (triggerDate.getTime() < fromDate.getTime() - 60000) {
      continue;
    }

    alerts.push({
      id: `${ev.id}-${notifConfig.timingMode}-${notifConfig.leadHours}`,
      phaseIndex: ev.phaseIndex,
      phaseKey: key,
      phaseName,
      triggerDate,
      triggerDateISO: formatDateISO(triggerDate),
      triggerTimeStr: formatTimeHHMM(triggerDate),
      reasonLabel,
      rigaExposurePct: ev.rigaExposurePct,
    });

    if (alerts.length >= count) break;
  }

  return alerts;
}
