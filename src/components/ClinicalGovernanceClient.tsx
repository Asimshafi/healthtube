"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  AlertOctagon,
  Building2,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  History,
  Loader2,
  PlaySquare,
  Stethoscope,
} from "lucide-react";
import type {
  AuditLogItem,
  ClinicalEditorialStatus,
  GovernanceRole,
  MisinformationReportItem,
  StructuredDisease,
  TrustedMedicalSource,
} from "@/types/clinical";
import type { HealthCategory, HealthVideo } from "@/types/health";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminStudioClient } from "./AdminStudioClient";

interface ClinicalGovernanceClientProps {
  userId: string;
  roles: GovernanceRole[];
  diseases: StructuredDisease[];
  sources: TrustedMedicalSource[];
  reports: MisinformationReportItem[];
  auditLogs: AuditLogItem[];
  videoCategories: HealthCategory[];
  videos: HealthVideo[];
}

const EDITORIAL_STATUSES: ClinicalEditorialStatus[] = [
  "draft",
  "awaiting_clinical_review",
  "under_review",
  "approved",
  "published",
  "flagged",
  "rejected",
  "expired",
];

export function ClinicalGovernanceClient({
  userId,
  roles,
  diseases,
  sources,
  reports,
  auditLogs,
  videoCategories,
  videos,
}: ClinicalGovernanceClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "diseases" | "reports" | "sources" | "videos" | "audit"
  >("diseases");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasonNotes, setReasonNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);

  // New Trusted Source Registration State
  const [orgName, setOrgName] = useState("");
  const [orgUrl, setOrgUrl] = useState("");
  const [orgGeo, setOrgGeo] = useState<"international" | "pakistan">(
    "international"
  );
  const [orgAssessment, setOrgAssessment] = useState("");

  const canPublishOrApprove =
    roles.includes("super_admin") ||
    roles.includes("medical_editor") ||
    roles.includes("clinical_reviewer");

  async function handleDiseaseStatusTransition(
    disease: StructuredDisease,
    nextStatus: ClinicalEditorialStatus
  ) {
    setFeedback(null);
    const reason = (reasonNotes[disease.id] ?? "").trim();
    if (!reason) {
      setFeedback({
        type: "err",
        msg: `Please enter an editorial reason before changing "${disease.name}" status (mandatory audit trail rule).`,
      });
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setBusyId(disease.id);
    try {
      const { error: updErr } = await supabase
        .from("ht_diseases")
        .update({ editorial_status: nextStatus })
        .eq("id", disease.id);
      if (updErr) throw updErr;

      await supabase.from("ht_editorial_audit_logs").insert({
        actor_user_id: userId,
        entity_type: "ht_diseases",
        entity_id: disease.id,
        action: "EDITORIAL_STATUS_DECISION",
        editorial_reason: reason,
        previous_status: disease.editorial_status,
        new_status: nextStatus,
        metadata: { slug: disease.slug, roles },
      });

      setFeedback({
        type: "ok",
        msg: `Updated "${disease.name}" to "${nextStatus}" and recorded decision in immutable audit log.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        msg:
          err instanceof Error
            ? err.message
            : "Role authorization rejected transition.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleResolveMisinfoReport(
    reportId: string,
    nextStatus: string,
    decisionNote: string
  ) {
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setBusyId(reportId);
    try {
      const { error } = await supabase
        .from("ht_misinformation_reports")
        .update({
          review_status: nextStatus,
          assigned_reviewer_id: userId,
          final_decision: decisionNote,
          action_taken: decisionNote,
        })
        .eq("id", reportId);
      if (error) throw error;

      await supabase.from("ht_editorial_audit_logs").insert({
        actor_user_id: userId,
        entity_type: "ht_misinformation_reports",
        entity_id: reportId,
        action: "MISINFORMATION_TRIAGE_DECISION",
        editorial_reason: decisionNote,
        new_status: nextStatus,
      });

      setFeedback({
        type: "ok",
        msg: `Misinformation report updated to "${nextStatus}".`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        msg: err instanceof Error ? err.message : "Failed to update report.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRegisterSource(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const slug = orgName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);

    setBusyId("new-source");
    try {
      const { error } = await supabase.from("ht_trusted_sources").insert({
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        organization_name: orgName.trim(),
        official_website: orgUrl.trim(),
        source_type:
          orgGeo === "pakistan"
            ? "national_health_authority"
            : "global_health_authority",
        geographic_relevance: orgGeo,
        country_or_region:
          orgGeo === "pakistan" ? "Pakistan" : "International",
        license_status:
          "Original HealthTube educational summaries with direct source attribution link.",
        reliability_tier: "tier_2_academic_clinical",
        reliability_assessment: orgAssessment.trim(),
      });
      if (error) throw error;

      setOrgName("");
      setOrgUrl("");
      setOrgAssessment("");
      setFeedback({
        type: "ok",
        msg: "Trusted medical source added to registry.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        msg: err instanceof Error ? err.message : "Unable to register source.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Active Governance Roles Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-extrabold text-navy-950">
            Active Clinical Governance Roles:
          </span>
          {roles.map((r) => (
            <span
              key={r}
              className="rounded-full bg-clinical-50 border border-clinical-100 px-3 py-0.5 font-bold uppercase text-clinical-700"
            >
              {r.replace(/_/g, " ")}
            </span>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Rule Enforced: MBBS students &amp; unverified accounts cannot approve
          clinical reviews
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: "diseases" as const,
            label: `Disease Reviews (${diseases.length})`,
            icon: Stethoscope,
          },
          {
            id: "reports" as const,
            label: `Misinformation Queue (${reports.length})`,
            icon: AlertOctagon,
          },
          {
            id: "sources" as const,
            label: `Trusted Sources (${sources.length})`,
            icon: Building2,
          },
          {
            id: "videos" as const,
            label: `Video Curation (${videos.length})`,
            icon: PlaySquare,
          },
          {
            id: "audit" as const,
            label: `Audit Logs (${auditLogs.length})`,
            icon: History,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-clinical-700 text-white shadow-2xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-medical-200 bg-medical-50 text-medical-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* TAB 1: DISEASE EDITORIAL WORKFLOW */}
      {activeTab === "diseases" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy-950">
              Disease Content Review &amp; 8-State Lifecycle Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every status transition requires a written editorial reason and is
              permanently recorded in <code>ht_editorial_audit_logs</code>.
              Marking <code>is_clinically_reviewed = true</code> is blocked by
              PostgreSQL trigger unless a verified specialist matching{" "}
              <code>primary_specialty</code> signs off.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {diseases.map((d) => (
              <div key={d.id} className="py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-clinical-50 border border-clinical-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-clinical-700">
                        {d.editorial_status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Required Specialty: {d.primary_specialty}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-extrabold text-navy-950">
                      {d.name}
                    </h3>
                  </div>

                  <Link
                    href={`/diseases/${d.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-clinical-700 hover:bg-slate-50"
                  >
                    <span>Open Guide</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                {canPublishOrApprove && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={reasonNotes[d.id] ?? ""}
                      onChange={(e) =>
                        setReasonNotes((prev) => ({
                          ...prev,
                          [d.id]: e.target.value,
                        }))
                      }
                      placeholder="Mandatory reason for editorial decision (logged to audit trail)..."
                      className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-navy-950 focus:border-clinical-600 focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {EDITORIAL_STATUSES.filter(
                        (st) => st !== d.editorial_status
                      )
                        .slice(0, 4)
                        .map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busyId === d.id}
                            onClick={() => handleDiseaseStatusTransition(d, st)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-navy-900 hover:border-clinical-600 hover:text-clinical-700 cursor-pointer disabled:opacity-50"
                          >
                            {busyId === d.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              `Set ${st.replace(/_/g, " ")}`
                            )}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: MEDICAL MISINFORMATION REPORTING TRIAGE */}
      {activeTab === "reports" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy-950">
              Medical Misinformation &amp; Clinical Safety Escalation Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Reports trigger human clinical review—they never automatically
              censor content without verification. Dangerous treatment claims
              auto-escalate to <code>critical_urgent</code>.
            </p>
          </div>

          {reports.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No medical misinformation reports currently open.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div key={rep.id} className="py-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          rep.severity === "critical_urgent" ||
                          rep.severity === "high"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        Severity: {rep.severity}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        Status: {rep.review_status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Category: {rep.reason_category.replace(/_/g, " ")}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(rep.created_at).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-sm font-extrabold text-navy-950">
                    Reported Item: {rep.target_title} ({rep.target_slug_or_url})
                  </p>
                  <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-200">
                    {rep.details}
                  </p>

                  {rep.final_decision && (
                    <p className="text-xs font-semibold text-medical-700">
                      Resolution recorded: {rep.final_decision}
                    </p>
                  )}

                  {canPublishOrApprove && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() =>
                          handleResolveMisinfoReport(
                            rep.id,
                            "under_investigation",
                            "Assigned for clinical verification against WHO/NHS guidelines."
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900 hover:bg-slate-50 cursor-pointer"
                      >
                        Mark Under Investigation
                      </button>
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() =>
                          handleResolveMisinfoReport(
                            rep.id,
                            "resolved_content_suspended",
                            "Content flagged/suspended after clinical safety review confirmed misleading claim."
                          )
                        }
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                      >
                        Confirm Harm &amp; Suspend
                      </button>
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() =>
                          handleResolveMisinfoReport(
                            rep.id,
                            "dismissed_after_review",
                            "Reviewed against authoritative clinical references; existing educational statement is accurate."
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        Dismiss With Reason
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: TRUSTED SOURCE REGISTRY MANAGER */}
      {activeTab === "sources" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-navy-950">
              Register Authoritative Medical Source
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add recognized public health authorities, peer-reviewed journals,
              or hospital patient-education repositories.
            </p>
          </div>

          <form
            onSubmit={handleRegisterSource}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization Name (e.g. UNICEF Pakistan)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
            />
            <input
              type="url"
              required
              value={orgUrl}
              onChange={(e) => setOrgUrl(e.target.value)}
              placeholder="Official URL (https://...)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
            />
            <select
              value={orgGeo}
              onChange={(e) =>
                setOrgGeo(e.target.value as "international" | "pakistan")
              }
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
            >
              <option value="international">
                International Authority / Guideline
              </option>
              <option value="pakistan">
                Pakistan National Health Authority
              </option>
            </select>
            <input
              type="text"
              required
              value={orgAssessment}
              onChange={(e) => setOrgAssessment(e.target.value)}
              placeholder="Reliability assessment & scope note..."
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
            />
            <button
              type="submit"
              disabled={busyId === "new-source"}
              className="rounded-xl bg-clinical-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-clinical-600 cursor-pointer"
            >
              Add to Source Registry
            </button>
          </form>

          <div className="divide-y divide-slate-100 pt-2">
            {sources.map((s) => (
              <div
                key={s.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-navy-950">
                    {s.organization_name}
                  </span>
                  <span className="ml-2 text-slate-500">
                    ({s.country_or_region})
                  </span>
                </div>
                <a
                  href={s.official_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-clinical-700 hover:underline"
                >
                  {s.official_website}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: PRESERVED VIDEO CURATION STUDIO */}
      {activeTab === "videos" && (
        <AdminStudioClient
          categories={videoCategories}
          initialVideos={videos}
          adminUserId={userId}
        />
      )}

      {/* TAB 5: IMMUTABLE EDITORIAL AUDIT LOGS */}
      {activeTab === "audit" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-clinical-700" />
            <div>
              <h2 className="text-lg font-extrabold text-navy-950">
                Immutable Editorial &amp; Clinical Audit Trail
              </h2>
              <p className="text-xs text-slate-500">
                Protected by database trigger{" "}
                <code>trg_ht_immutable_audit</code> — rows cannot be altered or
                deleted.
              </p>
            </div>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Audit trail ready. Editorial transitions will appear here
              chronologically.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-navy-950">
                      [{log.entity_type}] {log.action}
                    </span>
                    {(log.previous_status || log.new_status) && (
                      <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {log.previous_status ?? "none"} &rarr;{" "}
                        {log.new_status ?? "updated"}
                      </span>
                    )}
                    {log.editorial_reason && (
                      <p className="mt-1 text-slate-600">
                        Reason: {log.editorial_reason}
                      </p>
                    )}
                  </div>
                  <span className="text-slate-400 shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
