import { useEffect, useState } from "react";
import { Delete, Lock, X } from "lucide-react";
import { LanguageCode } from "../types";
import { I18N } from "../i18n";

interface PinPadModalProps {
  language: LanguageCode;
  expectedPin: string;
  onSuccess: () => void;
  onCancel: () => void;
  onPlaySound?: (type: "move" | "select" | "back" | "error") => void;
}

export function PinPadModal({
  language,
  expectedPin,
  onSuccess,
  onCancel,
  onPlaySound,
}: PinPadModalProps) {
  const t = I18N[language];
  const [digits, setDigits] = useState("");
  const [error, setError] = useState(false);

  const appendDigit = (d: string) => {
    setError(false);
    setDigits((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + d;
      onPlaySound?.("select");
      if (next.length === 4) {
        if (next === expectedPin) {
          window.setTimeout(() => onSuccess(), 120);
        } else {
          onPlaySound?.("error");
          setError(true);
          window.setTimeout(() => setDigits(""), 360);
        }
      }
      return next;
    });
  };

  const backspace = () => {
    onPlaySound?.("back");
    setError(false);
    setDigits((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-6 animate-fade-in">
      <div
        className={`w-full max-w-sm rounded-3xl bg-zinc-950/95 border border-white/12 p-8 shadow-2xl ${
          error ? "animate-shake" : "animate-rise-in"
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-display text-lg font-medium text-white">
                {t.enterPinTitle}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">{t.enterPinSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-dot PIN display */}
        <div className="flex items-center justify-center gap-4 my-7">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                i < digits.length
                  ? error
                    ? "bg-rose-400 scale-110"
                    : "bg-white scale-110"
                  : "bg-white/20"
              }`}
            />
          ))}
        </div>

        <p className={`text-center text-xs mb-5 h-4 ${error ? "text-rose-300" : "text-zinc-500"}`}>
          {error ? t.pinWrong : t.pinHint}
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => appendDigit(k)}
              className="h-12 rounded-xl bg-white/7 hover:bg-white/15 active:scale-95 text-lg font-display font-medium text-white tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/8 transition-colors"
          >
            {t.pinCancel}
          </button>
          <button
            type="button"
            onClick={() => appendDigit("0")}
            className="h-12 rounded-xl bg-white/7 hover:bg-white/15 active:scale-95 text-lg font-display font-medium text-white tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            aria-label="Backspace"
            className="h-12 rounded-xl bg-white/7 hover:bg-white/15 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
