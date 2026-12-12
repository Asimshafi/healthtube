import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  BookOpen,
  Bot,
  FlaskConical,
  Pill,
  PlaySquare,
  Stethoscope,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatientSearchBox } from "@/components/PatientSearchBox";
import { EmergencyAlertCard } from "@/components/EmergencyAlertCard";
import { ClinicalTrustMatrix } from "@/components/ClinicalTrustMatrix";
import { VideoCard } from "@/components/VideoCard";
import { evaluateEmergencyRedFlags } from "@/lib/safety/emergency-red-flags";
import {
  getUserGovernanceRoles,
  searchHealthKnowledge,
} from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

interface HealthSearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function HealthSearchPage({
  searchParams,
}: HealthSearchPageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();

  const [results, session] = await Promise.all([
    searchHealthKnowledge(query),
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);
  const emergencyCheck = evaluateEmergencyRedFlags(query);

  const primary = results.exactOrPrimaryDisease;
  const totalMatches =
    results.diseases.length +
    results.investigations.length +
    results.treatments.length +
    results.articles.length +
    results.videos.length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1">
        {/* Search Header */}
        <section className="border-b border-slate-200 bg-white py-8">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              Module 1 • Patient-Friendly Health Search Engine
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy-950">
              {query
                ? `Health Information Results for "${query}"`
                : "Search Diseases, Symptoms, Tests, Medicines & Guidance"}
            </h1>
            <div className="mt-4">
              <PatientSearchBox
                defaultQuery={query}
                large
                actionPath="/search"
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              Supports English, lay terms (e.g., <em>Sugar</em>, <em>High BP</em>
              , <em>Falij</em>, <em>TB</em>, <em>Kala Yarkan</em>), Urdu,
              Pashto, Arabic, and voice search. Private searches are never sold
              or publicly logged.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* 1. Urgent Emergency Red-Flag Interceptor */}
          <EmergencyAlertCard assessment={emergencyCheck} />

          {/* 2. Primary Structured Condition Summary Card (Instead of Just a Video Grid!) */}
          {query && primary && (
            <section className="rounded-3xl border-2 border-clinical-600/30 bg-white p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-clinical-700 px-3.5 py-1 text-xs font-bold text-white">
                  Structured Medical Condition Overview
                </span>
                <ClinicalTrustMatrix
                  editorialStatus={primary.editorial_status}
                  isSourceVerified={primary.is_source_verified}
                  isClinicallyReviewed={primary.is_clinically_reviewed}
                  isEvidenceSupported={primary.is_evidence_supported}
                  isOfficialInstitutionalGuidance={
                    primary.is_official_institutional_guidance
                  }
                  compact
                />
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
                  {primary.name}
                </h2>
                <p className="mt-1 text-sm font-bold text-medical-700">
                  Simple Explanation: {primary.simple_title}
                </p>
                <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {primary.what_is_simple}
                </p>
              </div>

              {/* Quick Structured Snapshot: Symptoms, Warning Signs & Tests */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-950">
                    Common Symptoms
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {primary.common_symptoms.slice(0, 3).map((s, i) => (
                      <li key={i}>• {s.symptom}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-red-900">
                    <AlertOctagon className="h-3.5 w-3.5 text-red-600" />
                    Urgent Warning Signs
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-red-950 font-medium">
                    {primary.warning_signs.slice(0, 2).map((w, i) => (
                      <li key={i}>• {w.sign}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-950">
                    Common Medical Tests
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {primary.common_investigations.slice(0, 3).map((inv, i) => (
                      <li key={i}>• {inv.test}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Source: {primary.primary_source_organization}
                </span>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href={`/assistant?q=${encodeURIComponent(`Explain ${primary.name} simply and help me prepare questions for my doctor`)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-medical-200 bg-medical-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-medical-700 hover:bg-medical-100"
                  >
                    <Bot className="h-4 w-4" />
                    Ask Health AI
                  </Link>
                  <Link
                    href={`/diseases/${primary.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-clinical-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-clinical-600"
                  >
                    <span>Open Full 15-Section Disease Guide</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* No matches fallback */}
          {query && totalMatches === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <h2 className="text-lg font-extrabold text-navy-950">
                No verified HealthTube medical guide matched &ldquo;{query}
                &rdquo; yet
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto">
                To protect patient safety, HealthTube never invents unverified
                medical claims when a topic is not yet in our reviewed library.
                You can browse our Disease Library or ask our Health AI for
                general doctor-visit preparation questions.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  href="/diseases"
                  className="rounded-xl bg-clinical-700 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Browse Disease Library
                </Link>
                <Link
                  href={`/assistant?q=${encodeURIComponent(query)}`}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-navy-950"
                >
                  Ask Health AI Safely
                </Link>
              </div>
            </div>
          )}

          {/* Matching Disease Guides */}
          {results.diseases.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-clinical-700" />
                <h2 className="text-xl font-extrabold text-navy-950">
                  Disease &amp; Condition Guides ({results.diseases.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {results.diseases.map((d) => (
                  <Link
                    key={d.id}
                    href={`/diseases/${d.slug}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-clinical-600 transition-colors"
                  >
                    <h3 className="text-base font-extrabold text-navy-950">
                      {d.name}
                    </h3>
                    <p className="text-xs font-semibold text-medical-700 mt-0.5">
                      {d.simple_title}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-2">
                      {d.summary_one_liner}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching Investigations & Treatments */}
          {(results.investigations.length > 0 ||
            results.treatments.length > 0) && (
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {results.investigations.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-clinical-700" />
                    <h2 className="text-lg font-extrabold text-navy-950">
                      Medical Tests &amp; Investigations
                    </h2>
                  </div>
                  {results.investigations.map((inv) => (
                    <Link
                      key={inv.id}
                      href="/education#investigations"
                      className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-clinical-600"
                    >
                      <p className="text-sm font-extrabold text-navy-950">
                        {inv.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {inv.what_it_measures_simple}
                      </p>
                    </Link>
                  ))}
                </div>
              )}

              {results.treatments.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-medical-700" />
                    <h2 className="text-lg font-extrabold text-navy-950">
                      Treatments &amp; Medicine Safety
                    </h2>
                  </div>
                  {results.treatments.map((tr) => (
                    <Link
                      key={tr.id}
                      href="/education#treatments"
                      className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-clinical-600"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-navy-950">
                          {tr.name}
                        </p>
                        {!tr.is_established_medical_care && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            Safety Warning
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {tr.purpose_simple}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Matching Patient Education Articles */}
          {results.articles.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-medical-700" />
                <h2 className="text-lg font-extrabold text-navy-950">
                  Patient Education Articles ({results.articles.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {results.articles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/education/${art.slug}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-clinical-600"
                  >
                    <span className="text-[11px] font-bold uppercase text-medical-700">
                      {art.topic_category}
                    </span>
                    <h3 className="mt-1 text-sm font-extrabold text-navy-950">
                      {art.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                      {art.summary_simple}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching Educational Videos */}
          {results.videos.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <PlaySquare className="h-5 w-5 text-clinical-700" />
                <h2 className="text-lg font-extrabold text-navy-950">
                  Trusted Educational Videos ({results.videos.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {results.videos.slice(0, 6).map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
