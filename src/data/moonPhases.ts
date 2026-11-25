import type {
  AppConfig,
  FontPairingId,
  MoonPhaseDefinition,
  ThemeColors,
  ThemePresetId,
} from '../types/lunar';

export const MOON_SPRITE_IMAGE_PATH = '/assets/aistudio/Senza_titolo_36a593fb.jpg';

export const MOON_PHASES: MoonPhaseDefinition[] = [
  {
    index: 0,
    key: 'riga_nuova',
    defaultName: 'Riga Nuova',
    astronomicalName: 'Novilunio',
    subtitle: 'Copertura totale dell’orizzonte tessile',
    rigaExposureRange: '0% – 5%',
    beltTension: 'Serrata al quarto foro',
    denimHeight: 'Vita alta disciplinata',
    shirtMargin: '+4 cm oltre la fibbia',
    postureAlert: 'Stabilità assoluta',
    ironicDescription:
      'Oscuramento completo della riga. La maglietta scende ben oltre la cintura in pelle nera e i jeans restano saldi al loro posto, anche durante un piegamento imprevisto.',
    celestialAdvice:
      'Giorno ideale per lavori sotto il lavandino, traslochi e giardinaggio senza rischi panoramici.',
    gridRow: 0,
    gridCol: 0,
  },
  {
    index: 1,
    key: 'riga_crescente',
    defaultName: 'Riga Crescente',
    astronomicalName: 'Luna Crescente',
    subtitle: 'Primo spiraglio crepuscolare sopra il denim',
    rigaExposureRange: '6% – 34%',
    beltTension: 'Normale · Leggero gioco laterale',
    denimHeight: 'Allineamento standard',
    shirtMargin: '0 cm · Margine critico',
    postureAlert: 'Allerta lieve in flessione',
    ironicDescription:
      'Il tessuto inizia a risalire timidamente verso la zona lombare. Una sottile fessura verticale fa capolino al minimo allungamento delle braccia.',
    celestialAdvice:
      'Evita di raccogliere chiavi cadute piegando la schiena; prediligi un elegante piegamento sulle ginocchia.',
    gridRow: 0,
    gridCol: 1,
  },
  {
    index: 2,
    key: 'primo_quarto',
    defaultName: 'Primo Quarto',
    astronomicalName: 'Primo Quarto',
    subtitle: 'Equilibrio a metà strada tra decoro e rivelazione',
    rigaExposureRange: '35% – 64%',
    beltTension: 'Sotto pressione moderata',
    denimHeight: 'Scorrimento di 1,5 cm',
    shirtMargin: '−2 cm sopra il passante centrale',
    postureAlert: 'Visibilità laterale e centrale',
    ironicDescription:
      'Metà della riga è ormai visibile agli osservatori alle tue spalle. La cintura resiste, ma il bordo inferiore della felpa sembra avere volontà propria.',
    celestialAdvice:
      'Scegli sedie con schienale alto nei caffè e controlla lo specchio prima di accovacciarti.',
    gridRow: 0,
    gridCol: 2,
  },
  {
    index: 3,
    key: 'gibbosa_crescente',
    defaultName: 'Gibbosa Crescente',
    astronomicalName: 'Gibbosa Crescente',
    subtitle: 'Espansione lombare prima del culmine',
    rigaExposureRange: '65% – 92%',
    beltTension: 'Tensione al limite',
    denimHeight: 'Sotto la linea dell’orizzonte',
    shirtMargin: '−4,5 cm arrotolata',
    postureAlert: 'Rischio abbaglio elevato',
    ironicDescription:
      'L’orbita del denim cede alla gravità mentre la maglietta si raccoglie in pieghe orizzontali. Mancano pochi gradi all’apparizione integrale.',
    celestialAdvice:
      'Rimanda ogni ispezione di prese elettriche rasoterra. Indossa una canottiera di sicurezza.',
    gridRow: 0,
    gridCol: 3,
  },
  {
    index: 4,
    key: 'luna_piena',
    defaultName: 'Luna Piena',
    astronomicalName: 'Plenilunio',
    subtitle: 'Massima esposizione astronomica e plenilunio idraulico',
    rigaExposureRange: '93% – 100%',
    beltTension: 'Simbolica · Puramente ornamentale',
    denimHeight: 'Bassa marea permanente',
    shirtMargin: '−7 cm · Ritiro completo',
    postureAlert: 'Massimo splendore in sala',
    ironicDescription:
      'Culmine assoluto del ciclo sinodico. Entrambi gli emisferi lombari emergono in piena luminosità sopra la cintura, con la celebre riga verticale al centro esatto del campo visivo.',
    celestialAdvice:
      'Onora il plenilunio restando in piedi oppure abbraccia con fierezza il mito dell’idraulico.',
    gridRow: 1,
    gridCol: 0,
  },
  {
    index: 5,
    key: 'gibbosa_calante',
    defaultName: 'Gibbosa Calante',
    astronomicalName: 'Gibbosa Calante',
    subtitle: 'Inizio del rientro posturale',
    rigaExposureRange: '65% – 92%',
    beltTension: 'In recupero progressivo',
    denimHeight: 'Risalita lenta',
    shirtMargin: '−3,5 cm in discesa',
    postureAlert: 'Fase di assestamento',
    ironicDescription:
      'Dopo gli eccessi della Luna Piena, un gesto istintivo tira verso il basso l’orlo della maglietta. La curva rimane generosa ma la tendenza è al rientro.',
    celestialAdvice:
      'Momento propizio per stringere la cintura di un buco e ritrovare la compostezza verticale.',
    gridRow: 1,
    gridCol: 1,
  },
  {
    index: 6,
    key: 'ultimo_quarto',
    defaultName: 'Ultimo Quarto',
    astronomicalName: 'Ultimo Quarto',
    subtitle: 'Ultima finestra visiva prima del tramonto',
    rigaExposureRange: '35% – 64%',
    beltTension: 'Stabile · Controllo ripristinato',
    denimHeight: 'Quasi in asse',
    shirtMargin: '−1 cm · Sfioramento',
    postureAlert: 'Esposizione residua',
    ironicDescription:
      'Resta solo il tracciato essenziale della riga appena sopra il passante centrale dei jeans. Il tessuto riconquista terreno con eleganza minimalista.',
    celestialAdvice:
      'Ottima giornata per fare ordine nei cassetti bassi senza allarmare i presenti.',
    gridRow: 1,
    gridCol: 2,
  },
  {
    index: 7,
    key: 'cala_riga',
    defaultName: 'Cala-Riga',
    astronomicalName: 'Luna Calante',
    subtitle: 'Scomparsa crepuscolare prima del nuovo ciclo',
    rigaExposureRange: '6% – 34%',
    beltTension: 'Salda e disciplinata',
    denimHeight: 'Protezione quasi completa',
    shirtMargin: '+2 cm in sovrapposizione',
    postureAlert: 'Quiete prima del novilunio',
    ironicDescription:
      'Ultimo riflesso quasi impercettibile. La maglietta torna a coprire la cintura, lasciando soltanto la memoria del ciclo appena trascorso.',
    celestialAdvice:
      'Fai bilancio del mese nel diario prima che la Riga Nuova azzeri ogni traccia.',
    gridRow: 1,
    gridCol: 3,
  },
];

