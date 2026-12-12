import Link from "next/link";
import { PlaySquare, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import { getUserGovernanceRoles } from "@/lib/supabase/clinical-repository";
import {
  getCategories,
  getPublishedVideos,
  getViewerSession,
} from "@/lib/supabase/repository";

const CLINICAL_VIDEO_MODULES = [
  { key: "all", label: "All Educational Videos" },
  { key: "diseases_and_conditions", label: "Diseases & Conditions" },
  { key: "symptoms", label: "Symptoms" },
  { key: "prevention", label: "Prevention" },
  { key: "diagnosis_and_investigations", label: "Diagnosis & Investigations" },
  { key: "treatment_education", label: "Treatment Education" },
  { key: "maternal_and_child_health", label: "Maternal & Child Health" },
  { key: "mental_health", label: "Mental Health" },
  { key: "nutrition", label: "Nutrition" },
  { key: "first_aid", label: "First Aid" },
  { key: "public_health", label: "Public Health" },
  {
    key: "patient_rights_and_navigation",
    label: "Patient Rights & Healthcare Navigation",
  },
];

interface VideosPageProps {
  searchParams: Promise<{
    q?: string;
    module?: string;
    topic?: string;
    specialty?: string;
  }>;
}

export default async function VideosLibraryPage({
  searchParams,
}: VideosPageProps) {
  const [params, { categories }, { videos: allVideos }, session] =
    await Promise.all([
      searchParams,
      getCategories(),
      getPublishedVideos(),
      getViewerSession(),
    ]);
  const roles = await getUserGovernanceRoles(session.userId);

  const q = (params.q ?? "").trim();
  const activeModule = (params.module ?? "all").trim();
  const activeTopic = (params.topic ?? "").trim();
  const activeSpecialty = (params.specialty ?? "").trim();

  let filtered = allVideos;

  if (activeModule && activeModule !== "all") {
    filtered = filtered.filter(
      (v) => (v.video_module_category ?? "diseases_and_conditions") === activeModule
    );
  }
  if (activeTopic) {
    filtered = filtered.filter((v) => v.category_slug === activeTopic);
  }
  if (activeSpecialty) {
    filtered = filtered.filter(
      (v) => (v.medical_specialty ?? "general-medicine") === activeSpecialty
    );
  }
  if (q) {
    const low = q.toLowerCase();
    filtered = filtered.filter(
      (v) =>
        v.title.toLowerCase().includes(low) ||
        v.short_description.toLowerCase().includes(low) ||
        v.category_name.toLowerCase().includes(low) ||
        v.source_organization.toLowerCase().includes(low) ||
        (v.medical_specialty ?? "").toLowerCase().includes(low)
    );
  }

  const specialties = [
    ...new Set(
      allVideos.map((v) => v.medical_specialty ?? "general-medicine")
    ),
  ].sort();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
                  <PlaySquare className="h-4 w-4" />
                  <span>Module 3 • Medically Curated Video Library</span>
                </div>
                <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy-950">
                  HealthTube Educational Videos
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                  Authorized educational embeds categorized by medical specialty
                  and source verification—never ranked by YouTube view counts or
                  viral popularity.
                </p>
              </div>

              <form action="/videos" method="GET" className="w-full lg:max-w-md">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="search"
                    name="q"
                    defaultValue={q}
                    placeholder="Filter educational videos by disease or source..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-24 py-2.5 text-sm text-navy-950 focus:border-clinical-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-lg bg-clinical-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-clinical-600 cursor-pointer"
                  >
                    Filter
                  </button>
                </div>
              </form>
            </div>

            {/* 11 Clinical Video Categories Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CLINICAL_VIDEO_MODULES.map((mod) => {
                const selected = activeModule === mod.key;
                return (
                  <Link
                    key={mod.key}
                    href={
                      mod.key === "all"
                        ? "/videos"
                        : `/videos?module=${mod.key}`
                    }
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? "bg-clinical-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-clinical-50 hover:text-clinical-700"
                    }`}
                  >
                    {mod.label}
                  </Link>
                );
              })}
            </div>

            {/* Topic & Medical Specialty Filter Row */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-500">Specialty:</span>
                <Link
                  href="/videos"
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    !activeSpecialty
                      ? "bg-navy-900 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  All
                </Link>
                {specialties.map((sp) => (
                  <Link
                    key={sp}
                    href={`/videos?specialty=${encodeURIComponent(sp)}`}
                    className={`rounded-lg px-2.5 py-1 font-semibold ${
                      activeSpecialty === sp
                        ? "bg-medical-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {sp}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-medical-600" />
                  Unreviewed videos never receive a &ldquo;Medically
                  Verified&rdquo; badge
                </span>
                {(q || activeModule !== "all" || activeTopic || activeSpecialty) && (
                  <Link
                    href="/videos"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-navy-900"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </Link>
                )}
              </div>
            </div>

            {/* Disease Topic Shortcut Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
              <span className="font-bold text-slate-400 shrink-0 mr-1">
                Health topics:
              </span>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={
                    activeTopic === c.slug
                      ? "/videos"
                      : `/videos?topic=${c.slug}`
                  }
                  className={`shrink-0 rounded-md px-2.5 py-1 font-semibold ${
                    activeTopic === c.slug
                      ? "bg-clinical-100 text-clinical-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <h2 className="text-base font-extrabold text-navy-950">
                No videos currently published in this category filter
              </h2>
              <p className="mt-1.5 text-xs text-slate-600">
                Videos only appear publicly after editorial source checks are
                completed.
              </p>
              <Link
                href="/videos"
                className="mt-4 inline-block rounded-xl bg-clinical-700 px-4 py-2 text-xs font-bold text-white"
              >
                Show All Published Videos
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
