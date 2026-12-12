import { Flag } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MisinformationReportForm } from "@/components/MisinformationReportForm";
import { getUserGovernanceRoles } from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

interface ReportMisinformationPageProps {
  searchParams: Promise<{
    type?: string;
    slug?: string;
    title?: string;
  }>;
}

export default async function ReportMisinformationPage({
  searchParams,
}: ReportMisinformationPageProps) {
  const [params, session] = await Promise.all([
    searchParams,
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Flag className="h-4 w-4 text-amber-700" />
            <span>Patient Safety &amp; Clinical Accountability</span>
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950">
            Report Medical Misinformation or Safety Concerns
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Help protect patients and families from dangerous treatment claims,
            fake medical credentials, misleading medicine advertisements, or
            outdated health guidance.
          </p>
        </div>

        <MisinformationReportForm
          userId={session.userId}
          defaultTargetType={params.type}
          defaultTargetSlug={params.slug}
          defaultTargetTitle={params.title}
        />
      </main>

      <Footer />
    </div>
  );
}
