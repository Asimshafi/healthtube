import { Bot } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HealthAssistantClient } from "@/components/HealthAssistantClient";
import { getUserGovernanceRoles } from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

interface AssistantPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function AssistantPage({
  searchParams,
}: AssistantPageProps) {
  const [params, session] = await Promise.all([
    searchParams,
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);
  const initialQuery = (params.q ?? "").trim();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-medical-700">
            <Bot className="h-4 w-4" />
            <span>Citation-Grounded Patient Education Assistant</span>
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950">
            HealthTube AI Patient Education Assistant
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Understand medical words, common tests, and treatment purposes in
            plain language—and prepare clear questions for your doctor.
          </p>
        </div>

        <HealthAssistantClient initialQuery={initialQuery} />
      </main>

      <Footer />
    </div>
  );
}
