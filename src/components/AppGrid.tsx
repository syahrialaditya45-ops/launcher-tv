import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Cloud,
  Compass,
  Film,
  Gamepad2,
  Globe,
  Home,
  Image as ImageIcon,
  Lock,
  Music,
  Palette,
  Play,
  Radio,
  Sparkles,
  Tv,
} from "lucide-react";
import { LanguageCode, LayoutMode, TileSize, TvApp } from "../types";
import { I18N } from "../i18n";

interface AppGridProps {
  apps: TvApp[];
  language: LanguageCode;
  layoutMode: LayoutMode;
  tileSize: TileSize;
  gridColumns: number;
  focusedZone: "apps" | "movies" | "other";
  focusedIndex: number;
  editMode: boolean;
  lockedAppIds: string[];
  accentHex: string;
  onFocusIndex: (idx: number) => void;
  onOpenApp: (app: TvApp) => void;
  onMoveApp: (fromIndex: number, toIndex: number) => void;
}

function AppIcon({ iconKey, className }: { iconKey: TvApp["iconKey"]; className?: string }) {
  switch (iconKey) {
    case "film":
      return <Film className={className} />;
    case "play":
      return <Play className={className} />;
    case "music":
      return <Music className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "palette":
      return <Palette className={className} />;
    case "image":
      return <ImageIcon className={className} />;
    case "gamepad":
      return <Gamepad2 className={className} />;
    case "radio":
      return <Radio className={className} />;
    case "tv":
      return <Tv className={className} />;
    case "cloud":
      return <Cloud className={className} />;
    case "home":
      return <Home className={className} />;
    case "compass":
      return <Compass className={className} />;
    default:
      return <Film className={className} />;
  }
}

export function AppGrid({
  apps,
  language,
  layoutMode,
  tileSize,
  gridColumns,
  focusedZone,
  focusedIndex,
  editMode,
  lockedAppIds,
  accentHex,
  onFocusIndex,
  onOpenApp,
  onMoveApp,
}: AppGridProps) {
  const t = I18N[language];
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const iconSizeClass =
    tileSize === "sm" ? "w-5 h-5" : tileSize === "lg" ? "w-8 h-8" : "w-6 h-6";

  const dockPaddingClass =
    tileSize === "sm" ? "py-4 px-3" : tileSize === "lg" ? "py-7 px-5" : "py-5 px-4";

  const colClassMap: Record<number, string> = {
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
  };

  const containerClass =
    layoutMode === "dock"
      ? "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3.5"
      : layoutMode === "rows"
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
        : `grid ${colClassMap[gridColumns] ?? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"} gap-4`;

  return (
    <div className={containerClass} role="list">
      {apps.map((app, idx) => {
        const isFocused = focusedZone === "apps" && focusedIndex === idx;
        const isLocked = lockedAppIds.includes(app.id);

        return (
          <div
            key={app.id}
            role="listitem"
            draggable={editMode}
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => {
              if (editMode) e.preventDefault();
            }}
            onDrop={() => {
              if (editMode && dragIdx !== null && dragIdx !== idx) {
                onMoveApp(dragIdx, idx);
              }
              setDragIdx(null);
            }}
            className="relative group"
          >
            <button
              type="button"
              onMouseEnter={() => onFocusIndex(idx)}
              onFocus={() => onFocusIndex(idx)}
              onClick={() => {
                if (!editMode) onOpenApp(app);
              }}
              style={
                isFocused
                  ? {
                      boxShadow: `0 0 0 2px #fafafa, 0 18px 36px -14px rgba(0,0,0,0.75), 0 0 0 6px ${accentHex}28`,
                    }
                  : undefined
              }
              className={`w-full text-left rounded-2xl backdrop-blur-md transition-all duration-200 ease-out focus-visible:outline-none ${
                app.accentBg
              } ${
                isFocused
                  ? "scale-[1.03] bg-zinc-800/90"
                  : "hover:bg-zinc-800/75"
              } ${
                editMode ? "border border-dashed border-white/35" : "border border-white/8"
              } ${
                layoutMode === "rows"
                  ? "flex items-center gap-4 p-4"
                  : `flex flex-col items-center justify-center text-center gap-2.5 ${dockPaddingClass}`
              } ${isLocked ? "opacity-55" : "opacity-100"}`}
            >
              <div className="relative flex items-center justify-center shrink-0">
                <AppIcon iconKey={app.iconKey} className={`${iconSizeClass} ${app.accentFg}`} />
                {isLocked && (
                  <Lock className="w-3 h-3 text-zinc-300 absolute -right-2 -top-1.5" />
                )}
              </div>

              <div className={layoutMode === "rows" ? "min-w-0 flex-1" : "w-full"}>
                <p
                  className={`font-medium text-zinc-100 truncate ${
                    tileSize === "sm" ? "text-xs" : tileSize === "lg" ? "text-base" : "text-sm"
                  }`}
                >
                  {app.name}
                </p>
                {layoutMode === "rows" && (
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {t.appDescriptions[app.descriptionKey] ?? ""}
                  </p>
                )}
              </div>
            </button>

            {editMode && (
              <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
                <button
                  type="button"
                  disabled={idx === 0}
                  aria-label="Move left"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveApp(idx, idx - 1);
                  }}
                  className="p-1.5 rounded-lg bg-black/75 text-white hover:bg-white hover:text-black disabled:opacity-30 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === apps.length - 1}
                  aria-label="Move right"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMoveApp(idx, idx + 1);
                  }}
                  className="p-1.5 rounded-lg bg-black/75 text-white hover:bg-white hover:text-black disabled:opacity-30 transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
