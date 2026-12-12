import Link from "next/link";
import { Lock, ShieldAlert, ShieldCheck, Terminal } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ClinicalGovernanceClient } from "@/components/ClinicalGovernanceClient";
import {
  getGovernanceDashboardData,
  getTrustedSources,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import {
  getAdminVideos,
  getCategories,
  getViewerSession,
} from "@/lib/supabase/repository";

export default async function AdminPage() {
  const session = await getViewerSession();
  const roles = await getUserGovernanceRoles(session.userId);
  const isStaff = roles.length > 0;

  const [govData, sources, { categories }, adminVideos] = isStaff
    ? await Promise.all([
        getGovernanceDashboardData(),
        getTrustedSources(),
        getCategories(),
        getAdminVideos(),
      ])
    : [
        { allDiseases: [], reports: [], auditLogs: [] },
        [],
        { categories: [] },
        [],
      ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={isStaff} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            <ShieldCheck className="h-4 w-4" />
            <span>Role-Gated Clinical Governance &amp; Editorial Review</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950">
            HealthTube Clinical Review &amp; Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Manage 15-section disease guides, trusted medical sources, video
            reviews, misinformation escalations, and immutable editorial audit
            logs across 6 specialized governance roles.
          </p>
        </div>

        {!session.configured ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 max-w-2xl">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold text-amber-950">
                  Connect Supabase Project to Enable Clinical Governance
                </h2>
                <p className="mt-1.5 text-sm text-amber-900/90 leading-relaxed">
                  Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. HealthTube never
                  exposes service-role keys in frontend code.
                </p>
              </div>
            </div>
          </div>
        ) : !session.userId ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-navy-950">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-navy-950">
              Editorial or Clinical Reviewer Sign-In Required
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Sign in with an account holding an authorized HealthTube
              governance role (Super Admin, Medical Editor, Clinical Reviewer,
              Content Researcher, Video Editor, or Institution Admin).
            </p>
            <div className="mt-6">
              <Link
                href="/auth?next=/admin"
                className="inline-flex items-center justify-center rounded-xl bg-clinical-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-clinical-600 transition-colors"
              >
                Sign In to Continue
              </Link>
            </div>
          </div>
        ) : !isStaff ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Lock className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-extrabold text-navy-950">
                  Restricted to Verified Editorial &amp; Clinical Roles
                </h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Signed in as <strong>{session.email}</strong> (Patient
                  Account). Supabase RLS restricts clinical review and content
                  curation to authorized roles in <code>ht_user_roles</code>.
                </p>

                <div className="mt-5 rounded-xl bg-navy-950 p-4 text-xs text-slate-200">
                  <div className="flex items-center gap-2 font-semibold text-medical-500 mb-2">
                    <Terminal className="h-4 w-4" />
                    <span>Assign Governance Role in Supabase SQL Editor:</span>
                  </div>
                  <pre className="overflow-x-auto font-mono text-xs text-slate-100">
                    {`insert into public.ht_user_roles (user_id, role)\nselect id, 'medical_editor' from public.ht_profiles where email = '${session.email}';`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <ClinicalGovernanceClient
            userId={session.userId}
            roles={roles}
            diseases={govData.allDiseases}
            sources={sources}
            reports={govData.reports}
            auditLogs={govData.auditLogs}
            videoCategories={categories}
            videos={adminVideos}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
