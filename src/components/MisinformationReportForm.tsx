"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Flag,
  Loader2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface MisinformationReportFormProps {
  userId: string | null;
  defaultTargetType?: string;
  defaultTargetSlug?: string;
  defaultTargetTitle?: string;
}

const REPORT_REASONS = [
  {
    value: "dangerous_treatment_recommendation",
    label: "Dangerous treatment recommendation (Urgent Escalation)",
  },
  {
    value: "false_medical_claim",
    label: "False or unproven 'guaranteed cure' medical claim",
  },
  {
    value: "fake_credentials",
    label: "Fake, exaggerated, or unverified medical credentials",
  },
  {
    value: "misleading_medicine_advertisement",
    label: "Misleading medicine, herbal powder, or product advertisement",
  },
  {
    value: "incorrect_disease_information",
    label: "Incorrect disease, symptom, or test information",
  },
  {
    value: "potentially_harmful_video",
    label: "Potentially harmful or sensationalized health video",
  },
  {
    value: "outdated_clinical_recommendation",
    label: "Outdated clinical guideline or recommendation",
  },
];

export function MisinformationReportForm({
  userId,
  defaultTargetType = "external_health_claim",
  defaultTargetSlug = "",
  defaultTargetTitle = "",
}: MisinformationReportFormProps) {
  const [reporterRole, setReporterRole] = useState("patient_or_public");
  const [targetType, setTargetType] = useState(
    ["disease", "video", "article", "external_health_claim"].includes(
      defaultTargetType
    )
      ? defaultTargetType
      : "external_health_claim"
  );
  const [targetSlugOrUrl, setTargetSlugOrUrl] = useState(defaultTargetSlug);
  const [targetTitle, setTargetTitle] = useState(defaultTargetTitle);
  const [reasonCategory, setReasonCategory] = useState(
    "dangerous_treatment_recommendation"
  );
  const [severity, setSeverity] = useState("medium");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEscalated, setSubmittedEscalated] = useState<boolean | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (details.trim().length < 15) {
      setErrorMsg(
        "Please describe the specific claim or safety concern (at least 15 characters) so clinical reviewers can evaluate it accurately."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase client is not configured.");
      return;
    }

    setSubmitting(true);
    try {
      const isAutoEscalated =
        reasonCategory === "dangerous_treatment_recommendation" ||
        severity === "critical_urgent";

      const { error } = await supabase.from("ht_misinformation_reports").insert({
        reporter_user_id: userId,
        reporter_role_context: reporterRole,
        target_type: targetType,
        target_slug_or_url: targetSlugOrUrl.trim() || "unspecified-reference",
        target_title: targetTitle.trim() || "Reported Health Claim",
        reason_category: reasonCategory,
        details: details.trim(),
        severity: isAutoEscalated ? "critical_urgent" : severity,
      });

      if (error) throw error;
      setSubmittedEscalated(isAutoEscalated);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to submit report right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedEscalated !== null) {
    return (
      <div className="rounded-3xl border border-medical-200 bg-white p-8 text-center shadow-2xs space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-medical-50 text-medical-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-extrabold text-navy-950">
          Report Received for Human Clinical Review
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          Thank you for helping protect patients.{" "}
          {submittedEscalated
            ? "Because this report involves a potentially dangerous treatment recommendation, it has been automatically escalated to Critical Priority in our Clinical Safety Triage Queue."
            : "Your report has been queued for our Medical Editors and specialty Clinical Reviewers."}
        </p>
        <p className="text-xs text-slate-500">
          Note: A report triggers structured human verification against
          authoritative references and does not automatically alter published
          records before review.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5"
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Human Review &amp; Due Process:</strong> Every report is
          evaluated by authorized HealthTube editors and specialty reviewers
          against WHO, NHS, NIH, and national clinical guidelines. Dangerous
          treatment claims are automatically escalated for urgent safety
          triage.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            I am reporting as a:
          </label>
          <select
            value={reporterRole}
            onChange={(e) => setReporterRole(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          >
            <option value="patient_or_public">Patient / General Public</option>
            <option value="caregiver">Family Member / Caregiver</option>
            <option value="healthcare_professional">
              Healthcare Professional / Clinician
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            What type of content are you reporting?
          </label>
          <select
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          >
            <option value="disease">HealthTube Disease Guide</option>
            <option value="video">HealthTube Video Embed</option>
            <option value="article">HealthTube Patient Article</option>
            <option value="external_health_claim">
              Widespread Online / Social Media Health Myth
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            Page Title or Claim Summary *
          </label>
          <input
            type="text"
            required
            value={targetTitle}
            onChange={(e) => setTargetTitle(e.target.value)}
            placeholder="e.g., Video claiming herbal powder replaces insulin"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            Page Slug or Reference URL
          </label>
          <input
            type="text"
            value={targetSlugOrUrl}
            onChange={(e) => setTargetSlugOrUrl(e.target.value)}
            placeholder="e.g., diabetes-mellitus or URL"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            Primary Reason for Reporting *
          </label>
          <select
            value={reasonCategory}
            onChange={(e) => setReasonCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-navy-950 mb-1">
            Estimated Patient Risk Severity
          </label>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-950"
          >
            <option value="low">Low — Minor clarity or wording issue</option>
            <option value="medium">
              Medium — Confusing or incomplete guidance
            </option>
            <option value="high">
              High — Misleading medical claim or outdated guideline
            </option>
            <option value="critical_urgent">
              Critical — Could cause immediate patient harm or delayed care
            </option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-extrabold text-navy-950 mb-1">
          Specific Details &amp; Evidence (if available) *
        </label>
        <textarea
          rows={4}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Describe what statement is inaccurate, misleading, or unsafe, and cite an official guideline (e.g., WHO / NHS / NIH) if you are a clinician..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-navy-950 focus:border-clinical-600 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-clinical-700 transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Flag className="h-4 w-4 text-amber-400" />
          )}
          <span>Submit for Clinical Safety Review</span>
        </button>
      </div>
    </form>
  );
}
