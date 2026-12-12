import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatientSearchBox } from "@/components/PatientSearchBox";
import { ClinicalTrustMatrix } from "@/components/ClinicalTrustMatrix";
import {
  getDiseaseCategories,
  getPublishedDiseases,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

interface DiseasesPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function DiseasesDirectoryPage({
  searchParams,
}: DiseasesPageProps) {
  const [params, categories, allDiseases, session] = await Promise.all([
    searchParams,
    getDiseaseCategories(),
    getPublishedDiseases(),
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);
  const activeCatSlug = (params.category ?? "").trim();

  const selectedCategory = categories.find((c) => c.slug === activeCatSlug);
  const diseases = selectedCategory
    ? allDiseases.filter((d) => d.category_id === selectedCategory.id)
    : allDiseases;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-medical-700">
                  <Stethoscope className="h-4 w-4" />
                  <span>Module 2 • Disease &amp; Condition Library</span>
                </div>
                <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy-950">
                  {selectedCategory
                    ? selectedCategory.name
                    : "Structured Disease & Condition Guides"}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                  {selectedCategory
                    ? selectedCategory.simple_description
                    : "Plain-language 15-section medical guides covering symptoms, urgent warning signs, tests, treatments, Pakistan healthcare access, and verified references."}
                </p>
              </div>
              <div className="lg:col-span-5">
                <PatientSearchBox
                  actionPath="/search"
                  placeholder="Search disease, symptom, or Urdu/Pashto term..."
                />
              </div>
            </div>

            {/* Category Filter Strip */}
            <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <Link
                href="/diseases"
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  !activeCatSlug
                    ? "bg-clinical-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Conditions ({allDiseases.length})
              </Link>
              {categories.map((cat) => {
                const active = cat.slug === activeCatSlug;
                return (
                  <Link
                    key={cat.id}
                    href={active ? "/diseases" : `/diseases?category=${cat.slug}`}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-clinical-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-clinical-50 hover:text-clinical-700"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {diseases.map((disease) => (
              <Link
                key={disease.id}
                href={`/diseases/${disease.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:border-clinical-600 hover:shadow-sm transition-all"
              >
                <div>
                  <ClinicalTrustMatrix
                    editorialStatus={disease.editorial_status}
                    isSourceVerified={disease.is_source_verified}
                    isClinicallyReviewed={disease.is_clinically_reviewed}
                    isEvidenceSupported={disease.is_evidence_supported}
                    isOfficialInstitutionalGuidance={
                      disease.is_official_institutional_guidance
                    }
                    compact
                  />

                  <h2 className="mt-3.5 text-xl font-extrabold text-navy-950 group-hover:text-clinical-700">
                    {disease.name}
                  </h2>
                  <p className="mt-1 text-xs font-bold text-medical-700">
                    Simple meaning: {disease.simple_title}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {disease.summary_one_liner}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 truncate max-w-[65%]">
                    {disease.primary_source_organization}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-clinical-700">
                    15-Section Guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
