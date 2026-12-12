"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  Flag,
  Globe2,
  HelpCircle,
  Languages,
  Printer,
  Share2,
  Sparkles,
  Stethoscope,
  Type,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  ContentReferenceItem,
  StructuredDisease,
  SupportedLanguageCode,
} from "@/types/clinical";
import type { HealthVideo } from "@/types/health";
import { ClinicalTrustMatrix } from "./ClinicalTrustMatrix";
import { VisualMedicalDiagram } from "./VisualMedicalDiagram";
import { BookmarkEntityButton } from "./BookmarkEntityButton";
import { VideoCard } from "./VideoCard";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface DiseaseInteractiveGuideProps {
  disease: StructuredDisease;
  references: ContentReferenceItem[];
  relatedVideos: HealthVideo[];
  relatedDiseases: StructuredDisease[];
  approvedTranslationsByLang: Record<
    SupportedLanguageCode,
    Record<string, string>
  >;
  userId: string | null;
  initialBookmarked: boolean;
}

const LANG_OPTIONS: Array<{
  code: SupportedLanguageCode;
  label: string;
  speechLocale: string;
  dir: "ltr" | "rtl";
}> = [
  { code: "en", label: "English", speechLocale: "en-US", dir: "ltr" },
  { code: "ur", label: "اردو (Urdu)", speechLocale: "ur-PK", dir: "rtl" },
  { code: "ps", label: "پښتو (Pashto)", speechLocale: "ps-AF", dir: "rtl" },
  { code: "ar", label: "العربية (Arabic)", speechLocale: "ar-SA", dir: "rtl" },
];

