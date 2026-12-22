/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Gamepad2,
  Lock,
  Mic,
  Moon,
  Move,
  Shield,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import {
  AssistantActionResponse,
  AutoUpdateConfig,
  GazeConfig,
  LanguageCode,
  LauncherState,
  MovieItem,
  ScreensaverConfig,
  SettingsTab,
  SmartHomeDevice,
  TvApp,
  UserProfile,
  WeatherData,
} from "./types";
import {
  ACCENT_COLORS,
  APP_CATALOG,
  BUILTIN_WALLPAPERS,
  INITIAL_LAUNCHER_STATE,
  MOVIE_CATALOG,
  RATING_ORDER,
} from "./data/defaults";
import { I18N, LANGUAGE_LABELS } from "./i18n";
import { playRemoteSound } from "./utils/audio";
import { ClockWeatherWidget } from "./components/ClockWeatherWidget";
import { AppGrid } from "./components/AppGrid";
import { RecommendationRow } from "./components/RecommendationRow";
import { Screensaver } from "./components/Screensaver";
import { CinemaPlayer } from "./components/CinemaPlayer";
import { VoiceAssistantOverlay } from "./components/VoiceAssistantOverlay";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { PinPadModal } from "./components/PinPadModal";
import { RemoteControlWidget } from "./components/RemoteControlWidget";
import { SleepOverlay } from "./components/SleepOverlay";
import { KidsTimeUpOverlay } from "./components/KidsTimeUpOverlay";

const STORAGE_KEY = "layar_tv_launcher_state_v1";

