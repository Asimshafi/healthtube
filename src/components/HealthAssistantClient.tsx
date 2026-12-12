"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Loader2,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { StructuredAssistantResponse } from "@/lib/safety/medical-assistant-engine";
import { EmergencyAlertCard } from "./EmergencyAlertCard";

interface HealthAssistantClientProps {
  initialQuery?: string;
}

const SAMPLE_PATIENT_PROMPTS = [
  "Explain high blood pressure in simple words and why I should not stop my daily tablet when my BP looks normal.",
  "What does an HbA1c blood test measure and do I need to fast before it?",
  "Someone in my family has had a cough for 3 weeks with evening fever—how do doctors test for TB in Pakistan?",
  "Can bitter herbs or Hakeem capsules replace insulin in diabetes?",
  "Help me prepare questions for my doctor about Hepatitis B (HBsAg positive).",
];

export function HealthAssistantClient({
  initialQuery = "",
}: HealthAssistantClientProps) {
  const [question, setQuestion] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [response, setResponse] = useState<StructuredAssistantResponse | null>(
    null
  );

  async function askQuestion(qToSend: string) {
    const trimmed = qToSend.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Assistant request failed.");
      }
      setResponse(data as StructuredAssistantResponse);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not process question."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery.trim()) {
      askQuestion(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      {/* Safety Scope Card */}
      <div className="rounded-2xl border border-clinical-100 bg-clinical-50/70 p-4 sm:p-5 text-xs sm:text-sm text-navy-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-clinical-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-extrabold">
              How HealthTube AI Protects Patient Safety
            </p>
            <p className="mt-1 text-slate-700 leading-relaxed">
              This assistant retrieves information <strong>only</strong> from
              HealthTube&apos;s approved, source-referenced medical library. It
              will <strong>never</strong> claim to diagnose you, prescribe
              medication dosages, advise stopping prescribed treatment, or
              invent references. Your questions are never sold or publicly
              stored.
            </p>
          </div>
        </div>
      </div>

      {/* Question Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(question);
        }}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4"
      >
        <label
          htmlFor="healthAiInput"
          className="block text-sm font-extrabold text-navy-950"
        >
          Ask a Health Education Question or Prepare for a Doctor Visit
        </label>
        <textarea
          id="healthAiInput"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g., What is diabetes in simple words? What does a serum creatinine test check? What questions should I ask my doctor?"
          className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 p-3.5 text-sm sm:text-base text-navy-950 placeholder:text-slate-400 focus:border-clinical-600 focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Emergency symptoms? Call <strong>Rescue 1122 / 115</strong>{" "}
            immediately instead of typing online.
          </span>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-clinical-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-clinical-600 transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Get Evidence-Based Explanation</span>
          </button>
        </div>

        {/* Sample Prompts */}
        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-500 mb-2">
            Try an example patient question:
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PATIENT_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuestion(sample);
                  askQuestion(sample);
                }}
                className="text-left rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-900 hover:border-clinical-600 hover:bg-clinical-50 transition-colors cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </form>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      {/* Structured 6-Part Clinical Safety Answer */}
      {response && (
        <div className="space-y-5">
          {/* Emergency Banner if triggered */}
          <EmergencyAlertCard assessment={response.emergency} />

          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="inline-flex items-center gap-2">
                <Bot className="h-5 w-5 text-medical-600" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-medical-700">
                  {response.mode === "emergency_escalation"
                    ? "Urgent Emergency Escalation"
                    : response.mode === "safety_guardrail_education"
                      ? "Clinical Safety Guardrail Notice"
                      : response.mode === "insufficient_evidence"
                        ? "Transparent Evidence Boundary"
                        : "Approved-Source Educational Explanation"}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {response.promptVersion}
              </span>
            </div>

            {/* 1. Clear Answer */}
            <div>
              <h2 className="text-base font-extrabold text-navy-950">
                1. Plain-Language Explanation
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-800 leading-relaxed">
                {response.clearAnswer}
              </p>
            </div>

            {/* 2. Important Limitations */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>2. Important Medical Limitations</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-amber-950">
                {response.importantLimitations.map((lim, i) => (
                  <li key={i}>• {lim}</li>
                ))}
              </ul>
              {response.sourceConflictOrUncertaintyNote && (
                <p className="mt-2 text-xs font-semibold text-amber-900">
                  {response.sourceConflictOrUncertaintyNote}
                </p>
              )}
            </div>

            {/* 3. Relevant Warning Signs & 4. Appropriate Next Steps */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-900">
                  <AlertOctagon className="h-4 w-4 text-red-600" />
                  <span>3. Warning Signs to Watch For</span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-red-950">
                  {response.warningSigns.map((ws, i) => (
                    <li key={i}>• {ws}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                  <CheckCircle2 className="h-4 w-4 text-medical-600" />
                  <span>4. Recommended Safe Next Steps</span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                  {response.nextSteps.map((ns, i) => (
                    <li key={i}>• {ns}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 5. Questions to Prepare for Your Doctor */}
            <div className="rounded-2xl border border-clinical-100 bg-clinical-50/50 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                <ClipboardList className="h-4 w-4" />
                <span>5. Questions You Can Ask Your Doctor at Clinic</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-navy-950 font-medium">
                {response.doctorQuestions.map((dq, i) => (
                  <li key={i}>
                    {i + 1}. &ldquo;{dq}&rdquo;
                  </li>
                ))}
              </ul>
            </div>

            {/* 6. Source References */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-950 mb-3">
                <BookOpenCheck className="h-4 w-4 text-medical-600" />
                <span>6. Verified Medical References Used</span>
              </div>
              <div className="space-y-2">
                {response.citations.map((cit, i) => {
                  const isInternal = cit.url.startsWith("/");
                  return (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-navy-950">
                          {cit.title}
                        </span>
                        <span className="text-slate-500 ml-2">
                          ({cit.organization})
                        </span>
                      </div>
                      {isInternal ? (
                        <Link
                          href={cit.url}
                          className="font-bold text-clinical-700 hover:underline"
                        >
                          Open HealthTube Guide &rarr;
                        </Link>
                      ) : (
                        <a
                          href={cit.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-clinical-700 hover:underline"
                        >
                          <span>Official Reference</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
