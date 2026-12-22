import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Eye,
  EyeOff,
  Lightbulb,
  LightbulbOff,
  Moon,
  Pause,
  Play,
} from "lucide-react";
import { GazeConfig, LanguageCode, MovieItem, SmartHomeState } from "../types";
import { I18N } from "../i18n";
import { useEyePresence } from "../hooks/useEyePresence";

interface CinemaPlayerProps {
  movie: MovieItem;
  language: LanguageCode;
  smartHome: SmartHomeState;
  gazeConfig: GazeConfig;
  sleepAtEndOfMovie: boolean;
  onClose: () => void;
  onPlaybackChange: (isPlaying: boolean) => void;
  onLogMinutes: (minutes: number, genre: string) => void;
  onMovieEnded: () => void;
  onToggleWebcam: () => void;
  onToggleAutoDim: () => void;
  onToggleSleepAtEnd: () => void;
}

export function CinemaPlayer({
  movie,
  language,
  smartHome,
  gazeConfig,
  sleepAtEndOfMovie,
  onClose,
  onPlaybackChange,
  onLogMinutes,
  onMovieEnded,
  onToggleWebcam,
  onToggleAutoDim,
  onToggleSleepAtEnd,
}: CinemaPlayerProps) {
  const t = I18N[language];
  const [isPlaying, setIsPlaying] = useState(true);
  const [simulatedAway, setSimulatedAway] = useState(false);
  const [autoPausedByGaze, setAutoPausedByGaze] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showHud, setShowHud] = useState(true);

  const totalSec = Math.max(60, movie.durationMin * 60);

  const { viewerPresent, webcamActive, webcamError, videoRef } = useEyePresence({
    enabled: gazeConfig.enabled,
    useWebcam: gazeConfig.useWebcam,
    simulatedAway,
    pauseDelaySec: gazeConfig.pauseDelaySec,
  });

  // React to eye presence transitions
  useEffect(() => {
    if (!gazeConfig.enabled) return;
    if (!viewerPresent && isPlaying) {
      setIsPlaying(false);
      setAutoPausedByGaze(true);
    } else if (viewerPresent && autoPausedByGaze) {
      setIsPlaying(true);
      setAutoPausedByGaze(false);
    }
  }, [viewerPresent, gazeConfig.enabled, isPlaying, autoPausedByGaze]);

  // Notify parent so Smart Home cinema lighting responds live
  useEffect(() => {
    onPlaybackChange(isPlaying);
    return () => {
      onPlaybackChange(false);
    };
  }, [isPlaying, onPlaybackChange]);

  // Advance simulated timeline & log real viewing minutes into weekly report
  useEffect(() => {
    if (!isPlaying) return;
    let tickCounter = 0;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= totalSec) {
          onMovieEnded();
          return totalSec;
        }
        return next;
      });
      tickCounter += 1;
      // Log 1 viewing minute every 15 real seconds during playback so weekly reports update smoothly
      if (tickCounter % 15 === 0) {
        onLogMinutes(1, movie.genre);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, totalSec, movie.genre, onLogMinutes, onMovieEnded]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        onClose();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setAutoPausedByGaze(false);
        setIsPlaying((p) => !p);
      } else if (e.key === "ArrowRight") {
        setElapsedSec((s) => Math.min(totalSec, s + 30));
      } else if (e.key === "ArrowLeft") {
        setElapsedSec((s) => Math.max(0, s - 30));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, totalSec]);

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const progress = Math.min(100, (elapsedSec / totalSec) * 100);
  const synopsis =
    typeof movie.synopsis === "string"
      ? movie.synopsis
      : movie.synopsis[language] ?? movie.synopsis.en ?? movie.synopsis.id;

  const lightsDimmed = smartHome.autoDimOnMovie && isPlaying;

  return (
    <div
      onMouseMove={() => setShowHud(true)}
      className="fixed inset-0 z-50 bg-black overflow-hidden animate-fade-in"
    >
      {/* Hidden or subtle local webcam feed when enabled */}
      <video
        ref={videoRef}
        muted
        playsInline
        className={`fixed top-20 right-6 z-30 w-24 h-16 rounded-xl object-cover border border-white/20 opacity-80 transition-opacity ${
          webcamActive ? "block" : "hidden"
        }`}
      />

      {/* Film backdrop */}
      {movie.imageUrl ? (
        <img
          src={movie.imageUrl}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            isPlaying ? "animate-kenburns opacity-90" : "scale-100 opacity-60 blur-[2px]"
          }`}
        />
      ) : (
        <div
          className={`absolute inset-0 bg-gradient-to-br from-slate-900 via-zinc-950 to-black transition-opacity duration-700 ${
            isPlaying ? "opacity-100" : "opacity-65"
          }`}
        />
      )}

      {/* Ambient theater vignette */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${
          lightsDimmed
            ? "bg-gradient-to-t from-black/95 via-black/30 to-black/70"
            : "bg-gradient-to-t from-black/85 via-black/25 to-black/55"
        }`}
      />

      {/* Simulated Gaze Away Overlay */}
      {autoPausedByGaze && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/55 backdrop-blur-sm text-center p-6 animate-fade-in">
          <EyeOff className="w-10 h-10 text-amber-300 mb-4" />
          <p className="font-display text-2xl font-medium text-white">{t.gazeAwayPaused}</p>
          <button
            type="button"
            onClick={() => {
              setSimulatedAway(false);
              setAutoPausedByGaze(false);
              setIsPlaying(true);
            }}
            className="mt-6 px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors"
          >
            {t.play}
          </button>
        </div>
      )}

      {/* HUD */}
      <div
        className={`relative z-30 h-full flex flex-col justify-between p-6 md:p-10 transition-opacity duration-300 ${
          showHud ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-sm text-zinc-200 hover:text-white px-3.5 py-2 rounded-xl bg-black/45 backdrop-blur-md hover:bg-white/15 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backHome}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Smart Home cinema status toggle */}
            <button
              type="button"
              onClick={onToggleAutoDim}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md transition-colors ${
                lightsDimmed
                  ? "bg-amber-400/20 text-amber-200 border border-amber-300/30"
                  : "bg-black/45 text-zinc-300 border border-white/10 hover:text-white"
              }`}
            >
              {lightsDimmed ? <LightbulbOff className="w-3.5 h-3.5" /> : <Lightbulb className="w-3.5 h-3.5" />}
              <span className="whitespace-nowrap">
                {lightsDimmed ? t.smartLightsDimmed : t.smartLightsNormal}
              </span>
            </button>

            {/* Sleep at end of movie */}
            <button
              type="button"
              onClick={onToggleSleepAtEnd}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl backdrop-blur-md transition-colors ${
                sleepAtEndOfMovie
                  ? "bg-white/20 text-white border border-white/30"
                  : "bg-black/45 text-zinc-300 border border-white/10 hover:text-white"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="whitespace-nowrap">{t.sleepEndOfMovie}</span>
            </button>
          </div>
        </div>

        {/* Bottom cinema controls */}
        <div className="max-w-4xl w-full mx-auto space-y-5">
          <div>
            <p className="text-xs text-zinc-300/80">
              {movie.genre} · {movie.rating} · {movie.year} · {movie.director}
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-medium text-white tracking-tight mt-1">
              {movie.title}
            </h1>
            <p className="text-sm text-zinc-300/85 mt-2 max-w-2xl leading-relaxed">{synopsis}</p>
          </div>

          {/* Seekbar */}
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={totalSec}
              value={elapsedSec}
              onChange={(e) => setElapsedSec(Number(e.target.value))}
              className="tv-slider w-full cursor-pointer"
              aria-label="Playback position"
            />
            <div className="flex items-center justify-between text-xs text-zinc-300 tabular-nums">
              <span>{formatTime(elapsedSec)}</span>
              <span>{Math.round(progress)}% · {formatTime(totalSec)}</span>
            </div>
          </div>

          {/* Primary controls & Gaze Eye Detection bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAutoPausedByGaze(false);
                  setIsPlaying((p) => !p);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? t.pause : t.play}</span>
              </button>
            </div>

            {gazeConfig.enabled && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSimulatedAway((a) => !a)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium backdrop-blur-md border transition-colors ${
                    simulatedAway || autoPausedByGaze
                      ? "bg-amber-400/20 border-amber-300/35 text-amber-200"
                      : "bg-black/45 border-white/12 text-zinc-200 hover:bg-white/15"
                  }`}
                >
                  {simulatedAway || autoPausedByGaze ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span className="whitespace-nowrap">
                    {simulatedAway ? t.play : t.gazeSimulateAway}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleWebcam}
                  title={t.gazePrivacyNote}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium backdrop-blur-md border transition-colors ${
                    webcamActive
                      ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-200"
                      : "bg-black/45 border-white/12 text-zinc-300 hover:text-white hover:bg-white/15"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span className="whitespace-nowrap">{t.gazeWebcam}</span>
                </button>
              </div>
            )}
          </div>

          {webcamError && (
            <p className="text-[11px] text-amber-300/80">{webcamError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
