import { useEffect, useState } from "react";
import {
  BarChart3,
  Check,
  Download,
  Eye,
  Home,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  Tv,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  AccentTone,
  AutoUpdateConfig,
  ClockStyle,
  ContentRating,
  GazeConfig,
  LanguageCode,
  LauncherState,
  LayoutMode,
  ScreensaverClockStyle,
  ScreensaverConfig,
  SettingsTab,
  SmartHomeDevice,
  TileSize,
  TvApp,
  UserProfile,
  WallpaperOption,
} from "../types";
import { ACCENT_COLORS, APP_CATALOG, RATING_ORDER } from "../data/defaults";
import { GENRE_LIST, I18N, LANGUAGE_LABELS } from "../i18n";

interface SettingsDrawerProps {
  initialTab: SettingsTab;
  state: LauncherState;
  activeProfile: UserProfile;
  allWallpapers: WallpaperOption[];
  apps: TvApp[];
  onClose: () => void;
  onUpdateProfile: (profileId: string, updater: (p: UserProfile) => UserProfile) => void;
  onSwitchProfile: (profileId: string) => void;
  onAddProfile: (name: string, isKids: boolean, genres: string[]) => void;
  onDeleteProfile: (profileId: string) => void;
  onUploadWallpaper: (name: string, dataUrl: string) => void;
  onUpdateScreensaver: (patch: Partial<ScreensaverConfig>) => void;
  onPreviewScreensaver: () => void;
  onChangePin: (newPin: string) => void;
  onUpdateDevice: (deviceId: string, patch: Partial<SmartHomeDevice>) => void;
  onUpdateSmartHomeConfig: (patch: Partial<LauncherState["smartHome"]>) => void;
  onTestCinemaScene: (enable: boolean) => void;
  onUpdateWeatherCity: (city: string) => void;
  onToggleSound: () => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onTriggerBackgroundUpdate: () => void;
  onUpdateAutoUpdate: (patch: Partial<AutoUpdateConfig>) => void;
  onUpdateGaze: (patch: Partial<GazeConfig>) => void;
}

