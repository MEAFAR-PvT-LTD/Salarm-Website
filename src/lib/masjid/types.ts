export type SalahType =
  | "FAJR"
  | "SUNRISE"
  | "DHUHR"
  | "ASR"
  | "MAGHRIB"
  | "ISHA"
  | "JUMA";

export type AnchorEvent =
  | "FAJR"
  | "SUNRISE"
  | "DHUHR"
  | "ASR_SHAFI"
  | "ASR_HANAFI"
  | "MAGHRIB"
  | "ISHA";

export type RoundingDirection = "NEAREST" | "UP" | "DOWN";

export type BoundaryType = "NO_LATER_THAN" | "NO_EARLIER_THAN";

export type HighLatitudeRuleName =
  | "AUTO"
  | "MIDDLE_OF_THE_NIGHT"
  | "SEVENTH_OF_THE_NIGHT"
  | "TWILIGHT_ANGLE";

export type MadhabName = "SHAFI" | "HANAFI";

export type CalculationMethodName =
  | "MUSLIM_WORLD_LEAGUE"
  | "EGYPTIAN"
  | "KARACHI"
  | "UMM_AL_QURA"
  | "DUBAI"
  | "MOON_SIGHTING_COMMITTEE"
  | "NORTH_AMERICA"
  | "KUWAIT"
  | "QATAR"
  | "SINGAPORE"
  | "OTHER";

export interface RelationalAnchor {
  basicEvent: AnchorEvent | null;
  masjidEventId?: number | null;
  isMax: boolean;
}

export interface RelationalCalculation {
  offsetMinutes: number;
  roundingDirection: RoundingDirection | null;
  roundingIntervalMinutes: number;
  adjustmentMinutes: number;
}

export interface RelationalClip {
  anchor: RelationalAnchor;
  offsetMinutes: number;
  roundingDirection: RoundingDirection | null;
  roundingIntervalMinutes: number;
  boundaryType: BoundaryType | null;
}

export interface RelationalDefinition {
  isFixedTime: boolean;
  fixedHour: number;
  fixedMinute: number;
  anchor: RelationalAnchor;
  calculation: RelationalCalculation;
  clip?: RelationalClip | null;
}

export interface MasjidEvent {
  salahType: SalahType;
  isSelected: boolean;
  isManuallyDeselected: boolean;
  definition: RelationalDefinition;
}

export interface MasjidInterval {
  startDay: number;
  endDay: number;
}

export interface Masjid {
  name: string;
  showMasjidEvents: boolean;
  intervalsCount: 2 | 3;
  boundary1: number;
  boundary2: number;
  iconUri?: string | null;
  latitude: number;
  longitude: number;
  address?: string | null;
  cityName?: string | null;
  countryName?: string | null;
  timezoneId: string | null;
  calcMethod: string;
  madhab: MadhabName;
  highLatitudeRule: HighLatitudeRuleName;
  displayName?: string | null;
  subtitle?: string | null;
  footerTextFront?: string | null;
  footerTextBack?: string | null;
}

export interface ParsedMasjidResult {
  masjid: Masjid;
  events: MasjidEvent[];
  hasValidLocation: boolean;
  warnings: string[];
  rawQueryString: string;
}

export interface IntervalRow {
  day: number;
  fajr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface MonthGroup {
  monthName: string;
  rows: IntervalRow[];
}

export type PaperFormat = "CARD" | "A4_PORTRAIT" | "A4_LANDSCAPE";

export interface MasjidCardData {
  masjidName: string;
  subtitle: string;
  iconUri?: string | null;
  qrContent: string;
  footerTextFront: string;
  footerTextBack: string;
  isFront: boolean;
  format: PaperFormat;
  months: MonthGroup[];
}
