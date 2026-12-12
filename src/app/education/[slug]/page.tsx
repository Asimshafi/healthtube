import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Flag } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ClinicalTrustMatrix } from "@/components/ClinicalTrustMatrix";
import { BookmarkEntityButton } from "@/components/BookmarkEntityButton";
import {
  getPatientArticleBySlug,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getViewerSession } from "@/lib/supabase/repository";

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleDetailPage({
  params,
}: ArticleDetailPageProps) {
  const { slug } = await params;
  const [article, session] = await Promise.all([
    getPatientArticleBySlug(slug),
    getViewerSession(),
  ]);

  if (!article) {
    notFound();
  }

  const [roles, initialBookmarked] = await Promise.all([
    getUserGovernanceRoles(session.userId),
    (async () => {
      if (!session.userId) return false;
      const supabase = await createSupabaseServerClient();
      if (!supabase) return false;
      const { data } = await supabase
        .from("ht_patient_bookmarks")
        .select("id")
        .eq("user_id", session.userId)
        .eq("entity_type", "article")
        .eq("entity_id", article.id)
        .maybeSingle();
      return Boolean(data);
    })(),
  ]);

  const paragraphs = article.content_simple_markdown
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-5 flex items-center justify-between gap-3 text-xs">
          <Link
            href="/education"
            className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-clinical-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Patient Education</span>
          </Link>

          <BookmarkEntityButton
            entityType="article"
            entityId={article.id}
            entitySlug={article.slug}
            entityTitle={article.title}
            userId={session.userId}
            initialBookmarked={initialBookmarked}
          />
        </div>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-2xs space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-medical-700">
              {article.topic_category} • {article.reading_time_minutes} min read
            </span>
            <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 leading-tight">
              {article.title}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              {article.summary_simple}
            </p>
          </div>

          <ClinicalTrustMatrix
            editorialStatus={article.editorial_status}
            isSourceVerified={article.is_source_verified}
            isClinicallyReviewed={article.is_clinically_reviewed}
            isEvidenceSupported={article.is_evidence_supported}
            isOfficialInstitutionalGuidance={
              article.is_official_institutional_guidance
            }
            evidenceClassification={article.evidence_classification}
            lastReviewDate={article.last_medical_review_at}
          />

          <div className="space-y-4 text-base text-slate-800 leading-relaxed pt-2">
            {paragraphs.map((block, idx) => {
              if (block.startsWith("### ")) {
                return (
                  <h2
                    key={idx}
                    className="text-xl font-extrabold text-navy-950 pt-3"
                  >
                    {block.replace("### ", "")}
                  </h2>
                );
              }
              return (
                <div key={idx} className="whitespace-pre-line">
                  {block.replace(/\*\*(.*?)\*\*/g, "$1")}
                </div>
              );
            })}
          </div>

          {article.key_safety_points.length > 0 && (
            <div className="rounded-2xl border border-medical-200 bg-medical-50/70 p-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-medical-800">
                Key Patient Safety Takeaways
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-navy-950">
                {article.key_safety_points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-1" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {article.content_detailed_markdown && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <h3 className="font-extrabold text-navy-950 mb-1.5">
                Clinical &amp; Public Health Rationale (Detailed Medical Note)
              </h3>
              <p>{article.content_detailed_markdown}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              Attribution: {article.author_attribution} • Primary Source:{" "}
              {article.primary_source_organization}
            </span>
            <Link
              href={`/report-misinformation?type=article&slug=${encodeURIComponent(article.slug)}&title=${encodeURIComponent(article.title)}`}
              className="inline-flex items-center gap-1 font-bold text-amber-800 hover:underline"
            >
              <Flag className="h-3.5 w-3.5" />
              Report Concern
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