export const THEME_PRESETS: Record<
  Exclude<ThemePresetId, 'custom'>,
  { label: string; subtitle: string; colors: ThemeColors }
> = {
  'obsidian-gold': {
    label: 'Nero Opaco & Oro',
    subtitle: 'Scuro totale con accenti oro satinato',
    colors: {
      canvas: '#09090B',
      surface: '#111115',
      elevated: '#18181E',
      hairline: '#24242C',
      text: '#F4F1EA',
      muted: '#9A968E',
      accent: '#D4AF37',
      accentText: '#09090B',
    },
  },
  'midnight-navy': {
    label: 'Blu Notte Lunare',
    subtitle: 'Coordinato al fondo dell’illustrazione originale',
    colors: {
      canvas: '#04142E',
      surface: '#081D3F',
      elevated: '#0D2650',
      hairline: '#1B3A6B',
      text: '#F5F4EE',
      muted: '#99ABC9',
      accent: '#E2C066',
      accentText: '#04142E',
    },
  },
  'archival-ivory': {
    label: 'Carta d’Archivio',
    subtitle: 'Chiaro editoriale su avorio e inchiostro',
    colors: {
      canvas: '#F8F6F0',
      surface: '#EFECE3',
      elevated: '#FFFFFF',
      hairline: '#DCD6C8',
      text: '#191816',
      muted: '#6D6960',
      accent: '#8C6A1D',
      accentText: '#FFFFFF',
    },
  },
  'graphite-silver': {
    label: 'Grafite & Argento',
    subtitle: 'Monocromo antracite ad alto rigore',
    colors: {
      canvas: '#121316',
      surface: '#1A1C20',
      elevated: '#22252B',
      hairline: '#2F333B',
      text: '#F2F4F7',
      muted: '#9298A4',
      accent: '#C9D1DD',
      accentText: '#121316',
    },
  },
};

export const FONT_PAIRINGS: Record<
  FontPairingId,
  { label: string; description: string; display: string; body: string; mono: string }
> = {
  editorial: {
    label: 'Editoriale Classico',
    description: 'Cormorant Garamond · Plus Jakarta Sans · JetBrains Mono',
    display: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
  technical: {
    label: 'Osservatorio Tecnico',
    description: 'Playfair Display · DM Sans · JetBrains Mono',
    display: '"Playfair Display", Georgia, serif',
    body: '"DM Sans", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
  geometric: {
    label: 'Minimal Contemporaneo',
    description: 'Outfit · Manrope · JetBrains Mono',
    display: '"Outfit", system-ui, sans-serif',
    body: '"Manrope", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
};

export const DEFAULT_APP_CONFIG: AppConfig = {
  presetId: 'obsidian-gold',
  colors: { ...THEME_PRESETS['obsidian-gold'].colors },
  typography: {
    pairing: 'editorial',
    scale: 'standard',
  },
  borders: {
    style: 'solid',
    width: 1,
    radius: 'subtle',
    medallionRing: 'gold',
  },
  calendar: {
    weekStartsOn: 'monday',
    showPhaseNamesOnGrid: true,
    showExposureBarOnGrid: true,
  },
  customPhases: {},
};

export const JOURNAL_MOOD_PRESETS = [
  'Postura impeccabile',
  'Cintura allentata',
  'Piegamento critico',
  'Eclissi tessile',
  'Allerta denim',
] as const;

export const DEFAULT_NOTIFICATION_CONFIG = {
  enabled: false,
  phases: {
    luna_piena: true,
    riga_nuova: true,
    primo_quarto: false,
    ultimo_quarto: false,
  },
  timingMode: 'at_peak' as const,
  leadHours: 3 as const,
};

export const CITY_LOCATION_PRESETS = [
  { label: 'Roma', latitude: 41.9028, longitude: 12.4964 },
  { label: 'Milano', latitude: 45.4642, longitude: 9.19 },
  { label: 'Napoli', latitude: 40.8518, longitude: 14.2681 },
  { label: 'Torino', latitude: 45.0703, longitude: 7.6869 },
  { label: 'Palermo', latitude: 38.1157, longitude: 13.3615 },
] as const;