export function SettingsDrawer({
  initialTab,
  state,
  activeProfile,
  allWallpapers,
  onClose,
  onUpdateProfile,
  onSwitchProfile,
  onAddProfile,
  onDeleteProfile,
  onUploadWallpaper,
  onUpdateScreensaver,
  onPreviewScreensaver,
  onChangePin,
  onUpdateDevice,
  onUpdateSmartHomeConfig,
  onTestCinemaScene,
  onUpdateWeatherCity,
  onToggleSound,
  onSetSleepTimer,
  onTriggerBackgroundUpdate,
  onUpdateAutoUpdate,
  onUpdateGaze,
}: SettingsDrawerProps) {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const lang = activeProfile.language;
  const t = I18N[lang];

  const [cityInput, setCityInput] = useState(state.weatherCity);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileKids, setNewProfileKids] = useState(false);
  const [newProfileGenres, setNewProfileGenres] = useState<string[]>(["Drama", "Sci-Fi"]);
  const [pinInput, setPinInput] = useState(state.familyPin);
  const [pinSaved, setPinSaved] = useState(false);
  const [reportProfileId, setReportProfileId] = useState(activeProfile.id);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUploadWallpaper(file.name.replace(/\.[^/.]+$/, ""), reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const reportProfile = state.profiles.find((p) => p.id === reportProfileId) ?? activeProfile;
  const weeklyTotal = reportProfile.weeklyMinutes.reduce((s, d) => s + d.minutes, 0);
  const dailyAvg = Math.round(weeklyTotal / 7);
  const maxBar = Math.max(
    reportProfile.parental.dailyLimitMinutes + 20,
    ...reportProfile.weeklyMinutes.map((d) => d.minutes),
    60
  );
  const topGenreEntry = Object.entries(reportProfile.genreMinutes).sort((a, b) => b[1] - a[1])[0];

  const exportCsv = () => {
    const header = "Day,Minutes,LimitMinutes\n";
    const rows = reportProfile.weeklyMinutes
      .map((d) => `${t.reportDays[d.dayIndex]},${d.minutes},${reportProfile.parental.dailyLimitMinutes}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `layar-report-${reportProfile.name.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: "appearance", label: t.tabAppearance, icon: <Palette className="w-4 h-4" /> },
    { id: "screensaver", label: t.tabScreensaver, icon: <Tv className="w-4 h-4" /> },
    { id: "profiles", label: t.tabProfiles, icon: <Users className="w-4 h-4" /> },
    { id: "parental", label: t.tabParental, icon: <Shield className="w-4 h-4" /> },
    { id: "smarthome", label: t.tabSmartHome, icon: <Home className="w-4 h-4" /> },
    { id: "reports", label: t.tabReports, icon: <BarChart3 className="w-4 h-4" /> },
    { id: "system", label: t.tabSystem, icon: <Sliders className="w-4 h-4" /> },
  ];

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m} ${t.minutesShort}`;
    if (m === 0) return `${h} ${t.hoursShort}`;
    return `${h}${t.hoursShort} ${m}${t.minutesShort}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl h-full bg-[#0C0C0F]/98 border-l border-white/10 flex flex-col md:flex-row shadow-2xl overflow-hidden"
      >
        {/* Left Navigation Sidebar */}
        <nav className="md:w-56 border-b md:border-b-0 md:border-r border-white/10 p-5 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto shrink-0">
          <div className="hidden md:flex items-center justify-between mb-6 px-2">
            <h2 className="font-display text-lg font-medium text-white">{t.settingsTitle}</h2>
          </div>

          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? "bg-white/12 text-white font-medium"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-white/6"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          <div className="hidden md:block mt-auto pt-6 px-2 border-t border-white/10 text-[11px] text-zinc-500">
            <p className="text-zinc-300 font-medium">Layar TV Launcher</p>
            <p className="mt-1">v{state.autoUpdate.currentVersion}</p>
            <p className="mt-2 leading-relaxed">@desain by. Syahrial Aditya Azhar</p>
          </div>
        </nav>

        {/* Right Panel Body */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-white/10">
            <h3 className="font-display text-xl font-medium text-white">
              {tabs.find((x) => x.id === tab)?.label}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 space-y-8">
            {/* APPEARANCE TAB */}
            {tab === "appearance" && (
              <>
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-zinc-200">{t.wallpaper}</h4>
                    <label className="flex items-center gap-2 text-xs text-zinc-300 hover:text-white cursor-pointer px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t.uploadWallpaper}</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {allWallpapers.map((wp) => {
                      const active = activeProfile.appearance.wallpaperId === wp.id;
                      return (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() =>
                            onUpdateProfile(activeProfile.id, (p) => ({
                              ...p,
                              appearance: { ...p.appearance, wallpaperId: wp.id },
                            }))
                          }
                          className={`group relative rounded-xl overflow-hidden aspect-video text-left transition-all ${
                            active ? "ring-2 ring-white scale-[1.02]" : "opacity-80 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={wp.url}
                            alt={wp.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                            <span className="text-xs font-medium text-white truncate">{wp.name}</span>
                            {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6 pt-2">
                    <label className="space-y-2 block">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>{t.wallpaperDim}</span>
                        <span className="tabular-nums text-zinc-200">{activeProfile.appearance.wallpaperDim}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={80}
                        value={activeProfile.appearance.wallpaperDim}
                        onChange={(e) =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            appearance: { ...p.appearance, wallpaperDim: Number(e.target.value) },
                          }))
                        }
                        className="tv-slider w-full"
                      />
                    </label>

                    <label className="space-y-2 block">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>{t.wallpaperBlur}</span>
                        <span className="tabular-nums text-zinc-200">{activeProfile.appearance.wallpaperBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={activeProfile.appearance.wallpaperBlur}
                        onChange={(e) =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            appearance: { ...p.appearance, wallpaperBlur: Number(e.target.value) },
                          }))
                        }
                        className="tv-slider w-full"
                      />
                    </label>
                  </div>
                </section>

                <hr className="border-white/10" />

                {/* Layout mode */}
                <section className="space-y-4">
                  <h4 className="text-sm font-medium text-zinc-200">{t.layoutMode}</h4>
                  <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-white/5">
                    {(["dock", "grid", "rows"] as LayoutMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            appearance: { ...p.appearance, layoutMode: mode },
                          }))
                        }
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          activeProfile.appearance.layoutMode === mode
                            ? "bg-white text-zinc-950"
                            : "text-zinc-300 hover:text-white"
                        }`}
                      >
                        {mode === "dock" ? t.layoutDock : mode === "grid" ? t.layoutGrid : t.layoutRows}
                      </button>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <span className="text-xs text-zinc-400">{t.tileSize}</span>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/5">
                        {(["sm", "md", "lg"] as TileSize[]).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              onUpdateProfile(activeProfile.id, (p) => ({
                                ...p,
                                appearance: { ...p.appearance, tileSize: sz },
                              }))
                            }
                            className={`py-1.5 rounded-lg text-xs font-medium uppercase ${
                              activeProfile.appearance.tileSize === sz
                                ? "bg-white/18 text-white"
                                : "text-zinc-400 hover:text-white"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {activeProfile.appearance.layoutMode === "grid" && (
                      <label className="space-y-2 block">
                        <div className="flex justify-between text-xs text-zinc-400">
                          <span>{t.columns}</span>
                          <span className="tabular-nums text-zinc-200">{activeProfile.appearance.gridColumns}</span>
                        </div>
                        <input
                          type="range"
                          min={3}
                          max={6}
                          step={1}
                          value={activeProfile.appearance.gridColumns}
                          onChange={(e) =>
                            onUpdateProfile(activeProfile.id, (p) => ({
                              ...p,
                              appearance: { ...p.appearance, gridColumns: Number(e.target.value) },
                            }))
                          }
                          className="tv-slider w-full"
                        />
                      </label>
                    )}
                  </div>
                </section>

                <hr className="border-white/10" />

                {/* Clock & Accent & Language */}
                <section className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-zinc-200">{t.clockStyle}</h4>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/5">
                      {(["editorial", "minimal", "compact"] as ClockStyle[]).map((cs) => (
                        <button
                          key={cs}
                          type="button"
                          onClick={() =>
                            onUpdateProfile(activeProfile.id, (p) => ({
                              ...p,
                              appearance: { ...p.appearance, clockStyle: cs },
                            }))
                          }
                          className={`py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                            activeProfile.appearance.clockStyle === cs
                              ? "bg-white/18 text-white"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {cs === "editorial" ? t.clockEditorial : cs === "minimal" ? t.clockMinimal : t.clockCompact}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProfile(activeProfile.id, (p) => ({
                          ...p,
                          appearance: { ...p.appearance, hour24: !p.appearance.hour24 },
                        }))
                      }
                      className="flex items-center justify-between w-full py-2 text-xs text-zinc-300"
                    >
                      <span>{t.format24h}</span>
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                          activeProfile.appearance.hour24 ? "bg-white" : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full transition-transform ${
                            activeProfile.appearance.hour24
                              ? "translate-x-4 bg-zinc-950"
                              : "translate-x-0 bg-white"
                          }`}
                        />
                      </span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-zinc-200">{t.accentTone}</h4>
                    <div className="flex items-center gap-3">
                      {(Object.keys(ACCENT_COLORS) as AccentTone[]).map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          title={ACCENT_COLORS[tone].label}
                          onClick={() =>
                            onUpdateProfile(activeProfile.id, (p) => ({
                              ...p,
                              appearance: { ...p.appearance, accentTone: tone },
                            }))
                          }
                          style={{ backgroundColor: ACCENT_COLORS[tone].hex }}
                          className={`w-8 h-8 rounded-full transition-transform ${
                            activeProfile.appearance.accentTone === tone
                              ? "ring-2 ring-white ring-offset-2 ring-offset-[#0C0C0F] scale-110"
                              : "opacity-75 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="pt-2 space-y-2">
                      <span className="text-xs text-zinc-400">{t.language}</span>
                      <div className="grid grid-cols-2 gap-2">
                        {(["id", "en", "ja", "es"] as LanguageCode[]).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() =>
                              onUpdateProfile(activeProfile.id, (p) => ({ ...p, language: code }))
                            }
                            className={`py-2 px-3 rounded-lg text-xs font-medium text-left transition-colors ${
                              activeProfile.language === code
                                ? "bg-white text-zinc-950"
                                : "bg-white/6 text-zinc-300 hover:bg-white/12"
                            }`}
                          >
                            {LANGUAGE_LABELS[code]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-white/10" />

                {/* Weather city & sound */}
                <section className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <span className="text-xs text-zinc-400">{t.weatherCity}</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cityInput}
                        onChange={(e) => setCityInput(e.target.value)}
                        className="flex-1 bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/40"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateWeatherCity(cityInput.trim() || "Jakarta")}
                        className="px-3.5 py-2 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-medium text-white whitespace-nowrap"
                      >
                        {t.updateCity}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className="flex items-center justify-between w-full py-2 text-xs text-zinc-300"
                    >
                      <span>{t.remoteSound}</span>
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                          state.soundEnabled ? "bg-white" : "bg-white/20"
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full transition-transform ${
                            state.soundEnabled ? "translate-x-4 bg-zinc-950" : "translate-x-0 bg-white"
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                </section>
              </>
            )}

            {/* SCREENSAVER TAB */}
            {tab === "screensaver" && (
              <div className="space-y-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-zinc-400 max-w-md">{t.ssSlides}</p>
                  <button
                    type="button"
                    onClick={onPreviewScreensaver}
                    className="px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-medium hover:bg-zinc-200 transition-colors whitespace-nowrap"
                  >
                    {t.ssPreview}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {allWallpapers.map((wp) => {
                    const selected = state.screensaver.selectedWallpaperIds.includes(wp.id);
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => {
                          const exists = state.screensaver.selectedWallpaperIds.includes(wp.id);
                          const next = exists
                            ? state.screensaver.selectedWallpaperIds.filter((id) => id !== wp.id)
                            : [...state.screensaver.selectedWallpaperIds, wp.id];
                          if (next.length > 0) {
                            onUpdateScreensaver({ selectedWallpaperIds: next });
                          }
                        }}
                        className={`relative rounded-xl overflow-hidden aspect-video text-left transition-all ${
                          selected ? "ring-2 ring-white" : "opacity-50 hover:opacity-80"
                        }`}
                      >
                        <img
                          src={wp.url}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute bottom-2 left-2.5 text-xs text-white font-medium">
                          {wp.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <span className="text-xs text-zinc-400">{t.ssClockStyle}</span>
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/5">
                      {(["minimal", "serif", "analog", "none"] as ScreensaverClockStyle[]).map((cs) => (
                        <button
                          key={cs}
                          type="button"
                          onClick={() => onUpdateScreensaver({ clockStyle: cs })}
                          className={`py-1.5 rounded-lg text-xs capitalize ${
                            state.screensaver.clockStyle === cs
                              ? "bg-white text-zinc-950 font-medium"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {cs}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="space-y-2 block">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>{t.ssInterval}</span>
                      <span className="tabular-nums text-zinc-200">{state.screensaver.intervalSec}s</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      step={5}
                      value={state.screensaver.intervalSec}
                      onChange={(e) => onUpdateScreensaver({ intervalSec: Number(e.target.value) })}
                      className="tv-slider w-full"
                    />
                  </label>

                  <label className="space-y-2 block">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>{t.ssDim}</span>
                      <span className="tabular-nums text-zinc-200">{state.screensaver.dimPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={80}
                      value={state.screensaver.dimPercent}
                      onChange={(e) => onUpdateScreensaver({ dimPercent: Number(e.target.value) })}
                      className="tv-slider w-full"
                    />
                  </label>

                  <div className="space-y-2">
                    <span className="text-xs text-zinc-400">{t.ssIdle}</span>
                    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/5">
                      {[0, 1, 5, 15].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => onUpdateScreensaver({ idleMinutes: m })}
                          className={`py-1.5 rounded-lg text-xs tabular-nums ${
                            state.screensaver.idleMinutes === m
                              ? "bg-white text-zinc-950 font-medium"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {m === 0 ? t.ssIdleOff : `${m}m`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="space-y-2 block">
                  <span className="text-xs text-zinc-400">{t.ssQuote}</span>
                  <input
                    type="text"
                    value={state.screensaver.customQuote}
                    onChange={(e) => onUpdateScreensaver({ customQuote: e.target.value })}
                    className="w-full bg-white/6 border border-white/12 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white/40"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onUpdateScreensaver({ kenBurns: !state.screensaver.kenBurns })}
                  className="flex items-center justify-between w-full py-2 text-sm text-zinc-200"
                >
                  <span>{t.ssKenBurns}</span>
                  <span
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors ${
                      state.screensaver.kenBurns ? "bg-white" : "bg-white/20"
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full transition-transform ${
                        state.screensaver.kenBurns ? "translate-x-5 bg-zinc-950" : "translate-x-0 bg-white"
                      }`}
                    />
                  </span>
                </button>
              </div>
            )}

            {/* PROFILES TAB */}
            {tab === "profiles" && (
              <div className="space-y-8">
                <div className="divide-y divide-white/10">
                  {state.profiles.map((p) => {
                    const isCurrent = p.id === activeProfile.id;
                    return (
                      <div key={p.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center font-display font-semibold text-zinc-950 text-sm shrink-0"
                            style={{ backgroundColor: p.avatarColor }}
                          >
                            {p.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white">
                              {p.name}
                              {p.isKids ? ` · ${t.kidsMode}` : ""}
                            </p>
                            <p className="text-xs text-zinc-400 truncate">
                              {LANGUAGE_LABELS[p.language]} · {p.favoriteGenres.join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => onSwitchProfile(p.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white text-xs text-white hover:text-zinc-950 font-medium transition-colors"
                            >
                              {t.switchProfile}
                            </button>
                          )}
                          {state.profiles.length > 1 && !isCurrent && (
                            <button
                              type="button"
                              onClick={() => onDeleteProfile(p.id)}
                              aria-label={t.deleteProfile}
                              className="p-2 rounded-lg text-zinc-500 hover:text-rose-300 hover:bg-white/8 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Active profile favorite genres editor */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <h4 className="text-sm font-medium text-zinc-200">
                    {t.favoriteGenres} — {activeProfile.name}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {GENRE_LIST.map((g) => {
                      const active = activeProfile.favoriteGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            onUpdateProfile(activeProfile.id, (p) => {
                              const next = active
                                ? p.favoriteGenres.filter((x) => x !== g)
                                : [...p.favoriteGenres, g];
                              return { ...p, favoriteGenres: next.length > 0 ? next : [g] };
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                            active
                              ? "bg-white text-zinc-950 font-medium"
                              : "bg-white/6 text-zinc-300 hover:bg-white/12"
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Add new family member */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newProfileName.trim()) return;
                    onAddProfile(newProfileName.trim(), newProfileKids, newProfileGenres);
                    setNewProfileName("");
                    setNewProfileKids(false);
                  }}
                  className="space-y-4 pt-6 border-t border-white/10"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
                    <UserPlus className="w-4 h-4" />
                    <span>{t.addProfile}</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      placeholder={t.profileName}
                      className="bg-white/6 border border-white/12 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
                    />
                    <button
                      type="button"
                      onClick={() => setNewProfileKids((k) => !k)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-medium text-left border transition-colors ${
                        newProfileKids
                          ? "bg-amber-400/18 border-amber-300/35 text-amber-200"
                          : "bg-white/6 border-white/12 text-zinc-300"
                      }`}
                    >
                      {t.kidsProfileToggle}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRE_LIST.slice(0, 8).map((g) => {
                      const on = newProfileGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setNewProfileGenres((prev) =>
                              on ? prev.filter((x) => x !== g) : [...prev, g]
                            )
                          }
                          className={`px-2.5 py-1 rounded-md text-[11px] ${
                            on ? "bg-white/20 text-white" : "bg-white/5 text-zinc-400"
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="submit"
                    disabled={!newProfileName.trim()}
                    className="px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-medium hover:bg-zinc-200 disabled:opacity-40 transition-colors"
                  >
                    {t.addProfile}
                  </button>
                </form>
              </div>
            )}

            {/* PARENTAL CONTROLS TAB */}
            {tab === "parental" && (
              <div className="space-y-7">
                {/* Profile selector */}
                <div className="flex flex-wrap gap-2">
                  {state.profiles.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSwitchProfile(p.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        p.id === activeProfile.id
                          ? "bg-white text-zinc-950"
                          : "bg-white/8 text-zinc-300 hover:bg-white/14"
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>

                {/* Daily limit */}
                <label className="space-y-2.5 block">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-200">{t.parentalDailyLimit}</span>
                    <span className="tabular-nums text-white font-medium">
                      {formatDuration(activeProfile.parental.dailyLimitMinutes)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={360}
                    step={15}
                    value={activeProfile.parental.dailyLimitMinutes}
                    onChange={(e) =>
                      onUpdateProfile(activeProfile.id, (p) => ({
                        ...p,
                        parental: { ...p.parental, dailyLimitMinutes: Number(e.target.value) },
                      }))
                    }
                    className="tv-slider w-full"
                  />
                  <p className="text-xs text-zinc-500 tabular-nums">
                    {t.dailyRemaining}: {formatDuration(Math.max(0, activeProfile.parental.dailyLimitMinutes - activeProfile.watchedTodayMinutes))}
                  </p>
                </label>

                {/* Max rating */}
                <div className="space-y-2.5">
                  <span className="text-sm text-zinc-200">{t.parentalMaxRating}</span>
                  <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-white/5">
                    {RATING_ORDER.map((r: ContentRating) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            parental: { ...p.parental, maxRating: r },
                          }))
                        }
                        className={`py-2 rounded-lg text-xs font-medium ${
                          activeProfile.parental.maxRating === r
                            ? "bg-white text-zinc-950"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bedtime window */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProfile(activeProfile.id, (p) => ({
                        ...p,
                        parental: { ...p.parental, bedtimeEnabled: !p.parental.bedtimeEnabled },
                      }))
                    }
                    className="flex items-center justify-between w-full text-sm text-zinc-200"
                  >
                    <span>{t.parentalBedtime}</span>
                    <span
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors ${
                        activeProfile.parental.bedtimeEnabled ? "bg-white" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          activeProfile.parental.bedtimeEnabled
                            ? "translate-x-5 bg-zinc-950"
                            : "translate-x-0 bg-white"
                        }`}
                      />
                    </span>
                  </button>
                  {activeProfile.parental.bedtimeEnabled && (
                    <div className="flex items-center gap-4">
                      <input
                        type="time"
                        value={activeProfile.parental.bedtimeStart}
                        onChange={(e) =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            parental: { ...p.parental, bedtimeStart: e.target.value },
                          }))
                        }
                        className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-white tabular-nums"
                      />
                      <span className="text-zinc-500">—</span>
                      <input
                        type="time"
                        value={activeProfile.parental.bedtimeEnd}
                        onChange={(e) =>
                          onUpdateProfile(activeProfile.id, (p) => ({
                            ...p,
                            parental: { ...p.parental, bedtimeEnd: e.target.value },
                          }))
                        }
                        className="bg-white/6 border border-white/12 rounded-lg px-3 py-2 text-xs text-white tabular-nums"
                      />
                    </div>
                  )}
                </div>

                {/* Locked apps */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <span className="text-sm text-zinc-200">{t.parentalLockedApps}</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {APP_CATALOG.map((app) => {
                      const locked = activeProfile.parental.lockedAppIds.includes(app.id);
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() =>
                            onUpdateProfile(activeProfile.id, (p) => ({
                              ...p,
                              parental: {
                                ...p.parental,
                                lockedAppIds: locked
                                  ? p.parental.lockedAppIds.filter((id) => id !== app.id)
                                  : [...p.parental.lockedAppIds, app.id],
                              },
                            }))
                          }
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs border transition-colors ${
                            locked
                              ? "bg-amber-400/15 border-amber-300/35 text-amber-100"
                              : "bg-white/5 border-white/8 text-zinc-300 hover:bg-white/10"
                          }`}
                        >
                          <span className="truncate">{app.name}</span>
                          {locked && <Lock className="w-3 h-3 shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Family PIN */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <span className="text-sm text-zinc-200">{t.parentalPin}</span>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      className="w-28 bg-white/6 border border-white/12 rounded-xl px-4 py-2 text-center font-mono tracking-widest text-sm text-white"
                    />
                    <button
                      type="button"
                      disabled={pinInput.length !== 4}
                      onClick={() => {
                        onChangePin(pinInput);
                        setPinSaved(true);
                        window.setTimeout(() => setPinSaved(false), 2000);
                      }}
                      className="px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-medium hover:bg-zinc-200 disabled:opacity-40"
                    >
                      {pinSaved ? "✓" : t.parentalChangePin}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SMART HOME TAB */}
            {tab === "smarthome" && (
              <div className="space-y-7">
                {/* Cinema Automation rules */}
                <div className="space-y-4 pb-6 border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => onUpdateSmartHomeConfig({ autoDimOnMovie: !state.smartHome.autoDimOnMovie })}
                    className="flex items-start justify-between w-full text-left gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{t.smartCinemaAutoDim}</p>
                      <p className="text-xs text-zinc-400 mt-1 max-w-md">{t.smartCinemaAutoDimDesc}</p>
                    </div>
                    <span
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 mt-1 ${
                        state.smartHome.autoDimOnMovie ? "bg-white" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          state.smartHome.autoDimOnMovie ? "translate-x-5 bg-zinc-950" : "translate-x-0 bg-white"
                        }`}
                      />
                    </span>
                  </button>

                  <label className="space-y-2 block">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>{t.smartCinemaDimLevel}</span>
                      <span className="tabular-nums text-zinc-200">{state.smartHome.cinemaDimLevel}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      value={state.smartHome.cinemaDimLevel}
                      onChange={(e) => onUpdateSmartHomeConfig({ cinemaDimLevel: Number(e.target.value) })}
                      className="tv-slider w-full"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => onUpdateSmartHomeConfig({ autoCloseCurtains: !state.smartHome.autoCloseCurtains })}
                    className="flex items-center justify-between w-full text-xs text-zinc-300"
                  >
                    <span>{t.smartAutoCurtains}</span>
                    <span
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                        state.smartHome.autoCloseCurtains ? "bg-white" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          state.smartHome.autoCloseCurtains ? "translate-x-4 bg-zinc-950" : "translate-x-0 bg-white"
                        }`}
                      />
                    </span>
                  </button>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onTestCinemaScene(true)}
                      className="px-4 py-2 rounded-xl bg-amber-400/20 border border-amber-300/35 text-amber-100 text-xs font-medium hover:bg-amber-400/30 transition-colors"
                    >
                      {t.smartTestCinema}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTestCinemaScene(false)}
                      className="px-4 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-zinc-200 text-xs font-medium transition-colors"
                    >
                      {t.smartRestoreLights}
                    </button>
                  </div>
                </div>

                {/* Device controls */}
                <div className="divide-y divide-white/10">
                  {state.smartHome.devices.map((dev) => (
                    <div key={dev.id} className="py-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium text-white">
                            {t.deviceNames[dev.nameKey] ?? dev.customName}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {t.roomNames[dev.roomKey] ?? dev.roomKey} ·{" "}
                            <span className="tabular-nums">
                              {dev.type === "climate" ? `${dev.level}°C` : `${dev.level}%`}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUpdateDevice(dev.id, { isOn: !dev.isOn })}
                          className={`w-10 h-5 rounded-full p-0.5 transition-colors ${
                            dev.isOn ? "bg-white" : "bg-white/20"
                          }`}
                        >
                          <span
                            className={`block w-4 h-4 rounded-full transition-transform ${
                              dev.isOn ? "translate-x-5 bg-zinc-950" : "translate-x-0 bg-white"
                            }`}
                          />
                        </button>
                      </div>

                      <input
                        type="range"
                        min={dev.type === "climate" ? 16 : 0}
                        max={dev.type === "climate" ? 30 : 100}
                        value={dev.level}
                        onChange={(e) => onUpdateDevice(dev.id, { level: Number(e.target.value), isOn: true })}
                        className="tv-slider w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REPORTS TAB */}
            {tab === "reports" && (
              <div className="space-y-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {state.profiles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setReportProfileId(p.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          p.id === reportProfile.id
                            ? "bg-white text-zinc-950"
                            : "bg-white/8 text-zinc-300 hover:bg-white/14"
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={exportCsv}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/16 text-xs text-zinc-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.reportExportCsv}</span>
                  </button>
                </div>

                {/* Key metrics strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-white/10 py-5">
                  <div>
                    <p className="text-xs text-zinc-400">{t.reportWeeklyTotal}</p>
                    <p className="font-display text-2xl font-medium text-white mt-1 tabular-nums">
                      {formatDuration(weeklyTotal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.reportDailyAvg}</p>
                    <p className="font-display text-2xl font-medium text-white mt-1 tabular-nums">
                      {formatDuration(dailyAvg)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.reportPeakHour}</p>
                    <p className="font-display text-2xl font-medium text-white mt-1 tabular-nums">
                      {reportProfile.peakHour}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.reportTopGenre}</p>
                    <p className="font-display text-2xl font-medium text-white mt-1 truncate">
                      {topGenreEntry ? topGenreEntry[0] : "—"}
                    </p>
                  </div>
                </div>

                {/* Clean inline SVG Weekly Bar Chart with Daily Limit hairline */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>{reportProfile.name}</span>
                    <span className="tabular-nums">
                      {t.reportLimitLine}: {formatDuration(reportProfile.parental.dailyLimitMinutes)}
                    </span>
                  </div>
                  <div className="relative h-52 pt-4 pb-6 px-2">
                    {/* Limit dashed line */}
                    <div
                      className="absolute left-0 right-0 border-t border-dashed border-amber-300/45 pointer-events-none"
                      style={{
                        bottom: `${24 + Math.min(100, (reportProfile.parental.dailyLimitMinutes / maxBar) * 100) * 1.65}px`,
                      }}
                    />

                    <div className="h-full flex items-end justify-between gap-3">
                      {reportProfile.weeklyMinutes.map((day) => {
                        const heightPct = Math.max(4, Math.min(100, (day.minutes / maxBar) * 100));
                        const overLimit = day.minutes > reportProfile.parental.dailyLimitMinutes;
                        return (
                          <div key={day.dayIndex} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <span className="text-[11px] text-zinc-400 tabular-nums">{day.minutes}</span>
                            <div className="w-full max-w-[44px] h-[160px] flex items-end">
                              <div
                                className={`w-full rounded-t-lg transition-all duration-300 ${
                                  overLimit ? "bg-amber-400" : "bg-white/80"
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            <span className="text-xs text-zinc-400">{t.reportDays[day.dayIndex]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Genre breakdown bars */}
                <div className="space-y-3 pt-4 border-t border-white/10">
                  {Object.entries(reportProfile.genreMinutes)
                    .sort((a, b) => b[1] - a[1])
                    .map(([genre, mins]) => {
                      const pct = weeklyTotal > 0 ? Math.round((mins / weeklyTotal) * 100) : 0;
                      return (
                        <div key={genre} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-200">{genre}</span>
                            <span className="text-zinc-400 tabular-nums">
                              {formatDuration(mins)} · {pct}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-white/75"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* SYSTEM TAB */}
            {tab === "system" && (
              <div className="space-y-8">
                {/* Sleep Timer */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <Moon className="w-4 h-4 text-amber-200" />
                    <span>{t.sleepButton}</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[null, 15, 30, 45, 60, 90].map((m) => (
                      <button
                        key={String(m)}
                        type="button"
                        onClick={() => onSetSleepTimer(m)}
                        className="py-2.5 rounded-xl bg-white/7 hover:bg-white hover:text-zinc-950 text-xs font-medium text-zinc-200 tabular-nums transition-colors"
                      >
                        {m === null ? t.sleepOff : `${m} ${t.minutesShort}`}
                      </button>
                    ))}
                  </div>
                </section>

                <hr className="border-white/10" />

                {/* Gaze / Eye detection defaults */}
                <section className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-2.5">
                      <Eye className="w-4 h-4 text-zinc-300 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-white">{t.gazeTitle}</p>
                        <p className="text-xs text-zinc-400 mt-1 max-w-md">{t.gazeDesc}</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5">{t.gazePrivacyNote}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateGaze({ enabled: !state.gaze.enabled })}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                        state.gaze.enabled ? "bg-white" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          state.gaze.enabled ? "translate-x-5 bg-zinc-950" : "translate-x-0 bg-white"
                        }`}
                      />
                    </button>
                  </div>

                  {state.gaze.enabled && (
                    <div className="flex items-center gap-3 pl-6">
                      <span className="text-xs text-zinc-400">{t.gazeDelay}</span>
                      {[2, 4, 6].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => onUpdateGaze({ pauseDelaySec: sec })}
                          className={`px-3 py-1.5 rounded-lg text-xs tabular-nums ${
                            state.gaze.pauseDelaySec === sec
                              ? "bg-white text-zinc-950 font-medium"
                              : "bg-white/7 text-zinc-300 hover:bg-white/14"
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <hr className="border-white/10" />

                {/* Silent background auto-update */}
                <section className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{t.systemAutoUpdate}</p>
                      <p className="text-xs text-zinc-400 mt-1 max-w-md">{t.systemAutoUpdateDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateAutoUpdate({ enabled: !state.autoUpdate.enabled })}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                        state.autoUpdate.enabled ? "bg-white" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full transition-transform ${
                          state.autoUpdate.enabled ? "translate-x-5 bg-zinc-950" : "translate-x-0 bg-white"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="text-xs text-zinc-400 space-y-1 tabular-nums">
                      <p>
                        {t.systemQuietHours}: {state.autoUpdate.quietHoursStart} – {state.autoUpdate.quietHoursEnd}
                      </p>
                      <p>
                        {state.autoUpdate.status === "checking"
                          ? t.systemChecking
                          : state.autoUpdate.status === "downloading"
                            ? `${t.systemDownloading} (${state.autoUpdate.progress}%)`
                            : state.autoUpdate.status === "installed"
                              ? `${t.systemInstalled} · v${state.autoUpdate.currentVersion}`
                              : `${t.systemUpToDate} · v${state.autoUpdate.currentVersion}`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={state.autoUpdate.status === "checking" || state.autoUpdate.status === "downloading"}
                      onClick={onTriggerBackgroundUpdate}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-medium text-white disabled:opacity-50 transition-colors"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          state.autoUpdate.status === "checking" || state.autoUpdate.status === "downloading"
                            ? "animate-spin"
                            : ""
                        }`}
                      />
                      <span>{t.systemCheckNow}</span>
                    </button>
                  </div>

                  {state.autoUpdate.status === "downloading" && (
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-300"
                        style={{ width: `${state.autoUpdate.progress}%` }}
                      />
                    </div>
                  )}
                </section>

                <hr className="border-white/10" />

                <p className="text-xs text-zinc-500">
                  Layar TV Launcher · {t.adFreeNote} · @desain by. Syahrial Aditya Azhar
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
