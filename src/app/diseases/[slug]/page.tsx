import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DiseaseInteractiveGuide } from "@/components/DiseaseInteractiveGuide";
import {
  getApprovedTranslations,
  getDiseaseBySlug,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getViewerSession } from "@/lib/supabase/repository";

interface DiseaseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DiseaseDetailPage({
  params,
}: DiseaseDetailPageProps) {
  const { slug } = await params;
  const [bundle, session] = await Promise.all([
    getDiseaseBySlug(slug),
    getViewerSession(),
  ]);

  if (!bundle || !bundle.disease) {
    notFound();
  }

  const { disease, references, relatedVideos, relatedDiseases } = bundle;

  const [roles, urMap, psMap, arMap, initialBookmarked] = await Promise.all([
    getUserGovernanceRoles(session.userId),
    getApprovedTranslations("disease", disease.id, "ur"),
    getApprovedTranslations("disease", disease.id, "ps"),
    getApprovedTranslations("disease", disease.id, "ar"),
    (async () => {
      if (!session.userId) return false;
      const supabase = await createSupabaseServerClient();
      if (!supabase) return false;
      const { data } = await supabase
        .from("ht_patient_bookmarks")
        .select("id")
        .eq("user_id", session.userId)
        .eq("entity_type", "disease")
        .eq("entity_id", disease.id)
        .maybeSingle();
      return Boolean(data);
    })(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="no-print mb-5 flex items-center gap-2 text-xs text-slate-500">
          <Link
            href="/diseases"
            className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-clinical-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Disease Library</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-clinical-700">{disease.name}</span>
        </div>

        <DiseaseInteractiveGuide
          disease={disease}
          references={references}
          relatedVideos={relatedVideos}
          relatedDiseases={relatedDiseases}
          approvedTranslationsByLang={{
            en: {},
            ur: urMap,
            ps: psMap,
            ar: arMap,
          }}
          userId={session.userId}
          initialBookmarked={initialBookmarked}
        />
      </main>

      <Footer />
    </div>
  );
}
