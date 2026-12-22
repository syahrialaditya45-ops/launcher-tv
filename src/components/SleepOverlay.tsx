import { Moon, Power } from "lucide-react";
import { LanguageCode } from "../types";
import { I18N } from "../i18n";

interface SleepOverlayProps {
  language: LanguageCode;
  onWake: () => void;
}

export function SleepOverlay({ language, onWake }: SleepOverlayProps) {
  const t = I18N[language];

  return (
    <div className="fixed inset-0 z-[70] bg-black flex flex-col items-center justify-center p-8 text-center animate-fade-in">
      <Moon className="w-8 h-8 text-zinc-600 mb-5" />
      <h2 className="font-display text-2xl font-light text-zinc-300">{t.powerOffTitle}</h2>
      <p className="text-xs text-zinc-500 mt-2 max-w-sm">{t.powerOffSub}</p>
      <button
        type="button"
        onClick={onWake}
        className="mt-8 flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/18 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Power className="w-4 h-4" />
        <span>{t.wakeTv}</span>
      </button>
    </div>
  );
}
