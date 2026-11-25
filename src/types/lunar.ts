export type PhaseKey =
  | 'riga_nuova'
  | 'riga_crescente'
  | 'primo_quarto'
  | 'gibbosa_crescente'
  | 'luna_piena'
  | 'gibbosa_calante'
  | 'ultimo_quarto'
  | 'cala_riga';

export interface MoonPhaseDefinition {
  index: number;
  key: PhaseKey;
  defaultName: string;
  astronomicalName: string;
  subtitle: string;
  rigaExposureRange: string;
  beltTension: string;
  denimHeight: string;
  shirtMargin: string;
  postureAlert: string;
  ironicDescription: string;
  celestialAdvice: string;
  gridRow: 0 | 1;
  gridCol: 0 | 1 | 2 | 3;
}

export interface LunarDayData {
  dateISO: string;
  date: Date;
  elongationDeg: number;
  cycleAgeDays: number;
  cycleProgress: number;
  illuminationPct: number;
  rigaExposurePct: number;
  phaseIndex: number;
  phaseKey: PhaseKey;
  isWaxing: boolean;
  exactMilestone: {
    phaseIndex: number;
    label: string;
    timeStr: string;
  } | null;
}

export interface LunarForecastEvent {
  id: string;
  dateISO: string;
  date: Date;
  phaseIndex: number;
  phaseKey: PhaseKey;
  isMajor: boolean;
  daysFromToday: number;
  timeStr: string;
  illuminationPct: number;
  rigaExposurePct: number;
}

export interface JournalEntry {
  dateISO: string;
  note: string;
  alignment: 1 | 2 | 3 | 4 | 5;
  moodTag: string;
  updatedAt: string;
}

export type ThemePresetId =
  | 'obsidian-gold'
  | 'midnight-navy'
  | 'archival-ivory'
  | 'graphite-silver'
  | 'custom';

export type FontPairingId = 'editorial' | 'technical' | 'geometric';
export type ScaleDensity = 'compact' | 'standard' | 'airy';
export type BorderLineStyle = 'solid' | 'double' | 'dashed' | 'none';
export type BorderRadiusPreset = 'sharp' | 'subtle' | 'soft' | 'round';
export type MedallionRingStyle = 'gold' | 'accent' | 'minimal' | 'double' | 'none';

export interface ThemeColors {
  canvas: string;
  surface: string;
  elevated: string;
  hairline: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
}

export interface CustomPhaseOverride {
  name: string;
  description: string;
}

export interface AppConfig {
  presetId: ThemePresetId;
  colors: ThemeColors;
  typography: {
    pairing: FontPairingId;
    scale: ScaleDensity;
  };
  borders: {
    style: BorderLineStyle;
    width: 1 | 2;
    radius: BorderRadiusPreset;
    medallionRing: MedallionRingStyle;
  };
  calendar: {
    weekStartsOn: 'monday' | 'sunday';
    showPhaseNamesOnGrid: boolean;
    showExposureBarOnGrid: boolean;
  };
  customPhases: Partial<Record<PhaseKey, CustomPhaseOverride>>;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  label: string;
  source: 'gps' | 'manual' | 'preset';
  updatedAt: string;
}

export interface MoonHorizonTimes {
  moonriseStr: string | null;
  transitStr: string | null;
  moonsetStr: string | null;
  maxAltitudeDeg: number;
  currentAltitudeDeg: number;
  currentAzimuthDeg: number;
  currentAzimuthCardinal: string;
  isAboveHorizon: boolean;
}

export type NotificationTimingMode = 'at_peak' | 'at_moonrise' | 'lead_hours';

export interface NotificationConfig {
  enabled: boolean;
  phases: {
    luna_piena: boolean;
    riga_nuova: boolean;
    primo_quarto: boolean;
    ultimo_quarto: boolean;
  };
  timingMode: NotificationTimingMode;
  leadHours: 1 | 3 | 12;
}

export interface ScheduledLunarAlert {
  id: string;
  phaseIndex: number;
  phaseKey: PhaseKey;
  phaseName: string;
  triggerDate: Date;
  triggerDateISO: string;
  triggerTimeStr: string;
  reasonLabel: string;
  rigaExposurePct: number;
}

