import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Home,
  Lightbulb,
  Mic,
  Moon,
  Move,
  RotateCcw,
  Tv,
  X,
} from "lucide-react";
import { LanguageCode } from "../types";
import { I18N } from "../i18n";

interface RemoteControlWidgetProps {
  language: LanguageCode;
  editMode: boolean;
  onClose: () => void;
  onDpad: (dir: "up" | "down" | "left" | "right" | "ok" | "back" | "home") => void;
  onVoice: () => void;
  onScreensaver: () => void;
  onSleep: () => void;
  onToggleEditLayout: () => void;
  onToggleLights: () => void;
}

export function RemoteControlWidget({
  language,
  editMode,
  onClose,
  onDpad,
  onVoice,
  onScreensaver,
  onSleep,
  onToggleEditLayout,
  onToggleLights,
}: RemoteControlWidgetProps) {
  const t = I18N[language];

  return (
    <aside className="fixed bottom-6 right-6 z-40 w-56 rounded-3xl bg-zinc-950/95 backdrop-blur-xl border border-white/14 p-5 shadow-2xl animate-rise-in select-none">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium text-zinc-300">{t.remoteButton}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onSleep}
            title={t.sleepButton}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-300 hover:bg-white/10 transition-colors"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Circular D-pad */}
      <div className="mx-auto w-36 h-36 rounded-full bg-white/5 border border-white/10 relative flex items-center justify-center">
        <button
          type="button"
          onClick={() => onDpad("up")}
          aria-label="Up"
          className="absolute top-1.5 left-1/2 -translate-x-1/2 p-2 text-zinc-300 hover:text-white active:scale-90 transition-all"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDpad("down")}
          aria-label="Down"
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 p-2 text-zinc-300 hover:text-white active:scale-90 transition-all"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDpad("left")}
          aria-label="Left"
          className="absolute left-1.5 top-1/2 -translate-y-1/2 p-2 text-zinc-300 hover:text-white active:scale-90 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDpad("right")}
          aria-label="Right"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-zinc-300 hover:text-white active:scale-90 transition-all"
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onDpad("ok")}
          className="w-14 h-14 rounded-full bg-white/15 hover:bg-white hover:text-zinc-950 active:scale-95 text-xs font-semibold text-white transition-all"
        >
          OK
        </button>
      </div>

      {/* Primary remote action row */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <button
          type="button"
          onClick={() => onDpad("back")}
          title={t.backHome}
          className="h-10 rounded-xl bg-white/7 hover:bg-white/15 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDpad("home")}
          title="Home"
          className="h-10 rounded-xl bg-white/7 hover:bg-white/15 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
        >
          <Home className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onVoice}
          title={t.voiceButton}
          className="h-10 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 flex items-center justify-center text-amber-200 transition-colors"
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-2">
        <button
          type="button"
          onClick={onToggleEditLayout}
          title={t.moveApps}
          className={`h-9 rounded-xl flex items-center justify-center transition-colors ${
            editMode ? "bg-white text-zinc-950" : "bg-white/7 hover:bg-white/15 text-zinc-300"
          }`}
        >
          <Move className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onScreensaver}
          title={t.screensaverButton}
          className="h-9 rounded-xl bg-white/7 hover:bg-white/15 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
        >
          <Tv className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggleLights}
          title={t.navSmartHome}
          className="h-9 rounded-xl bg-white/7 hover:bg-white/15 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
        >
          <Lightbulb className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