function loadSavedState(): LauncherState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_LAUNCHER_STATE;
    const parsed = JSON.parse(raw) as Partial<LauncherState>;
    if (!parsed.profiles || parsed.profiles.length === 0) return INITIAL_LAUNCHER_STATE;
    return {
      ...INITIAL_LAUNCHER_STATE,
      ...parsed,
      screensaver: { ...INITIAL_LAUNCHER_STATE.screensaver, ...(parsed.screensaver ?? {}) },
      smartHome: {
        ...INITIAL_LAUNCHER_STATE.smartHome,
        ...(parsed.smartHome ?? {}),
        devices: parsed.smartHome?.devices ?? INITIAL_LAUNCHER_STATE.smartHome.devices,
      },
      autoUpdate: { ...INITIAL_LAUNCHER_STATE.autoUpdate, ...(parsed.autoUpdate ?? {}) },
      gaze: { ...INITIAL_LAUNCHER_STATE.gaze, ...(parsed.gaze ?? {}) },
    };
  } catch {
    return INITIAL_LAUNCHER_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<LauncherState>(() => loadSavedState());

  // Weather live state
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Navigation & focus state
  const [focusedZone, setFocusedZone] = useState<"apps" | "movies" | "other">("apps");
  const [focusedAppIdx, setFocusedAppIdx] = useState(0);
  const [focusedMovieIdx, setFocusedMovieIdx] = useState(0);
  const [editMode, setEditMode] = useState(false);

  // Active modals & overlays
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("appearance");
  const [screensaverActive, setScreensaverActive] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [playingMovie, setPlayingMovie] = useState<MovieItem | null>(null);
  const [openedAppModal, setOpenedAppModal] = useState<TvApp | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [pinRequest, setPinRequest] = useState<null | { onApproved: () => void }>(null);

  // Voice assistant state
  const [voiceProcessing, setVoiceProcessing] = useState(false);
  const [voiceReply, setVoiceReply] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // AI Movie recommendations state
  const [aiMovies, setAiMovies] = useState<MovieItem[]>([]);
  const [aiRecLoading, setAiRecLoading] = useState(false);
  const [aiRecError, setAiRecError] = useState<string | null>(null);
  const [movieSearchFilter, setMovieSearchFilter] = useState<string | null>(null);

  // Transient quiet toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const preCinemaLightsRef = useRef<SmartHomeDevice[] | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  // Sleep countdown clock
  const [sleepNow, setSleepNow] = useState(() => Date.now());

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota full (e.g., huge custom wallpaper upload)
    }
  }, [state]);

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0],
    [state.profiles, state.activeProfileId]
  );

  const t = I18N[activeProfile.language];
  const accent = ACCENT_COLORS[activeProfile.appearance.accentTone] ?? ACCENT_COLORS.amber;

  const allWallpapers = useMemo(
    () => [...BUILTIN_WALLPAPERS, ...state.customWallpapers],
    [state.customWallpapers]
  );

  const activeWallpaper = useMemo(
    () =>
      allWallpapers.find((w) => w.id === activeProfile.appearance.wallpaperId) ??
      BUILTIN_WALLPAPERS[0],
    [allWallpapers, activeProfile.appearance.wallpaperId]
  );

  const playSound = useCallback(
    (kind: "move" | "select" | "back" | "error") => playRemoteSound(kind, state.soundEnabled),
    [state.soundEnabled]
  );

  // Ordered apps respecting active profile layout & Kids Mode safety
  const orderedApps = useMemo(() => {
    const order = activeProfile.appearance.appOrder;
    const sorted = [...APP_CATALOG].sort((a, b) => {
      const ia = order.indexOf(a.id);
      const ib = order.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    if (activeProfile.isKids) {
      return sorted.filter((app) => app.kidsSafe);
    }
    return sorted;
  }, [activeProfile.appearance.appOrder, activeProfile.isKids]);

  // Personalized & age-safe movies ranked by favorite genres
  const recommendedMovies = useMemo(() => {
    const maxRatingIdx = RATING_ORDER.indexOf(activeProfile.parental.maxRating);
    const pool = [...aiMovies, ...MOVIE_CATALOG].filter((m) => {
      if (activeProfile.isKids && !m.kidsSafe) return false;
      const movieIdx = RATING_ORDER.indexOf(m.rating);
      return movieIdx <= maxRatingIdx;
    });

    const filtered = movieSearchFilter
      ? pool.filter(
          (m) =>
            m.title.toLowerCase().includes(movieSearchFilter.toLowerCase()) ||
            m.genre.toLowerCase().includes(movieSearchFilter.toLowerCase())
        )
      : pool;

    const ranked = (filtered.length > 0 ? filtered : pool).sort((a, b) => {
      const aAi = a.isAiPick ? 1 : 0;
      const bAi = b.isAiPick ? 1 : 0;
      if (aAi !== bAi) return bAi - aAi;
      const aFav = activeProfile.favoriteGenres.includes(a.genre) ? 1 : 0;
      const bFav = activeProfile.favoriteGenres.includes(b.genre) ? 1 : 0;
      return bFav - aFav;
    });

    return ranked.slice(0, 4);
  }, [activeProfile.favoriteGenres, activeProfile.isKids, activeProfile.parental.maxRating, aiMovies, movieSearchFilter]);

  const remainingKidsMinutes = Math.max(
    0,
    activeProfile.parental.dailyLimitMinutes - activeProfile.watchedTodayMinutes
  );
  const kidsTimeUp = activeProfile.isKids && remainingKidsMinutes <= 0;

  // Fetch live weather from server proxy
  const fetchWeather = useCallback(async (city: string) => {
    setWeatherLoading(true);
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      if (!res.ok) throw new Error("Weather unavailable");
      const data = (await res.json()) as WeatherData;
      setWeather(data);
    } catch {
      setWeather(null);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWeather(state.weatherCity);
  }, [fetchWeather, state.weatherCity]);

  // Sleep Timer watcher
  useEffect(() => {
    if (!state.sleepTimerEndsAt) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setSleepNow(now);
      if (state.sleepTimerEndsAt && now >= state.sleepTimerEndsAt) {
        setState((prev) => ({ ...prev, sleepTimerEndsAt: null }));
        setPlayingMovie(null);
        setScreensaverActive(false);
        setSleeping(true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.sleepTimerEndsAt]);

  const sleepRemainingMin = state.sleepTimerEndsAt
    ? Math.max(0, Math.ceil((state.sleepTimerEndsAt - sleepNow) / 60000))
    : null;

  // Idle timer for automatic Ambient Screensaver
  useEffect(() => {
    if (
      state.screensaver.idleMinutes <= 0 ||
      screensaverActive ||
      playingMovie ||
      sleeping ||
      settingsOpen ||
      voiceOpen ||
      pinRequest
    ) {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      return;
    }

    const resetIdle = () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setScreensaverActive(true);
      }, state.screensaver.idleMinutes * 60 * 1000);
    };

    resetIdle();
    const events = ["mousemove", "keydown", "pointerdown", "wheel"];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [
    state.screensaver.idleMinutes,
    screensaverActive,
    playingMovie,
    sleeping,
    settingsOpen,
    voiceOpen,
    pinRequest,
  ]);

  // Helper updaters
  const updateProfile = useCallback(
    (profileId: string, updater: (p: UserProfile) => UserProfile) => {
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === profileId ? updater(p) : p)),
      }));
    },
    []
  );

  const requirePinIfKids = useCallback(
    (action: () => void, alwaysRequire = false) => {
      if (activeProfile.isKids || alwaysRequire) {
        setPinRequest({
          onApproved: () => {
            setPinRequest(null);
            action();
          },
        });
      } else {
        action();
      }
    },
    [activeProfile.isKids]
  );

  const openSettings = useCallback(
    (tab: SettingsTab) => {
      if (tab === "parental" || activeProfile.isKids) {
        requirePinIfKids(() => {
          setSettingsTab(tab);
          setSettingsOpen(true);
        }, tab === "parental" && activeProfile.isKids);
      } else {
        setSettingsTab(tab);
        setSettingsOpen(true);
      }
    },
    [activeProfile.isKids, requirePinIfKids]
  );

  const handleSwitchProfile = useCallback(
    (targetId: string) => {
      const target = state.profiles.find((p) => p.id === targetId);
      if (!target || target.id === activeProfile.id) {
        setProfileMenuOpen(false);
        return;
      }

      const performSwitch = () => {
        setState((prev) => ({ ...prev, activeProfileId: targetId }));
        setAiMovies([]);
        setMovieSearchFilter(null);
        setFocusedAppIdx(0);
        setFocusedMovieIdx(0);
        setProfileMenuOpen(false);
        playSound("select");
      };

      // Leaving Kids Mode requires PIN
      if (activeProfile.isKids && !target.isKids) {
        setProfileMenuOpen(false);
        setPinRequest({ onApproved: performSwitch });
      } else {
        performSwitch();
      }
    },
    [state.profiles, activeProfile.id, activeProfile.isKids, playSound]
  );

  // Smart home cinema dimming automation
  const applyCinemaLighting = useCallback((activate: boolean) => {
    setState((prev) => {
      if (!prev.smartHome.autoDimOnMovie && activate) return prev;
      if (activate) {
        if (!preCinemaLightsRef.current) {
          preCinemaLightsRef.current = prev.smartHome.devices.map((d) => ({ ...d }));
        }
        return {
          ...prev,
          smartHome: {
            ...prev.smartHome,
            cinemaModeActive: true,
            devices: prev.smartHome.devices.map((d) => {
              if (d.id === "living_lights") {
                return { ...d, isOn: prev.smartHome.cinemaDimLevel > 0, level: prev.smartHome.cinemaDimLevel };
              }
              if (d.id === "bias_light") {
                return { ...d, isOn: true, level: 22 };
              }
              if (d.id === "curtains" && prev.smartHome.autoCloseCurtains) {
                return { ...d, isOn: true, level: 100 };
              }
              return d;
            }),
          },
        };
      } else {
        const restored = preCinemaLightsRef.current;
        preCinemaLightsRef.current = null;
        return {
          ...prev,
          smartHome: {
            ...prev.smartHome,
            cinemaModeActive: false,
            devices: restored ?? prev.smartHome.devices.map((d) =>
              d.id === "living_lights" ? { ...d, isOn: true, level: 75 } : d
            ),
          },
        };
      }
    });
  }, []);

  const handleOpenApp = useCallback(
    (app: TvApp) => {
      playSound("select");
      if (activeProfile.parental.lockedAppIds.includes(app.id)) {
        setPinRequest({
          onApproved: () => {
            setPinRequest(null);
            if (app.id === "cinema") {
              setPlayingMovie(recommendedMovies[0] ?? MOVIE_CATALOG[0]);
            } else {
              setOpenedAppModal(app);
            }
          },
        });
        return;
      }

      if (app.id === "cinema") {
        setPlayingMovie(recommendedMovies[0] ?? MOVIE_CATALOG[0]);
      } else {
        setOpenedAppModal(app);
      }
    },
    [activeProfile.parental.lockedAppIds, playSound, recommendedMovies]
  );

  const handleMoveApp = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (toIdx < 0 || toIdx >= orderedApps.length) return;
      const fromApp = orderedApps[fromIdx];
      const toApp = orderedApps[toIdx];
      if (!fromApp || !toApp) return;

      updateProfile(activeProfile.id, (p) => {
        const fullOrder = [...p.appearance.appOrder];
        const fi = fullOrder.indexOf(fromApp.id);
        const ti = fullOrder.indexOf(toApp.id);
        if (fi === -1 || ti === -1) return p;
        [fullOrder[fi], fullOrder[ti]] = [fullOrder[ti], fullOrder[fi]];
        return { ...p, appearance: { ...p.appearance, appOrder: fullOrder } };
      });
      setFocusedAppIdx(toIdx);
      playSound("move");
    },
    [orderedApps, updateProfile, activeProfile.id, playSound]
  );

  // Silent background auto-update simulation
  const triggerBackgroundUpdate = useCallback(() => {
    setState((prev) => ({
      ...prev,
      autoUpdate: { ...prev.autoUpdate, status: "checking", progress: 0 },
    }));

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        autoUpdate: { ...prev.autoUpdate, status: "downloading", progress: 25, pendingVersion: "2.4.2" },
      }));

      let p = 25;
      const id = window.setInterval(() => {
        p += 25;
        if (p >= 100) {
          window.clearInterval(id);
          setState((prev) => ({
            ...prev,
            autoUpdate: {
              ...prev.autoUpdate,
              status: "installed",
              progress: 100,
              currentVersion: "2.4.2",
              pendingVersion: null,
              lastChecked: new Date().toISOString(),
            },
          }));
          showToast(I18N[activeProfile.language].systemInstalled);
        } else {
          setState((prev) => ({
            ...prev,
            autoUpdate: { ...prev.autoUpdate, progress: p },
          }));
        }
      }, 550);
    }, 800);
  }, [activeProfile.language, showToast]);

  // Log watched minutes into active profile's today + weekly report
  const handleLogMinutes = useCallback(
    (mins: number, genre: string) => {
      updateProfile(activeProfile.id, (p) => {
        const jsDay = new Date().getDay();
        const dayIndex = jsDay === 0 ? 6 : jsDay - 1;
        return {
          ...p,
          watchedTodayMinutes: p.watchedTodayMinutes + mins,
          weeklyMinutes: p.weeklyMinutes.map((d) =>
            d.dayIndex === dayIndex ? { ...d, minutes: d.minutes + mins } : d
          ),
          genreMinutes: {
            ...p.genreMinutes,
            [genre]: (p.genreMinutes[genre] ?? 0) + mins,
          },
        };
      });
    },
    [activeProfile.id, updateProfile]
  );

  // Ask Gemini for fresh personalized movie recommendations
  const handleRequestAiPicks = useCallback(async () => {
    setAiRecLoading(true);
    setAiRecError(null);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          genres: activeProfile.favoriteGenres,
          isKidsMode: activeProfile.isKids,
          language: activeProfile.language,
          profileName: activeProfile.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch recommendations");
      }
      const mapped: MovieItem[] = (data.movies ?? []).map(
        (
          m: {
            title: string;
            genre: string;
            year: number;
            durationMin: number;
            rating: MovieItem["rating"];
            director: string;
            synopsis: string;
            palette: MovieItem["palette"];
          },
          i: number
        ) => ({
          id: `ai-${Date.now()}-${i}`,
          title: m.title,
          genre: m.genre,
          year: m.year,
          durationMin: m.durationMin,
          rating: m.rating,
          director: m.director,
          synopsis: m.synopsis,
          palette: m.palette,
          kidsSafe: m.rating === "G",
          isAiPick: true,
        })
      );
      setAiMovies(mapped);
    } catch (err) {
      setAiRecError(err instanceof Error ? err.message : "Recommendation request failed");
    } finally {
      setAiRecLoading(false);
    }
  }, [activeProfile.favoriteGenres, activeProfile.isKids, activeProfile.language, activeProfile.name]);

  // Execute Gemini Voice Assistant commands directly on launcher state
  const handleVoiceSubmit = useCallback(
    async (query: string) => {
      setVoiceProcessing(true);
      setVoiceError(null);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            language: activeProfile.language,
            isKidsMode: activeProfile.isKids,
            profileName: activeProfile.name,
            favoriteGenres: activeProfile.favoriteGenres,
            availableApps: orderedApps.map((a) => ({ id: a.id, name: a.name })),
            availableMovies: recommendedMovies.map((m) => ({
              id: m.id,
              title: m.title,
              genre: m.genre,
              rating: m.rating,
            })),
            availableProfiles: state.profiles.map((p) => ({
              id: p.id,
              name: p.name,
              isKids: p.isKids,
            })),
            availableWallpapers: allWallpapers.map((w) => ({ id: w.id, name: w.name })),
          }),
        });
        const data = (await res.json()) as AssistantActionResponse & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || "Assistant unavailable");
        }

        setVoiceReply(data.reply);

        switch (data.action) {
          case "open_app": {
            const app = orderedApps.find((a) => a.id === data.targetId);
            if (app) {
              setVoiceOpen(false);
              handleOpenApp(app);
            }
            break;
          }
          case "play_movie": {
            const mv = [...aiMovies, ...MOVIE_CATALOG].find((m) => m.id === data.targetId);
            if (mv && (!activeProfile.isKids || mv.kidsSafe)) {
              setVoiceOpen(false);
              setPlayingMovie(mv);
            }
            break;
          }
          case "search_movies": {
            setMovieSearchFilter(data.searchTerm ?? query);
            setVoiceOpen(false);
            break;
          }
          case "toggle_light": {
            const turnOn = data.value === "on";
            setState((prev) => ({
              ...prev,
              smartHome: {
                ...prev.smartHome,
                devices: prev.smartHome.devices.map((d) =>
                  data.targetId === "all" || d.id === data.targetId
                    ? { ...d, isOn: turnOn, level: turnOn ? Math.max(d.level, 65) : 0 }
                    : d
                ),
              },
            }));
            showToast(data.reply);
            break;
          }
          case "set_lights_cinema": {
            applyCinemaLighting(true);
            showToast(data.reply);
            break;
          }
          case "set_sleep_timer": {
            const mins = data.minutes && data.minutes > 0 ? data.minutes : null;
            setState((prev) => ({
              ...prev,
              sleepTimerEndsAt: mins ? Date.now() + mins * 60 * 1000 : null,
            }));
            showToast(data.reply);
            break;
          }
          case "open_screensaver": {
            setVoiceOpen(false);
            setScreensaverActive(true);
            break;
          }
          case "switch_profile": {
            if (data.targetId) {
              setVoiceOpen(false);
              handleSwitchProfile(data.targetId);
            }
            break;
          }
          case "enter_kids_mode": {
            const kidsProfile = state.profiles.find((p) => p.isKids);
            if (kidsProfile) {
              setVoiceOpen(false);
              handleSwitchProfile(kidsProfile.id);
            }
            break;
          }
          case "change_language": {
            const nextLang = (["id", "en", "ja", "es"].includes(data.value ?? "")
              ? data.value
              : activeProfile.language) as LanguageCode;
            updateProfile(activeProfile.id, (p) => ({ ...p, language: nextLang }));
            showToast(`${LANGUAGE_LABELS[nextLang]}`);
            break;
          }
          case "change_wallpaper": {
            if (data.targetId && allWallpapers.some((w) => w.id === data.targetId)) {
              updateProfile(activeProfile.id, (p) => ({
                ...p,
                appearance: { ...p.appearance, wallpaperId: data.targetId! },
              }));
            }
            break;
          }
          case "open_settings": {
            setVoiceOpen(false);
            openSettings((data.tab as SettingsTab) ?? "appearance");
            break;
          }
          case "open_report": {
            setVoiceOpen(false);
            openSettings("reports");
            break;
          }
          case "toggle_gaze": {
            const on = data.value !== "off";
            setState((prev) => ({ ...prev, gaze: { ...prev.gaze, enabled: on } }));
            showToast(data.reply);
            break;
          }
          case "show_weather": {
            void fetchWeather(state.weatherCity);
            showToast(data.reply);
            break;
          }
          default:
            break;
        }
      } catch (err) {
        setVoiceError(err instanceof Error ? err.message : "Assistant request failed");
      } finally {
        setVoiceProcessing(false);
      }
    },
    [
      activeProfile,
      allWallpapers,
      aiMovies,
      applyCinemaLighting,
      fetchWeather,
      handleOpenApp,
      handleSwitchProfile,
      openSettings,
      orderedApps,
      recommendedMovies,
      showToast,
      state.profiles,
      state.weatherCity,
      updateProfile,
    ]
  );

  // D-pad remote action handler (shared by physical keyboard & virtual remote widget)
  const handleDpad = useCallback(
    (dir: "up" | "down" | "left" | "right" | "ok" | "back" | "home") => {
      if (sleeping) {
        if (dir === "ok" || dir === "home") setSleeping(false);
        return;
      }
      if (screensaverActive) {
        setScreensaverActive(false);
        return;
      }

      if (dir === "home") {
        setSettingsOpen(false);
        setVoiceOpen(false);
        setOpenedAppModal(null);
        setPlayingMovie(null);
        setProfileMenuOpen(false);
        setEditMode(false);
        setFocusedZone("apps");
        playSound("back");
        return;
      }

      if (dir === "back") {
        if (voiceOpen) setVoiceOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (openedAppModal) setOpenedAppModal(null);
        else if (playingMovie) setPlayingMovie(null);
        else if (profileMenuOpen) setProfileMenuOpen(false);
        else if (editMode) setEditMode(false);
        playSound("back");
        return;
      }

      if (editMode) {
        if (dir === "left" && focusedAppIdx > 0) {
          handleMoveApp(focusedAppIdx, focusedAppIdx - 1);
        } else if (dir === "right" && focusedAppIdx < orderedApps.length - 1) {
          handleMoveApp(focusedAppIdx, focusedAppIdx + 1);
        } else if (dir === "ok") {
          setEditMode(false);
          playSound("select");
        }
        return;
      }

      if (focusedZone === "apps") {
        if (dir === "right") {
          setFocusedAppIdx((i) => Math.min(orderedApps.length - 1, i + 1));
          playSound("move");
        } else if (dir === "left") {
          setFocusedAppIdx((i) => Math.max(0, i - 1));
          playSound("move");
        } else if (dir === "down") {
          setFocusedZone("movies");
          playSound("move");
        } else if (dir === "ok") {
          const app = orderedApps[focusedAppIdx];
          if (app) handleOpenApp(app);
        }
      } else if (focusedZone === "movies") {
        if (dir === "right") {
          setFocusedMovieIdx((i) => Math.min(recommendedMovies.length - 1, i + 1));
          playSound("move");
        } else if (dir === "left") {
          setFocusedMovieIdx((i) => Math.max(0, i - 1));
          playSound("move");
        } else if (dir === "up") {
          setFocusedZone("apps");
          playSound("move");
        } else if (dir === "ok") {
          const mv = recommendedMovies[focusedMovieIdx];
          if (mv) {
            playSound("select");
            setPlayingMovie(mv);
          }
        }
      }
    },
    [
      editMode,
      focusedAppIdx,
      focusedMovieIdx,
      focusedZone,
      handleMoveApp,
      handleOpenApp,
      openedAppModal,
      orderedApps,
      playSound,
      playingMovie,
      profileMenuOpen,
      recommendedMovies,
      screensaverActive,
      settingsOpen,
      sleeping,
      voiceOpen,
    ]
  );

  // Global physical keyboard TV remote navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (typing) return;

      if (settingsOpen || voiceOpen || pinRequest || playingMovie || screensaverActive || sleeping) {
        return;
      }

      switch (e.key) {
        case "ArrowRight":
          e.preventDefault();
          handleDpad("right");
          break;
        case "ArrowLeft":
          e.preventDefault();
          handleDpad("left");
          break;
        case "ArrowDown":
          e.preventDefault();
          handleDpad("down");
          break;
        case "ArrowUp":
          e.preventDefault();
          handleDpad("up");
          break;
        case "Enter":
          if (!target || target.tagName === "BODY") {
            e.preventDefault();
            handleDpad("ok");
          }
          break;
        case "Escape":
          handleDpad("back");
          break;
        case "v":
        case "V":
          e.preventDefault();
          setVoiceOpen(true);
          break;
        case "s":
        case "S":
          e.preventDefault();
          setScreensaverActive(true);
          break;
        case "m":
        case "M":
          e.preventDefault();
          setEditMode((m) => !m);
          break;
        case "r":
        case "R":
          e.preventDefault();
          setRemoteOpen((o) => !o);
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDpad, pinRequest, playingMovie, screensaverActive, settingsOpen, sleeping, voiceOpen]);

  return (
    <div className="relative min-h-screen w-full bg-[#09090B] text-zinc-100 overflow-x-hidden">
      {/* Full-bleed Wallpaper Canvas with Dim & Blur */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={activeWallpaper.url}
          alt={activeWallpaper.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-all duration-700"
          style={{
            filter: activeProfile.appearance.wallpaperBlur > 0
              ? `blur(${activeProfile.appearance.wallpaperBlur}px)`
              : undefined,
            transform: activeProfile.appearance.wallpaperBlur > 0 ? "scale(1.05)" : undefined,
          }}
        />
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background: `linear-gradient(180deg, rgba(9,9,11,${
              Math.min(0.9, activeProfile.appearance.wallpaperDim / 100 + 0.08)
            }) 0%, rgba(9,9,11,${
              Math.min(0.86, activeProfile.appearance.wallpaperDim / 100)
            }) 45%, rgba(9,9,11,0.92) 100%)`,
          }}
        />
      </div>

      {/* Foreground TV Launcher Shell */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between max-w-[1440px] mx-auto px-6 md:px-12 py-6 md:py-8">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleDpad("home")}
            className="font-display text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
          >
            Layar
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-300/90">
            <button
              type="button"
              onClick={() => setFocusedZone("apps")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-white/40"
            >
              {t.navApps}
            </button>
            <button
              type="button"
              onClick={() => openSettings("smarthome")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-white/40"
            >
              {t.navSmartHome}
            </button>
            <button
              type="button"
              onClick={() => openSettings("reports")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-white/40"
            >
              {t.navReports}
            </button>
            <button
              type="button"
              onClick={() => setScreensaverActive(true)}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-white/40"
            >
              {t.screensaverButton}
            </button>
            <button
              type="button"
              onClick={() => openSettings("appearance")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-white/40"
            >
              {t.navSettings}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setVoiceError(null);
                setVoiceReply(null);
                setVoiceOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/12 hover:bg-white hover:text-zinc-950 backdrop-blur-md text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{t.voiceButton}</span>
            </button>
          </div>
        </header>

        {/* Main 10-foot Cinema Stage */}
        <main className="flex-1 flex flex-col justify-center gap-10 py-8 md:py-10">
          {/* Hero Clock & Weather */}
          <ClockWeatherWidget
            language={activeProfile.language}
            profileName={activeProfile.name}
            clockStyle={activeProfile.appearance.clockStyle}
            hour24={activeProfile.appearance.hour24}
            weather={weather}
            weatherLoading={weatherLoading}
            onRefreshWeather={() => void fetchWeather(state.weatherCity)}
            onOpenAppearance={() => openSettings("appearance")}
          />

          {/* Quiet Workspace Toolbar (Profiles, Layout, Remote, Sleep) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-3">
            <div className="flex flex-wrap items-center gap-5 text-xs">
              {/* Profile Switcher */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((o) => !o)}
                  className="flex items-center gap-2.5 text-zinc-200 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-zinc-950"
                    style={{ backgroundColor: activeProfile.avatarColor }}
                  >
                    {activeProfile.initials}
                  </span>
                  <span className="font-medium">{activeProfile.name}</span>
                  {activeProfile.isKids && (
                    <span className="text-zinc-400">· {t.kidsMode}</span>
                  )}
                </button>

                {profileMenuOpen && (
                  <div className="absolute left-0 top-10 z-30 w-56 rounded-2xl bg-zinc-950/95 backdrop-blur-xl border border-white/12 p-2 shadow-2xl animate-rise-in">
                    {state.profiles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSwitchProfile(p.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs text-zinc-200 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-zinc-950"
                            style={{ backgroundColor: p.avatarColor }}
                          >
                            {p.initials}
                          </span>
                          <div>
                            <p className="font-medium text-white">{p.name}</p>
                            {p.isKids && <p className="text-[10px] text-amber-300">{t.kidsMode}</p>}
                          </div>
                        </div>
                        {p.id === activeProfile.id ? (
                          <Check className="w-3.5 h-3.5 text-white" />
                        ) : activeProfile.isKids && !p.isKids ? (
                          <Lock className="w-3 h-3 text-zinc-400" />
                        ) : null}
                      </button>
                    ))}
                    <div className="mt-1 pt-1 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          openSettings("profiles");
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-white/8"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>{t.tabProfiles}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Daily remaining screen time (especially clear in Kids Mode) */}
              <span className="text-zinc-400 tabular-nums whitespace-nowrap">
                {t.dailyRemaining}: {remainingKidsMinutes} {t.minutesShort}
              </span>

              {sleepRemainingMin !== null && (
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, sleepTimerEndsAt: null }))}
                  className="flex items-center gap-1.5 text-amber-200 hover:text-white tabular-nums whitespace-nowrap"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>
                    {t.sleepTimerActive} {sleepRemainingMin} {t.minutesShort}
                  </span>
                </button>
              )}

              {state.smartHome.cinemaModeActive && (
                <button
                  type="button"
                  onClick={() => applyCinemaLighting(false)}
                  className="text-amber-200/90 hover:text-white whitespace-nowrap"
                >
                  {t.smartLightsDimmed}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditMode((m) => !m)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  editMode
                    ? "bg-white text-zinc-950"
                    : "text-zinc-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>{editMode ? t.doneMoving : t.moveApps}</span>
              </button>

              <button
                type="button"
                onClick={() => setRemoteOpen((o) => !o)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  remoteOpen
                    ? "bg-white/20 text-white"
                    : "text-zinc-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>{t.remoteButton}</span>
              </button>

              <button
                type="button"
                onClick={() => openSettings("system")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t.sleepButton}</span>
              </button>

              {activeProfile.isKids && (
                <button
                  type="button"
                  onClick={() => {
                    const firstAdult = state.profiles.find((p) => !p.isKids);
                    if (firstAdult) {
                      setPinRequest({
                        onApproved: () => {
                          setPinRequest(null);
                          setState((prev) => ({ ...prev, activeProfileId: firstAdult.id }));
                        },
                      });
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-200 hover:bg-amber-400/15 transition-colors whitespace-nowrap shrink-0"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.exitKidsMode}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openSettings("appearance")}
                aria-label={t.navSettings}
                className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {editMode && (
            <p className="text-xs text-amber-200/90 -mt-6">{t.moveHint}</p>
          )}

          {/* Reorderable App Grid */}
          <AppGrid
            apps={orderedApps}
            language={activeProfile.language}
            layoutMode={activeProfile.appearance.layoutMode}
            tileSize={activeProfile.appearance.tileSize}
            gridColumns={activeProfile.appearance.gridColumns}
            focusedZone={focusedZone}
            focusedIndex={focusedAppIdx}
            editMode={editMode}
            lockedAppIds={activeProfile.parental.lockedAppIds}
            accentHex={accent.hex}
            onFocusIndex={(idx) => {
              setFocusedZone("apps");
              setFocusedAppIdx(idx);
            }}
            onOpenApp={handleOpenApp}
            onMoveApp={handleMoveApp}
          />

          {/* Personalized Movie Recommendations */}
          <RecommendationRow
            movies={recommendedMovies}
            language={activeProfile.language}
            isKidsMode={activeProfile.isKids}
            favoriteGenres={activeProfile.favoriteGenres}
            focusedZone={focusedZone}
            focusedIndex={focusedMovieIdx}
            aiLoading={aiRecLoading}
            aiError={aiRecError}
            accentHex={accent.hex}
            searchFilter={movieSearchFilter}
            onClearFilter={() => setMovieSearchFilter(null)}
            onFocusIndex={(idx) => {
              setFocusedZone("movies");
              setFocusedMovieIdx(idx);
            }}
            onSelectMovie={(mv) => {
              playSound("select");
              setPlayingMovie(mv);
            }}
            onRequestAiPicks={() => void handleRequestAiPicks()}
          />
        </main>

        {/* Quiet Minimal Footer with Designer Credit */}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/8 text-xs text-zinc-400">
          <span>{t.adFreeNote}</span>
          <span className="text-zinc-300/85">@desain by. Syahrial Aditya Azhar</span>
        </footer>
      </div>

      {/* App Launch Preview Modal (for non-Cinema apps) */}
      {openedAppModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-6 animate-fade-in"
          onClick={() => setOpenedAppModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-zinc-950 border border-white/12 p-8 space-y-5 animate-rise-in"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-2xl font-medium text-white">
                  {openedAppModal.name}
                </h3>
                <p className="text-sm text-zinc-400 mt-1">
                  {t.appDescriptions[openedAppModal.descriptionKey]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenedAppModal(null)}
                aria-label={t.close}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setOpenedAppModal(null);
                  setPlayingMovie(recommendedMovies[0] ?? MOVIE_CATALOG[0]);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
              >
                {t.watchNow}
              </button>
              <button
                type="button"
                onClick={() => setOpenedAppModal(null)}
                className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Cinema Player */}
      {playingMovie && (
        <CinemaPlayer
          movie={playingMovie}
          language={activeProfile.language}
          smartHome={state.smartHome}
          gazeConfig={state.gaze}
          sleepAtEndOfMovie={state.sleepAtEndOfMovie}
          onClose={() => {
            applyCinemaLighting(false);
            setPlayingMovie(null);
          }}
          onPlaybackChange={applyCinemaLighting}
          onLogMinutes={handleLogMinutes}
          onMovieEnded={() => {
            applyCinemaLighting(false);
            setPlayingMovie(null);
            if (state.sleepAtEndOfMovie) {
              setState((prev) => ({ ...prev, sleepAtEndOfMovie: false }));
              setSleeping(true);
            }
          }}
          onToggleWebcam={() =>
            setState((prev) => ({
              ...prev,
              gaze: { ...prev.gaze, useWebcam: !prev.gaze.useWebcam },
            }))
          }
          onToggleAutoDim={() =>
            setState((prev) => ({
              ...prev,
              smartHome: {
                ...prev.smartHome,
                autoDimOnMovie: !prev.smartHome.autoDimOnMovie,
              },
            }))
          }
          onToggleSleepAtEnd={() =>
            setState((prev) => ({ ...prev, sleepAtEndOfMovie: !prev.sleepAtEndOfMovie }))
          }
        />
      )}

      {/* Voice & Virtual Assistant Overlay */}
      {voiceOpen && (
        <VoiceAssistantOverlay
          language={activeProfile.language}
          isProcessing={voiceProcessing}
          lastReply={voiceReply}
          error={voiceError}
          onSubmitQuery={(q) => void handleVoiceSubmit(q)}
          onClose={() => setVoiceOpen(false)}
        />
      )}

      {/* Settings Drawer */}
      {settingsOpen && (
        <SettingsDrawer
          initialTab={settingsTab}
          state={state}
          activeProfile={activeProfile}
          allWallpapers={allWallpapers}
          apps={orderedApps}
          onClose={() => setSettingsOpen(false)}
          onUpdateProfile={updateProfile}
          onSwitchProfile={handleSwitchProfile}
          onAddProfile={(name, isKids, genres) => {
            const id = `profile-${Date.now()}`;
            const colors = ["#E5A93C", "#60A5FA", "#6EE7B7", "#FDA4AF", "#C4B5FD"];
            const avatarColor = colors[state.profiles.length % colors.length];
            const initials = name
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            const newProfile: UserProfile = {
              id,
              name,
              initials: initials || "TV",
              avatarColor,
              isKids,
              language: activeProfile.language,
              favoriteGenres: genres.length > 0 ? genres : ["Family"],
              watchedTodayMinutes: 0,
              peakHour: "19:00",
              weeklyMinutes: [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => ({
                dayIndex,
                minutes: 0,
              })),
              genreMinutes: {},
              appearance: { ...activeProfile.appearance },
              parental: {
                dailyLimitMinutes: isKids ? 60 : 180,
                maxRating: isKids ? "G" : "R",
                bedtimeEnabled: isKids,
                bedtimeStart: isKids ? "20:00" : "23:00",
                bedtimeEnd: "06:30",
                lockedAppIds: isKids ? ["streamtube", "browser", "livetv", "radio"] : [],
              },
            };
            setState((prev) => ({
              ...prev,
              profiles: [...prev.profiles, newProfile],
              activeProfileId: id,
            }));
          }}
          onDeleteProfile={(profileId) =>
            setState((prev) => ({
              ...prev,
              profiles: prev.profiles.filter((p) => p.id !== profileId),
            }))
          }
          onUploadWallpaper={(name, dataUrl) => {
            const wp = { id: `custom-${Date.now()}`, name, url: dataUrl, mood: "Custom", isCustom: true };
            setState((prev) => ({
              ...prev,
              customWallpapers: [...prev.customWallpapers, wp],
              profiles: prev.profiles.map((p) =>
                p.id === activeProfile.id
                  ? { ...p, appearance: { ...p.appearance, wallpaperId: wp.id } }
                  : p
              ),
            }));
          }}
          onUpdateScreensaver={(patch: Partial<ScreensaverConfig>) =>
            setState((prev) => ({ ...prev, screensaver: { ...prev.screensaver, ...patch } }))
          }
          onPreviewScreensaver={() => {
            setSettingsOpen(false);
            setScreensaverActive(true);
          }}
          onChangePin={(newPin) => setState((prev) => ({ ...prev, familyPin: newPin }))}
          onUpdateDevice={(deviceId, patch) =>
            setState((prev) => ({
              ...prev,
              smartHome: {
                ...prev.smartHome,
                devices: prev.smartHome.devices.map((d) =>
                  d.id === deviceId ? { ...d, ...patch } : d
                ),
              },
            }))
          }
          onUpdateSmartHomeConfig={(patch) =>
            setState((prev) => ({
              ...prev,
              smartHome: { ...prev.smartHome, ...patch },
            }))
          }
          onTestCinemaScene={applyCinemaLighting}
          onUpdateWeatherCity={(city) => setState((prev) => ({ ...prev, weatherCity: city }))}
          onToggleSound={() => setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          onSetSleepTimer={(mins) => {
            setState((prev) => ({
              ...prev,
              sleepTimerEndsAt: mins ? Date.now() + mins * 60 * 1000 : null,
            }));
            showToast(mins ? `${t.sleepTimerActive} ${mins} ${t.minutesShort}` : t.sleepOff);
          }}
          onTriggerBackgroundUpdate={triggerBackgroundUpdate}
          onUpdateAutoUpdate={(patch: Partial<AutoUpdateConfig>) =>
            setState((prev) => ({ ...prev, autoUpdate: { ...prev.autoUpdate, ...patch } }))
          }
          onUpdateGaze={(patch: Partial<GazeConfig>) =>
            setState((prev) => ({ ...prev, gaze: { ...prev.gaze, ...patch } }))
          }
        />
      )}

      {/* Ambient Screensaver */}
      {screensaverActive && (
        <Screensaver
          config={state.screensaver}
          wallpapers={allWallpapers}
          language={activeProfile.language}
          hour24={activeProfile.appearance.hour24}
          weather={weather}
          onWake={() => setScreensaverActive(false)}
        />
      )}

      {/* Virtual TV Remote Control */}
      {remoteOpen && !screensaverActive && !playingMovie && !sleeping && (
        <RemoteControlWidget
          language={activeProfile.language}
          editMode={editMode}
          onClose={() => setRemoteOpen(false)}
          onDpad={handleDpad}
          onVoice={() => setVoiceOpen(true)}
          onScreensaver={() => setScreensaverActive(true)}
          onSleep={() => {
            setState((prev) => ({ ...prev, sleepTimerEndsAt: Date.now() + 30 * 60 * 1000 }));
            showToast(`${t.sleepTimerActive} 30 ${t.minutesShort}`);
          }}
          onToggleEditLayout={() => setEditMode((m) => !m)}
          onToggleLights={() => applyCinemaLighting(!state.smartHome.cinemaModeActive)}
        />
      )}

      {/* Kids Mode Time-Limit Overlay */}
      {kidsTimeUp && !pinRequest && !sleeping && (
        <KidsTimeUpOverlay
          language={activeProfile.language}
          onAdd15Min={() =>
            setPinRequest({
              onApproved: () => {
                setPinRequest(null);
                updateProfile(activeProfile.id, (p) => ({
                  ...p,
                  parental: { ...p.parental, dailyLimitMinutes: p.parental.dailyLimitMinutes + 15 },
                }));
              },
            })
          }
          onExitKidsMode={() => {
            const firstAdult = state.profiles.find((p) => !p.isKids);
            if (firstAdult) {
              setPinRequest({
                onApproved: () => {
                  setPinRequest(null);
                  setState((prev) => ({ ...prev, activeProfileId: firstAdult.id }));
                },
              });
            }
          }}
        />
      )}

      {/* PIN Modal */}
      {pinRequest && (
        <PinPadModal
          language={activeProfile.language}
          expectedPin={state.familyPin}
          onSuccess={pinRequest.onApproved}
          onCancel={() => setPinRequest(null)}
          onPlaySound={playSound}
        />
      )}

      {/* Sleep / Power-Off Screen */}
      {sleeping && (
        <SleepOverlay
          language={activeProfile.language}
          onWake={() => setSleeping(false)}
        />
      )}

      {/* Quiet Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-zinc-950/92 border border-white/15 text-xs text-zinc-100 shadow-2xl backdrop-blur-md animate-rise-in whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
