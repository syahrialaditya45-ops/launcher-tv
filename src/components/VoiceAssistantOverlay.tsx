import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, X } from "lucide-react";
import { LanguageCode } from "../types";
import { I18N, SPEECH_LOCALES } from "../i18n";

interface VoiceAssistantOverlayProps {
  language: LanguageCode;
  isProcessing: boolean;
  lastReply: string | null;
  error: string | null;
  onSubmitQuery: (query: string) => void;
  onClose: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function VoiceAssistantOverlay({
  language,
  isProcessing,
  lastReply,
  error,
  onSubmitQuery,
  onClose,
}: VoiceAssistantOverlayProps) {
  const t = I18N[language];
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      recognitionRef.current?.stop();
    };
  }, [onClose]);

  const startListening = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = SPEECH_LOCALES[language];
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript.trim()) {
          setText(transcript);
          onSubmitQuery(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setSpeechSupported(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isProcessing) return;
    onSubmitQuery(text.trim());
    setText("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm p-4 md:p-10 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-zinc-950/95 border border-white/12 p-6 md:p-7 shadow-2xl animate-rise-in space-y-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={startListening}
              aria-label={t.voiceTitle}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                listening
                  ? "bg-amber-400 text-zinc-950 scale-105"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {listening ? <Mic className="w-5 h-5" /> : speechSupported ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5 text-zinc-400" />}
            </button>
            <div>
              <h3 className="font-display text-base font-medium text-white">
                {t.voiceTitle}
              </h3>
              <p className="text-xs text-zinc-400">
                {listening
                  ? t.voiceListening
                  : isProcessing
                    ? t.voiceThinking
                    : !speechSupported
                      ? t.voiceNoSpeech
                      : t.voicePlaceholder}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {(lastReply || error) && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              error
                ? "bg-rose-500/12 border border-rose-400/25 text-rose-200"
                : "bg-white/6 border border-white/10 text-zinc-100"
            }`}
          >
            {error ?? lastReply}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.voicePlaceholder}
            className="flex-1 bg-white/6 border border-white/12 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35 transition-colors"
          />
          <button
            type="submit"
            disabled={!text.trim() || isProcessing}
            className="h-11 w-11 rounded-xl bg-white text-zinc-950 flex items-center justify-center hover:bg-zinc-200 disabled:opacity-35 transition-colors shrink-0"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        <div className="space-y-2 pt-1">
          <p className="text-[11px] text-zinc-500">{t.voiceQuickLabel}</p>
          <div className="flex flex-wrap gap-2">
            {t.voiceSuggestions.map((cmd) => (
              <button
                key={cmd}
                type="button"
                disabled={isProcessing}
                onClick={() => onSubmitQuery(cmd)}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/6 hover:bg-white/14 text-zinc-300 hover:text-white transition-colors whitespace-nowrap"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
