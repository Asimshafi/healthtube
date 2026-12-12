"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Search } from "lucide-react";

interface PatientSearchBoxProps {
  defaultQuery?: string;
  actionPath?: string;
  large?: boolean;
  placeholder?: string;
}

const VOICE_LOCALES = [
  { code: "en-US", label: "EN" },
  { code: "ur-PK", label: "اردو" },
  { code: "ps-AF", label: "پښتو" },
  { code: "ar-SA", label: "عربي" },
];

export function PatientSearchBox({
  defaultQuery = "",
  actionPath = "/search",
  large = false,
  placeholder = "Search a disease, symptom, medicine, test, or health question...",
}: PatientSearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);
  const [voiceLang, setVoiceLang] = useState("en-US");
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push(actionPath);
      return;
    }
    router.push(`${actionPath}?q=${encodeURIComponent(trimmed)}`);
  }

  function handleVoiceSearch() {
    setVoiceNotice(null);
    if (typeof window === "undefined") return;

    const SpeechRecognitionCtor =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor || typeof SpeechRecognitionCtor !== "function") {
      setVoiceNotice(
        "Voice search is not supported in this browser. Please type your health question."
      );
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition: any = new (SpeechRecognitionCtor as any)();
      recognition.lang = voiceLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListening(true);
      recognition.onresult = (event: {
        results?: Array<Array<{ transcript?: string }>>;
      }) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
        setListening(false);
        if (transcript) {
          setQuery(transcript);
          router.push(`${actionPath}?q=${encodeURIComponent(transcript)}`);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceNotice(
          "Could not capture audio clearly. Check microphone permission or type below."
        );
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative flex w-full items-center">
        <Search
          className={`pointer-events-none absolute left-4 text-clinical-600 ${
            large ? "h-5 w-5 sm:h-6 sm:w-6" : "h-4 w-4"
          }`}
        />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search diseases, symptoms, medicines, tests, or health questions"
          className={`w-full rounded-2xl border-2 border-slate-300 bg-white text-navy-950 placeholder:text-slate-400 focus:border-clinical-600 focus:outline-none focus:ring-4 focus:ring-clinical-500/15 shadow-xs ${
            large
              ? "pl-12 sm:pl-14 pr-44 sm:pr-56 py-4 sm:py-5 text-base sm:text-lg font-medium"
              : "pl-11 pr-44 py-2.5 text-sm"
          }`}
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          <select
            aria-label="Voice search language"
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            className="hidden sm:block rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            {VOICE_LOCALES.map((vl) => (
              <option key={vl.code} value={vl.code}>
                {vl.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleVoiceSearch}
            title="Speak your health search (Voice Search)"
            aria-label="Voice search"
            className={`inline-flex items-center justify-center rounded-xl border p-2.5 transition-colors cursor-pointer ${
              listening
                ? "border-red-500 bg-red-50 text-red-600 animate-pulse"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-clinical-50 hover:text-clinical-700"
            }`}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          <button
            type="submit"
            className={`rounded-xl bg-clinical-700 font-bold text-white hover:bg-clinical-600 transition-colors cursor-pointer ${
              large ? "px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base" : "px-3.5 py-2 text-xs"
            }`}
          >
            Search
          </button>
        </div>
      </form>

      {voiceNotice && (
        <p className="mt-2 text-xs font-medium text-amber-800">{voiceNotice}</p>
      )}
    </div>
  );
}
