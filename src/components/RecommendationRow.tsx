import { Play, RefreshCw } from "lucide-react";
import { LanguageCode, MovieItem } from "../types";
import { I18N } from "../i18n";

interface RecommendationRowProps {
  movies: MovieItem[];
  language: LanguageCode;
  isKidsMode: boolean;
  favoriteGenres: string[];
  focusedZone: "apps" | "movies" | "other";
  focusedIndex: number;
  aiLoading: boolean;
  aiError: string | null;
  accentHex: string;
  searchFilter: string | null;
  onClearFilter: () => void;
  onFocusIndex: (idx: number) => void;
  onSelectMovie: (movie: MovieItem) => void;
  onRequestAiPicks: () => void;
}

const PALETTE_GRADIENTS: Record<MovieItem["palette"], string> = {
  slate: "from-slate-800 via-zinc-900 to-neutral-950",
  amber: "from-amber-950/90 via-stone-900 to-zinc-950",
  emerald: "from-emerald-950/90 via-zinc-900 to-neutral-950",
  indigo: "from-indigo-950/90 via-slate-900 to-zinc-950",
  rose: "from-rose-950/85 via-zinc-900 to-neutral-950",
  ocean: "from-cyan-950/85 via-slate-900 to-zinc-950",
};

export function RecommendationRow({
  movies,
  language,
  isKidsMode,
  favoriteGenres,
  focusedZone,
  focusedIndex,
  aiLoading,
  aiError,
  accentHex,
  searchFilter,
  onClearFilter,
  onFocusIndex,
  onSelectMovie,
  onRequestAiPicks,
}: RecommendationRowProps) {
  const t = I18N[language];

  const getSynopsis = (s: MovieItem["synopsis"]) => {
    if (typeof s === "string") return s;
    return s[language] ?? s.en ?? s.id;
  };

  return (
    <section aria-label={isKidsMode ? t.safePicksForKids : t.recommendedForYou} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-3">
        <div>
          <h2 className="font-display text-lg font-medium text-white tracking-tight">
            {isKidsMode ? t.safePicksForKids : t.recommendedForYou}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {searchFilter
              ? `${searchFilter} · `
              : ""}
            {favoriteGenres.join(" · ")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {searchFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="text-xs text-zinc-300 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.close}
            </button>
          )}
          <button
            type="button"
            onClick={onRequestAiPicks}
            disabled={aiLoading}
            className="flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white py-1.5 px-3 rounded-lg bg-white/8 hover:bg-white/14 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${aiLoading ? "animate-spin" : ""}`} />
            <span>{aiLoading ? t.loadingAiPicks : t.askAiPicks}</span>
          </button>
        </div>
      </div>

      {aiError && (
        <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-400/20 rounded-xl px-4 py-2.5">
          {aiError}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {movies.map((movie, idx) => {
          const isFocused = focusedZone === "movies" && focusedIndex === idx;
          return (
            <button
              key={movie.id}
              type="button"
              onMouseEnter={() => onFocusIndex(idx)}
              onFocus={() => onFocusIndex(idx)}
              onClick={() => onSelectMovie(movie)}
              style={
                isFocused
                  ? {
                      boxShadow: `0 0 0 2px #fafafa, 0 20px 40px -16px rgba(0,0,0,0.8), 0 0 0 5px ${accentHex}28`,
                    }
                  : undefined
              }
              className={`group relative overflow-hidden rounded-2xl aspect-[16/10] text-left transition-all duration-200 ease-out focus-visible:outline-none bg-gradient-to-br ${
                PALETTE_GRADIENTS[movie.palette]
              } ${isFocused ? "scale-[1.03] z-10" : "hover:scale-[1.015]"}`}
            >
              {movie.imageUrl && (
                <img
                  src={movie.imageUrl}
                  alt={movie.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              )}

              {/* Measured scrim for crisp 4.5:1 text contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

              <div className="relative h-full flex flex-col justify-between p-4">
                <div className="flex items-center justify-between text-[11px] text-zinc-200/85 tabular-nums">
                  <span>
                    {movie.genre} · {movie.rating}
                  </span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-white font-medium">
                    <Play className="w-3 h-3 fill-current" />
                    {t.watchNow}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-base font-medium text-white leading-snug line-clamp-1">
                    {movie.title}
                  </h3>
                  <p className="text-[11px] text-zinc-300/85 mt-1 line-clamp-2 leading-relaxed">
                    {getSynopsis(movie.synopsis)}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1.5 tabular-nums">
                    {movie.year} · {movie.durationMin} {t.minutesShort} · {movie.director}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
