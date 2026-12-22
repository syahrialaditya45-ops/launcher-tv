import { useEffect, useState } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";
import { ClockStyle, LanguageCode, WeatherData } from "../types";
import { I18N } from "../i18n";

interface ClockWeatherWidgetProps {
  language: LanguageCode;
  profileName: string;
  clockStyle: ClockStyle;
  hour24: boolean;
  weather: WeatherData | null;
  weatherLoading: boolean;
  onRefreshWeather: () => void;
  onOpenAppearance: () => void;
}

function WeatherGlyph({ condition, className }: { condition: string; className?: string }) {
  switch (condition) {
    case "clear":
      return <Sun className={className} />;
    case "partly_cloudy":
      return <CloudSun className={className} />;
    case "cloudy":
      return <Cloud className={className} />;
    case "fog":
      return <CloudFog className={className} />;
    case "rain":
      return <CloudRain className={className} />;
    case "showers":
      return <CloudDrizzle className={className} />;
    case "snow":
      return <CloudSnow className={className} />;
    case "storm":
      return <CloudLightning className={className} />;
    default:
      return <CloudSun className={className} />;
  }
}

export function ClockWeatherWidget({
  language,
  profileName,
  clockStyle,
  hour24,
  weather,
  weatherLoading,
  onRefreshWeather,
  onOpenAppearance,
}: ClockWeatherWidgetProps) {
  const t = I18N[language];
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 11
      ? t.greetingMorning
      : hour < 15
        ? t.greetingAfternoon
        : hour < 19
          ? t.greetingEvening
          : t.greetingNight;

  const localeMap: Record<LanguageCode, string> = {
    id: "id-ID",
    en: "en-US",
    ja: "ja-JP",
    es: "es-ES",
  };

  const timeString = now.toLocaleTimeString(localeMap[language], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: !hour24,
  });

  const dateString = now.toLocaleDateString(localeMap[language], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const conditionText = (cond: string) => {
    switch (cond) {
      case "clear":
        return t.weatherClear;
      case "partly_cloudy":
        return t.weatherPartlyCloudy;
      case "cloudy":
        return t.weatherCloudy;
      case "fog":
        return t.weatherFog;
      case "rain":
        return t.weatherRain;
      case "snow":
        return t.weatherSnow;
      case "showers":
        return t.weatherShowers;
      case "storm":
        return t.weatherStorm;
      default:
        return t.weatherPartlyCloudy;
    }
  };

  if (clockStyle === "compact") {
    return (
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-zinc-300/90 tracking-wide">
            {greeting}, {profileName}
          </p>
          <div className="mt-1 flex items-baseline gap-4">
            <button
              type="button"
              onClick={onOpenAppearance}
              className="font-display text-5xl md:text-6xl font-light tracking-tight text-white tabular-nums hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
            >
              {timeString}
            </button>
            <span className="text-sm text-zinc-300/80 whitespace-nowrap">{dateString}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefreshWeather}
          className="group flex items-center gap-3 text-left px-3 py-2 -mr-3 rounded-xl hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {weather ? (
            <>
              <WeatherGlyph condition={weather.condition} className="w-7 h-7 text-amber-200/90 shrink-0" />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-normal text-white tabular-nums">
                    {weather.temp}°
                  </span>
                  <span className="text-xs text-zinc-300/90">{weather.city}</span>
                </div>
                <p className="text-xs text-zinc-400">
                  {conditionText(weather.condition)} · {weather.high}° / {weather.low}°
                </p>
              </div>
            </>
          ) : (
            <span className="text-xs text-zinc-400">
              {weatherLoading ? "..." : t.weatherOffline}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
      <div>
        <p className="text-sm md:text-[15px] text-zinc-200/85 tracking-wide">
          {greeting}, {profileName}
        </p>
        <button
          type="button"
          onClick={onOpenAppearance}
          className={`block mt-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl transition-opacity hover:opacity-95 ${
            clockStyle === "editorial"
              ? "font-serif text-6xl sm:text-7xl lg:text-8xl font-light tracking-tight text-white leading-none tabular-nums"
              : "font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-light tracking-tighter text-white leading-none tabular-nums"
          }`}
        >
          {timeString}
        </button>
        <p className="mt-2.5 text-sm text-zinc-300/80 tracking-wide">
          {dateString}
        </p>
      </div>

      {/* Clean unboxed Weather readout separated by subtle hairline */}
      <button
        type="button"
        onClick={onRefreshWeather}
        title={t.weatherCity}
        className="group flex items-center gap-4 text-left md:border-l md:border-white/15 md:pl-7 py-1 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg shrink-0"
      >
        {weather ? (
          <>
            <WeatherGlyph condition={weather.condition} className="w-10 h-10 text-amber-200/90 shrink-0" />
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-4xl font-light text-white tabular-nums">
                  {weather.temp}°C
                </span>
                <span className="text-sm text-zinc-200/90 whitespace-nowrap">{weather.city}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-zinc-300/75 tabular-nums whitespace-nowrap">
                <span>{conditionText(weather.condition)}</span>
                <span aria-hidden="true">·</span>
                <span>{weather.high}° / {weather.low}°</span>
                <span aria-hidden="true">·</span>
                <span>{t.weatherHumidity} {weather.humidity}%</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <CloudSun className="w-8 h-8 text-zinc-400" />
            <div>
              <p className="text-sm text-zinc-300">
                {weatherLoading ? "..." : t.weatherOffline}
              </p>
              <p className="text-xs text-zinc-500">Jakarta</p>
            </div>
          </div>
        )}
      </button>
    </div>
  );
}
