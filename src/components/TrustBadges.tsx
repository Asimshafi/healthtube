import {
  BadgeCheck,
  ClipboardCheck,
  Clock,
  FileWarning,
  Info,
  ShieldQuestion,
} from "lucide-react";
import type {
  CredentialVerificationStatus,
  EditorialReviewStatus,
} from "@/types/health";

interface TrustBadgesProps {
  credentialStatus: CredentialVerificationStatus;
  editorialStatus: EditorialReviewStatus;
  isDemoData?: boolean;
  compact?: boolean;
}

export function TrustBadges({
  credentialStatus,
  editorialStatus,
  isDemoData = false,
  compact = false,
}: TrustBadgesProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* 1. Creator Professional Credentials Verification Badge */}
      {credentialStatus === "verified" ? (
        <span
          title="Creator professional or institutional identity has been verified by HealthTube administrators."
          className="inline-flex items-center gap-1 rounded-full bg-medical-50 px-2.5 py-0.5 text-[11px] font-semibold text-medical-700 border border-medical-100"
        >
          <BadgeCheck className="h-3 w-3 text-medical-600 shrink-0" />
          {compact ? "Credentials Verified" : "Creator Credentials: Verified"}
        </span>
      ) : (
        <span
          title="Creator credentials have not been independently verified by HealthTube."
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200"
        >
          <ShieldQuestion className="h-3 w-3 text-slate-500 shrink-0" />
          {compact ? "Credentials Unverified" : "Creator Credentials: Unverified"}
        </span>
      )}

      {/* 2. Distinct Editorial Medical Review Status Badge */}
      {editorialStatus === "editorially_reviewed" ? (
        <span
          title="Editorial scope and source attribution checked by HealthTube curation editors (distinct from creator credential verification)."
          className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800 border border-sky-200"
        >
          <ClipboardCheck className="h-3 w-3 text-sky-700 shrink-0" />
          {compact ? "Editorially Reviewed" : "Editorial Review: Completed"}
        </span>
      ) : editorialStatus === "pending_review" ? (
        <span
          title="Queued for editorial scope and source review."
          className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 border border-amber-200"
        >
          <Clock className="h-3 w-3 text-amber-600 shrink-0" />
          {compact ? "Review Pending" : "Editorial Review: Pending"}
        </span>
      ) : (
        <span
          title="Demonstration educational listing — not clinically or editorially endorsed."
          className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200"
        >
          <FileWarning className="h-3 w-3 text-slate-400 shrink-0" />
          {compact ? "Not Clinically Reviewed" : "Editorial Review: Not Reviewed"}
        </span>
      )}

      {/* 3. Explicit Demonstration Data Transparency Label */}
      {isDemoData && (
        <span
          title="Sample curated educational entry for demonstration purposes. No medical endorsement is claimed."
          className="inline-flex items-center gap-1 rounded-full bg-amber-50/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 border border-amber-200/80"
        >
          <Info className="h-2.5 w-2.5 shrink-0" />
          Demo Sample
        </span>
      )}
    </div>
  );
}
