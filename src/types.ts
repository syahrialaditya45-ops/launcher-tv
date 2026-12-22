export type LanguageCode = "id" | "en" | "ja" | "es";

export type LayoutMode = "dock" | "grid" | "rows";
export type TileSize = "sm" | "md" | "lg";
export type ClockStyle = "editorial" | "minimal" | "compact";
export type ScreensaverClockStyle = "minimal" | "serif" | "analog" | "none";
export type ContentRating = "G" | "PG" | "PG-13" | "R";
export type AccentTone = "amber" | "sky" | "sage" | "rose" | "slate";

export type SettingsTab =
  | "appearance"
  | "screensaver"
  | "profiles"
  | "parental"
  | "smarthome"
  | "reports"
  | "system";

export interface WallpaperOption {
  id: string;
  name: string;
  url: string;
  mood: string;
  isCustom?: boolean;
}

export interface TvApp {
  id: string;
  name: string;
  category: "streaming" | "music" | "kids" | "utility" | "education" | "games";
  iconKey:
    | "film"
    | "play"
    | "music"
    | "globe"
    | "sparkles"
    | "book"
    | "palette"
    | "image"
    | "gamepad"
    | "radio"
    | "tv"
    | "cloud"
    | "home"
    | "compass";
  accentBg: string;
  accentFg: string;
  kidsSafe: boolean;
  descriptionKey: string;
}

export interface MovieItem {
  id: string;
  title: string;
  genre: string;
  year: number;
  durationMin: number;
  rating: ContentRating;
  director: string;
  synopsis: Record<LanguageCode, string> | string;
  imageUrl?: string;
  palette: "slate" | "amber" | "emerald" | "indigo" | "rose" | "ocean";
  kidsSafe: boolean;
  isAiPick?: boolean;
}

export interface ViewingDay {
  dayIndex: number; // 0=Mon ... 6=Sun
  minutes: number;
}

export interface ParentalConfig {
  dailyLimitMinutes: number;
  maxRating: ContentRating;
  bedtimeEnabled: boolean;
  bedtimeStart: string; // "21:00"
  bedtimeEnd: string;   // "06:30"
  lockedAppIds: string[];
}

export interface ScreensaverConfig {
  selectedWallpaperIds: string[];
  clockStyle: ScreensaverClockStyle;
  intervalSec: number;
  idleMinutes: number; // 0 = off
  dimPercent: number;
  kenBurns: boolean;
  customQuote: string;
}

export interface ProfileAppearance {
  wallpaperId: string;
  wallpaperDim: number;
  wallpaperBlur: number;
  layoutMode: LayoutMode;
  tileSize: TileSize;
  gridColumns: number;
  clockStyle: ClockStyle;
  hour24: boolean;
  accentTone: AccentTone;
  appOrder: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  isKids: boolean;
  language: LanguageCode;
  favoriteGenres: string[];
  appearance: ProfileAppearance;
  parental: ParentalConfig;
  watchedTodayMinutes: number;
  weeklyMinutes: ViewingDay[];
  genreMinutes: Record<string, number>;
  peakHour: string;
}

export interface SmartHomeDevice {
  id: string;
  nameKey: string;
  customName: string;
  roomKey: string;
  type: "light" | "curtain" | "audio" | "climate";
  isOn: boolean;
  level: number; // 0-100 brightness / volume / closed % / temp mapped
}

export interface SmartHomeState {
  devices: SmartHomeDevice[];
  autoDimOnMovie: boolean;
  cinemaDimLevel: number;
  autoCloseCurtains: boolean;
  cinemaModeActive: boolean;
}

export interface AutoUpdateConfig {
  enabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  lastChecked: string;
  currentVersion: string;
  status: "idle" | "checking" | "downloading" | "installed" | "uptodate";
  progress: number;
  pendingVersion: string | null;
}

export interface GazeConfig {
  enabled: boolean;
  pauseDelaySec: number; // 2, 4, 6
  useWebcam: boolean;
}

export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  high: number;
  low: number;
  humidity: number;
  windKmh: number;
  condition: string;
  weatherCode: number;
  isDay: boolean;
  updatedAt: string;
}

export interface AssistantActionResponse {
  action:
    | "open_app"
    | "play_movie"
    | "search_movies"
    | "toggle_light"
    | "set_lights_cinema"
    | "set_sleep_timer"
    | "open_screensaver"
    | "switch_profile"
    | "enter_kids_mode"
    | "change_language"
    | "change_wallpaper"
    | "open_settings"
    | "open_report"
    | "toggle_gaze"
    | "show_weather"
    | "answer";
  reply: string;
  targetId?: string;
  value?: string;
  searchTerm?: string;
  minutes?: number;
  tab?: SettingsTab;
}

export interface LauncherState {
  profiles: UserProfile[];
  activeProfileId: string;
  familyPin: string;
  customWallpapers: WallpaperOption[];
  screensaver: ScreensaverConfig;
  smartHome: SmartHomeState;
  autoUpdate: AutoUpdateConfig;
  gaze: GazeConfig;
  weatherCity: string;
  soundEnabled: boolean;
  sleepTimerEndsAt: number | null;
  sleepAtEndOfMovie: boolean;
}
