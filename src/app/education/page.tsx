import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Pill,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ClinicalTrustMatrix } from "@/components/ClinicalTrustMatrix";
import {
  getInvestigations,
  getPatientArticles,
  getTreatmentsEducation,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

export default async function PatientEducationPage() {
  const [articles, investigations, treatments, session] = await Promise.all([
    getPatientArticles(),
    getInvestigations(),
    getTreatmentsEducation(),
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-medical-700">
              <BookOpen className="h-4 w-4" />
              <span>Module 4 • Patient Education, Tests &amp; Medicine Safety</span>
            </div>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy-950">
              Understand Medical Tests, Treatments &amp; Safe Healthcare Choices
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
              Simple guides explaining why doctors order common laboratory tests,
              how prescribed treatments protect your organs, and how to avoid
              dangerous unverified health claims.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          {/* 1. Patient Safety & Health Literacy Articles */}
          <section className="space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                Essential Guides
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-950">
                Patient Safety &amp; Doctor-Visit Guides
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {articles.map((art) => (
                <Link
                  key={art.id}
                  href={`/education/${art.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:border-clinical-600 transition-all"
                >
                  <div>
                    <ClinicalTrustMatrix
                      editorialStatus={art.editorial_status}
                      isSourceVerified={art.is_source_verified}
                      isClinicallyReviewed={art.is_clinically_reviewed}
                      isEvidenceSupported={art.is_evidence_supported}
                      isOfficialInstitutionalGuidance={
                        art.is_official_institutional_guidance
                      }
                      compact
                    />
                    <span className="mt-3 block text-xs font-bold text-medical-700">
                      {art.topic_category} • {art.reading_time_minutes} min read
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold text-navy-950 group-hover:text-clinical-700 leading-snug">
                      {art.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {art.summary_simple}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-clinical-700">
                    Read Article <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* 2. Common Investigations & Diagnostic Tests */}
          <section id="investigations" className="scroll-mt-24 space-y-5">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-6 w-6 text-clinical-700" />
              <div>
                <h2 className="text-2xl font-extrabold text-navy-950">
                  Common Investigations &amp; Lab Tests Explained
                </h2>
                <p className="text-sm text-slate-600">
                  What each test measures, how to prepare, and why a doctor must
                  interpret your result alongside an examination.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {investigations.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-clinical-50 border border-clinical-100 px-3 py-0.5 text-xs font-bold text-clinical-700">
                      {inv.test_category}
                    </span>
                    <span className="text-xs text-slate-500">
                      Source: {inv.primary_source_organization}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-navy-950">
                    {inv.name}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    <strong>In simple words:</strong>{" "}
                    {inv.what_it_measures_simple}
                  </p>
                  {inv.how_to_prepare && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <strong>How to prepare:</strong> {inv.how_to_prepare}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    <strong>Why doctors order it:</strong>{" "}
                    {inv.why_doctors_order_it}
                  </p>
                  <p className="text-xs text-amber-900 bg-amber-50/70 rounded-xl p-3 border border-amber-200">
                    <strong>Important limitation:</strong>{" "}
                    {inv.important_limitations}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Treatments Education & Traditional Remedies Safety Separation */}
          <section id="treatments" className="scroll-mt-24 space-y-5">
            <div className="flex items-center gap-2">
              <Pill className="h-6 w-6 text-medical-700" />
              <div>
                <h2 className="text-2xl font-extrabold text-navy-950">
                  Treatments &amp; Medicine Safety Education
                </h2>
                <p className="text-sm text-slate-600">
                  Educational overview of common treatment groups. Never start,
                  change, or stop prescription medicines without your doctor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {treatments.map((tr) => (
                <div
                  key={tr.id}
                  className={`rounded-2xl border p-6 shadow-2xs space-y-3 ${
                    tr.is_established_medical_care
                      ? "border-slate-200 bg-white"
                      : "border-amber-300 bg-amber-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    {tr.is_established_medical_care ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-medical-50 border border-medical-100 px-3 py-0.5 text-xs font-bold text-medical-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Established Medical Care
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-xs font-bold text-amber-950">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                        Unproven Claims Safety Evaluation
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      {tr.primary_source_organization}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-navy-950">
                    {tr.name}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    <strong>Purpose:</strong> {tr.purpose_simple}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong>How it works:</strong> {tr.how_it_works_simple}
                  </p>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-navy-950 leading-relaxed">
                    <strong>Patient Safety Rule:</strong>{" "}
                    {tr.safety_and_adherence_rules}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
