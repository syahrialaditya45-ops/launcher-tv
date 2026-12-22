import { useEffect, useState } from "react";
import { LanguageCode, ScreensaverConfig, WallpaperOption, WeatherData } from "../types";
import { I18N } from "../i18n";

interface ScreensaverProps {
  config: ScreensaverConfig;
  wallpapers: WallpaperOption[];
  language: LanguageCode;
  hour24: boolean;
  weather: WeatherData | null;
  onWake: () => void;
}

function AnalogClock({ date }: { date: Date }) {
  const sec = date.getSeconds();
  const min = date.getMinutes() + sec / 60;
  const hr = (date.getHours() % 12) + min / 60;

  return (
    <svg viewBox="0 0 120 120" className="w-36 h-36 md:w-44 md:h-44 drop-shadow-2xl">
      <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 60 + Math.sin(angle) * 47;
        const y1 = 60 - Math.cos(angle) * 47;
        const x2 = 60 + Math.sin(angle) * 52;
        const y2 = 60 - Math.cos(angle) * 52;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(255,255,255,0.55)"
            strokeWidth={i % 3 === 0 ? 1.8 : 1}
          />
        );
      })}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="30"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform={`rotate(${hr * 30} 60 60)`}
      />
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="18"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="1.6"
        strokeLinecap="round"
        transform={`rotate(${min * 6} 60 60)`}
      />
      <line
        x1="60"
        y1="66"
        x2="60"
        y2="16"
        stroke="#E5A93C"
        strokeWidth="1"
        strokeLinecap="round"
        transform={`rotate(${sec * 6} 60 60)`}
      />
      <circle cx="60" cy="60" r="2.8" fill="#fff" />
    </svg>
  );
}

export function Screensaver({
  config,
  wallpapers,
  language,
  hour24,
  weather,
  onWake,
}: ScreensaverProps) {
  const t = I18N[language];
  const slides = wallpapers.filter((w) => config.selectedWallpaperIds.includes(w.id));
  const activeSlides = slides.length > 0 ? slides : wallpapers.slice(0, 1);

  const [slideIdx, setSlideIdx] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const clockId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clockId);
  }, []);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, Math.max(4, config.intervalSec) * 1000);
    return () => window.clearInterval(id);
  }, [activeSlides.length, config.intervalSec]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      onWake();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onWake]);

  const current = activeSlides[slideIdx % activeSlides.length];
  const localeMap: Record<LanguageCode, string> = {
    id: "id-ID",
    en: "en-US",
    ja: "ja-JP",
    es: "es-ES",
  };
  const timeStr = now.toLocaleTimeString(localeMap[language], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: !hour24,
  });
  const dateStr = now.toLocaleDateString(localeMap[language], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onWake}
      onKeyDown={onWake}
      className="fixed inset-0 z-50 bg-black overflow-hidden cursor-pointer animate-fade-in"
    >
      {current && (
        <img
          key={current.id}
          src={current.url}
          alt={current.name}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
            config.kenBurns ? "animate-kenburns" : ""
          }`}
        />
      )}

      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{ backgroundColor: `rgba(0,0,0,${Math.min(0.85, Math.max(0.15, config.dimPercent / 100))})` }}
      />

      <div className="relative h-full w-full flex flex-col justify-between p-10 md:p-16">
        <div className="flex items-center justify-between text-xs text-zinc-200/75">
          <span>{current?.name}</span>
          {weather && (
            <span className="tabular-nums">
              {weather.city} · {weather.temp}°C
            </span>
          )}
        </div>

        <div className="flex flex-col items-start justify-end gap-4 max-w-2xl">
          {config.clockStyle === "analog" && <AnalogClock date={now} />}
          {config.clockStyle === "serif" && (
            <p className="font-serif text-7xl md:text-9xl font-light text-white tracking-tight tabular-nums leading-none">
              {timeStr}
            </p>
          )}
          {config.clockStyle === "minimal" && (
            <p className="font-display text-7xl md:text-9xl font-light text-white tracking-tighter tabular-nums leading-none">
              {timeStr}
            </p>
          )}

          {config.clockStyle !== "none" && (
            <p className="text-sm md:text-base text-zinc-200/80">{dateStr}</p>
          )}

          {config.customQuote.trim() && (
            <p className="mt-2 font-serif text-lg md:text-2xl text-zinc-100/90 font-light leading-relaxed max-w-xl">
              {config.customQuote}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-300/65">
          <span>{t.ssWakeHint}</span>
          <span>@desain by. Syahrial Aditya Azhar</span>
        </div>
      </div>
    </div>
  );
}