export function DiseaseInteractiveGuide({
  disease,
  references,
  relatedVideos,
  relatedDiseases,
  approvedTranslationsByLang,
  userId,
  initialBookmarked,
}: DiseaseInteractiveGuideProps) {
  const [readingMode, setReadingMode] = useState<"simple" | "detailed">(
    "simple"
  );
  const [selectedLang, setSelectedLang] =
    useState<SupportedLanguageCode>("en");
  const [largeText, setLargeText] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Record opt-in reading history ONLY for signed-in users who want learning history
  useEffect(() => {
    if (!userId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("ht_learning_history")
      .upsert(
        {
          user_id: userId,
          entity_type: "disease",
          entity_slug: disease.slug,
          entity_title: disease.name,
          viewed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,entity_type,entity_slug" }
      )
      .then(() => {});
  }, [userId, disease.slug, disease.name]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentLangMeta =
    LANG_OPTIONS.find((l) => l.code === selectedLang) ?? LANG_OPTIONS[0];
  const langTranslations = approvedTranslationsByLang[selectedLang] ?? {};

  // Verified localized summary script (Urdu, Pashto, or approved ht_translations)
  const localizedSummaryText =
    selectedLang === "en"
      ? disease.what_is_simple
      : langTranslations.what_is_simple ||
        (selectedLang === "ur" ? disease.urdu_audio_script : null) ||
        (selectedLang === "ps" ? disease.pashto_audio_script : null) ||
        null;

  const localizedTitle =
    selectedLang === "en"
      ? disease.simple_title
      : langTranslations.simple_title || disease.simple_title;

  function handleSpeakSummary() {
    setTtsNotice(null);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setTtsNotice("Audio read-aloud is not supported on this device browser.");
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const textToRead =
      localizedSummaryText ||
      `${disease.name}. ${disease.simple_title}. ${disease.what_is_simple}`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = currentLangMeta.speechLocale;
    utterance.rate = 0.94;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setTtsNotice(
        "Your device lacks a local voice pack for this language; read the verified script displayed below."
      );
    };

    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function handleShare() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${disease.name} — HealthTube Patient Guide`,
          text: disease.summary_one_liner,
          url,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }

  const textScaleClass = largeText
    ? "text-base sm:text-lg leading-relaxed"
    : "text-sm sm:text-base leading-relaxed";

  return (
    <div className="print-container space-y-7">
      {/* Top Action & Accessibility Controls Bar */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        {/* 1. Explain Simply vs Detailed Medical Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Explanation complexity level"
            className="inline-flex rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setReadingMode("simple")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                readingMode === "simple"
                  ? "bg-clinical-700 text-white shadow-2xs"
                  : "text-slate-700 hover:text-navy-950"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Explain Simply</span>
            </button>
            <button
              type="button"
              onClick={() => setReadingMode("detailed")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                readingMode === "detailed"
                  ? "bg-navy-900 text-white shadow-2xs"
                  : "text-slate-700 hover:text-navy-950"
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              <span>Detailed Medical</span>
            </button>
          </div>

          {/* 2. Language Switcher (EN / UR / PS / AR) */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Languages className="h-4 w-4 text-clinical-700" />
            <select
              aria-label="Select guide language"
              value={selectedLang}
              onChange={(e) => {
                if (
                  typeof window !== "undefined" &&
                  "speechSynthesis" in window
                ) {
                  window.speechSynthesis.cancel();
                  setSpeaking(false);
                }
                setSelectedLang(e.target.value as SupportedLanguageCode);
              }}
              className="bg-transparent text-xs sm:text-sm font-bold text-navy-950 focus:outline-none cursor-pointer"
            >
              {LANG_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Audio / Text-to-Speech Button */}
          <button
            type="button"
            onClick={handleSpeakSummary}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              speaking
                ? "border-red-300 bg-red-50 text-red-700"
                : "border-medical-200 bg-medical-50 text-medical-700 hover:bg-medical-100"
            }`}
          >
            {speaking ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            <span>{speaking ? "Stop Audio" : "Listen (Audio)"}</span>
          </button>
        </div>

        {/* Utility Actions: Large Text, Bookmark, Print, Share */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
              largeText
                ? "border-clinical-600 bg-clinical-50 text-clinical-700"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span>{largeText ? "Standard Text" : "Larger Text"}</span>
          </button>

          <BookmarkEntityButton
            entityType="disease"
            entityId={disease.id}
            entitySlug={disease.slug}
            entityTitle={disease.name}
            userId={userId}
            initialBookmarked={initialBookmarked}
          />

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Guide</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copiedLink ? "Link Copied!" : "Share"}</span>
          </button>
        </div>
      </div>

      {ttsNotice && (
        <div className="no-print rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          {ttsNotice}
        </div>
      )}

      {/* Human-Reviewed Multilingual Summary Card (UR / PS / AR) */}
      {selectedLang !== "en" && (
        <section
          dir={currentLangMeta.dir}
          className="rounded-2xl border-2 border-medical-500/40 bg-medical-50/40 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="rounded-full bg-medical-600 px-3 py-0.5 text-xs font-bold text-white">
              {currentLangMeta.label} • Human-Reviewed Patient Summary
            </span>
            <span dir="ltr" className="text-[11px] font-semibold text-slate-600">
              Clinical Safety Rule: No unreviewed machine translation of medical
              dosing or warnings
            </span>
          </div>

          {localizedSummaryText ? (
            <>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-navy-950">
                {localizedTitle}
              </h2>
              <p className="mt-3 text-base sm:text-lg text-navy-950 font-medium">
                {localizedSummaryText}
              </p>
            </>
          ) : (
            <p dir="ltr" className="mt-2 text-sm text-slate-700">
              A human-reviewed {currentLangMeta.label} clinical summary for this
              condition is currently awaiting specialist language verification.
              To protect patient safety, HealthTube displays the verified
              English medical guidance below rather than unreviewed automated
              translation.
            </p>
          )}
        </section>
      )}

      {/* Disease Header & Section 15 Trust Record */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-clinical-50 border border-clinical-100 px-3 py-1 text-xs font-bold text-clinical-700">
            {disease.category_name ?? "Disease Guide"} • Specialty:{" "}
            {disease.primary_specialty}
          </span>
          <Link
            href={`/assistant?q=${encodeURIComponent(`Help me understand ${disease.name} in simple words and prepare questions for my doctor`)}`}
            className="no-print inline-flex items-center gap-1.5 rounded-xl bg-medical-50 border border-medical-200 px-3 py-1.5 text-xs font-bold text-medical-700 hover:bg-medical-100"
          >
            <Bot className="h-3.5 w-3.5" />
            Ask Health AI About {disease.name}
          </Link>
        </div>

        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
            {disease.name}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base font-semibold text-clinical-700">
            In everyday words: {disease.simple_title}{" "}
            <span className="text-slate-400 font-normal">
              (Medical term: {disease.medical_term})
            </span>
          </p>
          <p className={`mt-3 text-slate-700 ${textScaleClass}`}>
            {disease.summary_one_liner}
          </p>
        </div>

        {/* Section 15: Trust, Clinical Review Status & Last Medical Review Date */}
        <ClinicalTrustMatrix
          editorialStatus={disease.editorial_status}
          isSourceVerified={disease.is_source_verified}
          isAuthorCredentialsVerified={disease.is_author_credentials_verified}
          isClinicallyReviewed={disease.is_clinically_reviewed}
          isEvidenceSupported={disease.is_evidence_supported}
          isOfficialInstitutionalGuidance={
            disease.is_official_institutional_guidance
          }
          evidenceClassification={disease.evidence_classification}
          reviewerLabel={disease.clinical_reviewer_label}
          reviewerCredentials={disease.clinical_reviewer_credentials}
          lastReviewDate={disease.last_medical_review_at}
        />
      </section>

      {/* Section 1 & Section 2: What is this disease + What happens inside the body */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 1 • {readingMode === "simple" ? "Simple Language" : "Clinical Detail"}
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            1. What is this disease?
          </h2>
          <p className={`mt-3 text-slate-700 ${textScaleClass}`}>
            {readingMode === "simple"
              ? disease.what_is_simple
              : disease.what_is_detailed}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 2 • {readingMode === "simple" ? "Body Explanation" : "Pathophysiology"}
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            2. What happens inside the body?
          </h2>
          <p className={`mt-3 text-slate-700 ${textScaleClass}`}>
            {readingMode === "simple"
              ? disease.body_mechanism_simple
              : disease.body_mechanism_detailed}
          </p>
        </section>
      </div>

      {/* Visual Explanation Diagram */}
      <VisualMedicalDiagram
        diagramKey={disease.visual_diagram_key}
        diseaseName={disease.name}
      />

      {/* Section 4 (Prioritized Visually for Safety) & Section 3: Warning Signs & Common Symptoms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-2xl border-2 border-red-200 bg-red-50/50 p-6">
          <div className="flex items-center gap-2 text-red-800">
            <AlertOctagon className="h-5 w-5 text-red-600 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Section 4 • Urgent Safety Check
            </span>
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-red-950">
            4. Important Warning Signs
          </h2>
          <ul className="mt-4 space-y-3">
            {disease.warning_signs.map((ws, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-red-200 bg-white p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-red-950">
                    {ws.sign}
                  </p>
                  {ws.is_emergency && (
                    <span className="shrink-0 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      Emergency
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-red-900 font-medium">
                  {ws.action_note}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 3 • Symptom Recognition
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            3. Common Symptoms
          </h2>
          <ul className="mt-4 space-y-3">
            {disease.common_symptoms.map((sym, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <p className="text-sm font-bold text-navy-950">{sym.symptom}</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  {sym.simple_note}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Section 5, Section 6 & Section 7: Causes, Diagnosis & Common Tests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 5 • Underlying Factors
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            5. Causes and Risk Factors
          </h2>
          <ul className={`mt-4 space-y-2.5 text-slate-700 ${textScaleClass}`}>
            {disease.causes_and_risk_factors.map((cause, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-clinical-600 shrink-0 mt-1" />
                <span>{cause}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              Section 6 &amp; 7 • Medical Assessment &amp; Tests
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-navy-950">
              6. How Doctors Diagnose It
            </h2>
            <p className={`mt-2 text-slate-700 ${textScaleClass}`}>
              {readingMode === "simple"
                ? disease.diagnosis_simple
                : disease.diagnosis_detailed}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-base font-extrabold text-navy-950">
              7. Common Investigations and Tests
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {disease.common_investigations.map((inv, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="text-sm font-bold text-navy-950">{inv.test}</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {inv.purpose}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Section 8: Available Treatment Approaches + Traditional Medicine Evaluation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-medical-700">
            Section 8 • Evidence-Based Care (Educational Only — Never a Prescription)
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            8. Available Treatment Approaches
          </h2>
          <p className={`mt-3 text-slate-700 ${textScaleClass}`}>
            {readingMode === "simple"
              ? disease.treatments_simple
              : disease.treatments_detailed}
          </p>
        </div>

        {/* Explicit Separation of Traditional / Unproven Remedies */}
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Safety Notice on Unverified Traditional, Herbal, or Social Media
                Remedies
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-amber-950/90 leading-relaxed">
                {disease.traditional_remedies_safety_note}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Geographic Guidance Comparison: International Standards vs Pakistan Healthcare Context */}
      {(disease.international_guidance_note ||
        disease.pakistan_healthcare_guidance) && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-clinical-100 bg-clinical-50/60 p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              <Globe2 className="h-4 w-4" />
              <span>International Medical Guidance</span>
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {disease.international_guidance_note}
            </p>
          </div>

          <div className="rounded-2xl border border-medical-200 bg-medical-50/60 p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-medical-700">
              <BookOpen className="h-4 w-4" />
              <span>Pakistan Healthcare Guidance &amp; Care Access</span>
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {disease.pakistan_healthcare_guidance}
            </p>
          </div>
        </section>
      )}

      {/* Section 9 & Section 10: Prevention + When to Consult a Doctor */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-medical-700">
            Section 9 • Daily Protection
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            9. Prevention and Risk Reduction
          </h2>
          <ul className={`mt-4 space-y-2.5 text-slate-700 ${textScaleClass}`}>
            {disease.prevention_steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-1" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 10 • Professional Assessment
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            10. When to Consult a Doctor
          </h2>
          <ul className={`mt-4 space-y-2.5 text-slate-700 ${textScaleClass}`}>
            {disease.when_to_see_doctor.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Stethoscope className="h-4 w-4 text-clinical-600 shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Section 11: Frequently Asked Questions */}
      {disease.faqs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-clinical-700">
            <HelpCircle className="h-4 w-4" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Section 11 • Common Patient Questions &amp; Myth-Busting
            </span>
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            11. Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4">
            {disease.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-navy-950">
                  Q: {faq.question}
                </h3>
                <p className={`mt-1.5 text-slate-700 ${textScaleClass}`}>
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 12: Related Medical Conditions */}
      {relatedDiseases.length > 0 && (
        <section className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            Section 12 • Connected Health Conditions
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            12. Related Medical Conditions
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedDiseases.map((rel) => (
              <Link
                key={rel.id}
                href={`/diseases/${rel.slug}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-clinical-600 hover:bg-clinical-50/40 transition-colors"
              >
                <p className="text-sm font-extrabold text-navy-950">
                  {rel.name}
                </p>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {rel.simple_title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 13: Trusted Educational Videos */}
      {relatedVideos.length > 0 && (
        <section className="no-print space-y-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              Section 13 • Visual Learning Media
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-navy-950">
              13. Trusted Educational Videos
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedVideos.slice(0, 3).map((vid) => (
              <VideoCard key={vid.id} video={vid} />
            ))}
          </div>
        </section>
      )}

      {/* Section 14: References and Medical Sources + Feedback / Report Misinformation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              Section 14 &amp; 15 • Attribution &amp; Auditability
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-navy-950">
              14. References and Medical Sources
            </h2>
          </div>
          <Link
            href={`/report-misinformation?type=disease&slug=${encodeURIComponent(disease.slug)}&title=${encodeURIComponent(disease.name)}`}
            className="no-print inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100"
          >
            <Flag className="h-3.5 w-3.5 text-amber-700" />
            Report Concern or Outdated Guidance
          </Link>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Attribution: {disease.author_or_source_attribution} • Last Updated:{" "}
          {new Date(disease.updated_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>

        {references.length > 0 ? (
          <ul className="mt-4 space-y-2.5">
            {references.map((ref) => (
              <li
                key={ref.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase mr-2 ${
                      ref.geographic_scope === "pakistan"
                        ? "bg-medical-100 text-medical-700"
                        : "bg-clinical-100 text-clinical-700"
                    }`}
                  >
                    {ref.geographic_scope}
                  </span>
                  <strong className="text-navy-950">{ref.citation_title}</strong>
                  <span className="text-slate-500 ml-2">
                    ({ref.source_organization}
                    {ref.publication_date_label
                      ? `, ${ref.publication_date_label}`
                      : ""}
                    )
                  </span>
                </div>
                <a
                  href={ref.reference_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-clinical-700 hover:underline shrink-0"
                >
                  <span>Official Source</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-slate-600">
            Primary source organization: {disease.primary_source_organization}.
          </p>
        )}
      </section>
    </div>
  );
}
