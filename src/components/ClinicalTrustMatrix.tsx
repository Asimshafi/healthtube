import {
  Award,
  BadgeCheck,
  BookOpenCheck,
  Building2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
} from "lucide-react";
import type { ClinicalEditorialStatus } from "@/types/clinical";

interface ClinicalTrustMatrixProps {
  editorialStatus: ClinicalEditorialStatus;
  isSourceVerified: boolean;
  isAuthorCredentialsVerified?: boolean;
  isClinicallyReviewed: boolean;
  isEvidenceSupported: boolean;
  isOfficialInstitutionalGuidance: boolean;
  evidenceClassification?: string;
  reviewerLabel?: string | null;
  reviewerCredentials?: string | null;
  lastReviewDate?: string | null;
  compact?: boolean;
}

const STATUS_LABELS: Record<
  ClinicalEditorialStatus,
  { label: string; style: string }
> = {
  draft: { label: "Draft", style: "bg-slate-100 text-slate-700 border-slate-200" },
  awaiting_clinical_review: {
    label: "Awaiting Clinical Review",
    style: "bg-amber-50 text-amber-800 border-amber-200",
  },
  under_review: {
    label: "Under Clinical Review",
    style: "bg-sky-50 text-clinical-700 border-clinical-100",
  },
  approved: {
    label: "Clinically Approved",
    style: "bg-medical-50 text-medical-700 border-medical-100",
  },
  published: {
    label: "Published Educational Guide",
    style: "bg-clinical-50 text-clinical-700 border-clinical-100",
  },
  flagged: {
    label: "Flagged for Safety Review",
    style: "bg-red-50 text-red-800 border-red-200",
  },
  rejected: {
    label: "Rejected",
    style: "bg-red-100 text-red-900 border-red-300",
  },
  expired: {
    label: "Expired • Re-Review Needed",
    style: "bg-amber-100 text-amber-900 border-amber-300",
  },
};

export function ClinicalTrustMatrix({
  editorialStatus,
  isSourceVerified,
  isAuthorCredentialsVerified = false,
  isClinicallyReviewed,
  isEvidenceSupported,
  isOfficialInstitutionalGuidance,
  evidenceClassification,
  reviewerLabel,
  reviewerCredentials,
  lastReviewDate,
  compact = false,
}: ClinicalTrustMatrixProps) {
  const statusInfo = STATUS_LABELS[editorialStatus] ?? STATUS_LABELS.draft;
  const approvedAndReviewed =
    isClinicallyReviewed &&
    (editorialStatus === "approved" || editorialStatus === "published");

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {isSourceVerified && (
          <span
            title="Attributed to verified authoritative medical institutions (e.g. WHO, NHS, NIH, CDC)."
            className="inline-flex items-center gap-1 rounded-full bg-clinical-50 border border-clinical-100 px-2.5 py-0.5 text-[11px] font-semibold text-clinical-700"
          >
            <Building2 className="h-3 w-3 shrink-0" />
            Source Verified
          </span>
        )}

        {approvedAndReviewed ? (
          <span
            title="Independently reviewed by a verified specialist clinician."
            className="inline-flex items-center gap-1 rounded-full bg-medical-50 border border-medical-100 px-2.5 py-0.5 text-[11px] font-semibold text-medical-700"
          >
            <ClipboardCheck className="h-3 w-3 shrink-0" />
            Clinically Reviewed
          </span>
        ) : (
          <span
            title="Synthesized from official institutional sources; awaiting independent specialty physician sign-off on HealthTube."
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
          >
            <Clock className="h-3 w-3 text-slate-500 shrink-0" />
            Specialist Sign-Off Pending
          </span>
        )}

        {isOfficialInstitutionalGuidance && (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-semibold text-medical-700">
            <BookOpenCheck className="h-3 w-3 shrink-0" />
            Institutional Guidance
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
            Medical Content Trust &amp; Verification Record
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.style}`}
          >
            {statusInfo.label}
          </span>
        </div>
        {lastReviewDate ? (
          <span className="text-xs text-slate-600 font-medium">
            Last Medical Review:{" "}
            {new Date(lastReviewDate).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        ) : (
          <span className="text-xs text-slate-500">
            Independent Clinical Review Date: Not yet clinically signed off
          </span>
        )}
      </div>

      {/* 5 Distinct Verification Dimensions */}
      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5 text-xs">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            <Building2
              className={`h-4 w-4 shrink-0 ${
                isSourceVerified ? "text-clinical-600" : "text-slate-400"
              }`}
            />
            <span>1. Source Verified</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {isSourceVerified
              ? "Referenced to recognized health authorities."
              : "Source verification pending."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            <BadgeCheck
              className={`h-4 w-4 shrink-0 ${
                isAuthorCredentialsVerified
                  ? "text-medical-600"
                  : "text-slate-400"
              }`}
            />
            <span>2. Author Credentials</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {isAuthorCredentialsVerified
              ? "Individual author licensure verified."
              : "Editorial synthesis (no individual doctor claimed)."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            <ClipboardCheck
              className={`h-4 w-4 shrink-0 ${
                approvedAndReviewed ? "text-medical-600" : "text-amber-600"
              }`}
            />
            <span>3. Clinically Reviewed</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {approvedAndReviewed && reviewerLabel
              ? `Approved by ${reviewerLabel} (${reviewerCredentials ?? "Verified Specialist"})`
              : "Awaiting specialty-matched physician review."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            <Award
              className={`h-4 w-4 shrink-0 ${
                isEvidenceSupported ? "text-clinical-600" : "text-slate-400"
              }`}
            />
            <span>4. Evidence Basis</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {evidenceClassification
              ? evidenceClassification.replace(/_/g, " ")
              : isEvidenceSupported
                ? "Evidence-supported guidance"
                : "Unclassified"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            {isOfficialInstitutionalGuidance ? (
              <BookOpenCheck className="h-4 w-4 shrink-0 text-medical-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0 text-slate-400" />
            )}
            <span>5. Institutional Basis</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-600">
            {isOfficialInstitutionalGuidance
              ? "Aligned with WHO / NHS / NIH / national public guidance."
              : "General educational commentary."}
          </p>
        </div>
      </div>
    </div>
  );
}
