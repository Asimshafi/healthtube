import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  Flag,
  Globe2,
  PlaySquare,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PatientSearchBox } from "@/components/PatientSearchBox";
import { ClinicalTrustMatrix } from "@/components/ClinicalTrustMatrix";
import { VideoCard } from "@/components/VideoCard";
import {
  getPublishedDiseases,
  getTrustedSources,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { getPublishedVideos, getViewerSession } from "@/lib/supabase/repository";

const QUICK_SEARCH_EXAMPLES = [
  { label: "Diabetes (شوگر)", query: "Diabetes" },
  { label: "High blood pressure", query: "High blood pressure" },
  { label: "Chest pain", query: "Chest pain" },
  { label: "Stroke (فالج)", query: "Stroke" },
  { label: "Tuberculosis (TB)", query: "Tuberculosis" },
  { label: "Hepatitis B", query: "Hepatitis B" },
  { label: "Pregnancy", query: "Pregnancy" },
  { label: "Breast cancer", query: "Breast cancer" },
  { label: "Kidney disease", query: "Kidney disease" },
];

export default async function HomePage() {
  const [diseases, sources, { videos }, session] = await Promise.all([
    getPublishedDiseases(),
    getTrustedSources(),
    getPublishedVideos(),
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);
  const isStaff = roles.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={isStaff} />

      <main className="flex-1">
        {/* 1. Search-First Patient Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-clinical-50/70 via-white to-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-clinical-100 bg-white px-4 py-1.5 text-xs font-bold text-clinical-700 shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-medical-600" />
              <span>
                Evidence-Based Digital Health Library • English, اردو, پښتو &amp;
                العربية
              </span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight text-navy-950 leading-[1.15]">
              Understand Your Health.{" "}
              <span className="text-clinical-700">Make Informed Decisions.</span>
            </h1>

            <p className="mt-4 mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Plain-language explanations of diseases, warning signs, medical
              tests, and treatments—referenced to trusted medical authorities so
              you are never misled by unverified online health claims.
            </p>

            {/* Primary Unified Health Search Bar + Voice Search */}
            <div className="mt-8 mx-auto max-w-3xl text-left">
              <PatientSearchBox
                large
                actionPath="/search"
                placeholder="Search a disease, symptom, medicine, test, or health question..."
              />
            </div>

            {/* Common Search Examples */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-1">
                Common searches:
              </span>
              {QUICK_SEARCH_EXAMPLES.map((item) => (
                <Link
                  key={item.query}
                  href={`/search?q=${encodeURIComponent(item.query)}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:border-clinical-600 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Five Major HealthTube Modules */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                Five Integrated Modules
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-950">
                A Trustworthy Health Library — Not Social Media
              </h2>
            </div>
            <Link
              href="/assistant"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-medical-700 hover:text-clinical-700"
            >
              <Bot className="h-4 w-4" />
              <span>Prepare questions for your doctor with Health AI</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                title: "1. Health Search",
                desc: "Search symptoms, lay terms (like Sugar, Falij, Kala Yarkan), tests, or medicines with emergency red-flag alerts.",
                href: "/search",
                icon: Search,
                accent: "bg-clinical-50 text-clinical-700",
              },
              {
                title: "2. Disease Library",
                desc: "15-section structured guides with one-click 'Explain Simply' vs. Detailed Medical language and audio support.",
                href: "/diseases",
                icon: Stethoscope,
                accent: "bg-medical-50 text-medical-700",
              },
              {
                title: "3. HealthTube Videos",
                desc: "Curated educational videos linked to diseases—never ranked by YouTube views or clickbait popularity.",
                href: "/videos",
                icon: PlaySquare,
                accent: "bg-clinical-50 text-clinical-700",
              },
              {
                title: "4. Patient Education",
                desc: "Plain-language guides to blood tests (HbA1c, GeneXpert), medicine safety, and spotting fake miracle cures.",
                href: "/education",
                icon: BookOpen,
                accent: "bg-medical-50 text-medical-700",
              },
              {
                title: "5. Trusted Sources",
                desc: "Transparent registry of WHO, NHS, NIH, CDC, and Pakistan national health guidance with 8-state review tracking.",
                href: "/sources",
                icon: Building2,
                accent: "bg-clinical-50 text-clinical-700",
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 hover:border-clinical-600 hover:shadow-sm transition-all"
                >
                  <div>
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${mod.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-navy-950 group-hover:text-clinical-700">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-clinical-700">
                    Open module <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Structured Disease Library Guides */}
        <section className="border-y border-slate-200 bg-slate-50/70 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-medical-700">
                  Plain-Language Clinical Guides
                </span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-950">
                  Structured Disease &amp; Condition Library
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Every condition covers symptoms, urgent warning signs, tests,
                  treatments, Pakistan healthcare access, and references.
                </p>
              </div>
              <Link
                href="/diseases"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-clinical-700 hover:text-navy-950"
              >
                <span>Browse all {diseases.length} disease guides</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {diseases.slice(0, 6).map((disease) => (
                <Link
                  key={disease.id}
                  href={`/diseases/${disease.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 hover:border-clinical-600 hover:shadow-sm transition-all"
                >
                  <div>
                    <div className="mb-3">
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
                    </div>
                    <h3 className="text-lg font-extrabold text-navy-950 group-hover:text-clinical-700">
                      {disease.name}
                    </h3>
                    <p className="text-xs font-semibold text-medical-700 mt-0.5">
                      Plain meaning: {disease.simple_title}
                    </p>
                    <p className="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {disease.summary_one_liner}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 truncate max-w-[70%]">
                      Source: {disease.primary_source_organization}
                    </span>
                    <span className="font-bold text-clinical-700 shrink-0">
                      Read Guide &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Protecting Patients from Misleading Online Medical Claims */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-2xs">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  <span>Patient Safety Against Misinformation</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 leading-tight">
                  Why HealthTube Never Confuses Views or Unverified Remedies
                  with Medical Science
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Patients are often harmed by social media influencers,
                  unlabelled herbal/Hakeem &ldquo;miracle cures,&rdquo; or
                  unverified creators telling people to stop prescribed insulin,
                  blood pressure, or TB medicines. HealthTube enforces strict
                  clinical safety rules:
                </p>

                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-medical-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Separate Verification Badges:</strong> We never
                      mark content &ldquo;Clinically Reviewed&rdquo; unless a
                      verified, specialty-matched independent physician (never
                      an MBBS student) has approved it.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-medical-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>International vs. Pakistan Context:</strong> Every
                      guide distinguishes global WHO/NHS/NIH standards from
                      Pakistan public health access (free DOTS TB centers, EPI
                      vaccines, Rescue 1122).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-medical-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Traditional Remedies Evaluated Separately:</strong>{" "}
                      Unproven herbal or kushta claims are never presented as
                      established medical treatment.
                    </span>
                  </li>
                </ul>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    href="/sources"
                    className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-clinical-700 transition-colors"
                  >
                    <Globe2 className="h-4 w-4" />
                    Inspect {sources.length} Registered Medical Sources
                  </Link>
                  <Link
                    href="/report-misinformation"
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-amber-950 hover:bg-amber-100 transition-colors"
                  >
                    <Flag className="h-4 w-4 text-amber-700" />
                    Report Medical Misinformation
                  </Link>
                </div>
              </div>

              {/* Authoritative Source Registry Snapshot */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-950 mb-3">
                  Authoritative Reference Institutions
                </h3>
                <div className="space-y-2.5">
                  {sources.slice(0, 6).map((src) => (
                    <div
                      key={src.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-navy-950 truncate">
                          {src.organization_name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {src.country_or_region}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          src.geographic_relevance === "pakistan"
                            ? "bg-medical-50 text-medical-700 border border-medical-100"
                            : "bg-clinical-50 text-clinical-700 border border-clinical-100"
                        }`}
                      >
                        {src.geographic_relevance === "pakistan"
                          ? "Pakistan"
                          : "Global"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Curated HealthTube Educational Videos (Preserved & Integrated) */}
        <section className="border-t border-slate-200 bg-slate-50/50 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                  Visual Patient Learning
                </span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-950">
                  Curated Educational Videos
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Authorized educational embeds with transparent creator
                  verification and clinical review labels.
                </p>
              </div>
              <Link
                href="/videos"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-clinical-700 hover:text-navy-950"
              >
                <span>Open HealthTube Video Library</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {videos.slice(0, 3).map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
