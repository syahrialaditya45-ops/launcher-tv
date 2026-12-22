import { Clock, ShieldCheck } from "lucide-react";
import { LanguageCode } from "../types";
import { I18N } from "../i18n";

interface KidsTimeUpOverlayProps {
  language: LanguageCode;
  onAdd15Min: () => void;
  onExitKidsMode: () => void;
}

export function KidsTimeUpOverlay({
  language,
  onAdd15Min,
  onExitKidsMode,
}: KidsTimeUpOverlayProps) {
  const t = I18N[language];

  return (
    <div className="fixed inset-0 z-[65] bg-zinc-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center animate-fade-in">
      <Clock className="w-10 h-10 text-amber-300 mb-5" />
      <h2 className="font-display text-3xl font-medium text-white text-balance max-w-md">
        {t.kidsLimitTitle}
      </h2>
      <p className="text-sm text-zinc-400 mt-3 max-w-sm">{t.kidsLimitSub}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onAdd15Min}
          className="px-5 py-2.5 rounded-xl bg-white text-zinc-950 text-sm font-medium hover:bg-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {t.add15Min}
        </button>
        <button
          type="button"
          onClick={onExitKidsMode}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{t.exitKidsMode}</span>
        </button>
      </div>
    </div>
  );
}
