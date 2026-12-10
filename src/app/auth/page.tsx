import { HeartPulse } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthFormClient } from "@/components/AuthFormClient";
import { getViewerSession } from "@/lib/supabase/repository";

interface AuthPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const nextPath = params.next ?? "/";
  const session = await getViewerSession();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar
        userEmail={session.email}
        isAdmin={session.profile?.role === "admin"}
      />

      <main className="flex-1 mx-auto w-full max-w-md px-4 py-12 sm:py-16">
        <div className="text-center mb-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-medical-500 shadow-xs">
            <HeartPulse className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900">
            HealthTube Account
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
            Save educational videos to your personal study list or access the
            administrator curation workflow.
          </p>
        </div>

        <AuthFormClient
          configured={session.configured}
          currentEmail={session.email}
          profile={session.profile}
          nextPath={nextPath}
        />
      </main>

      <Footer />
    </div>
  );
}
