import Link from "next/link";
import { Lock, ShieldAlert, ShieldCheck, Terminal } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminStudioClient } from "@/components/AdminStudioClient";
import {
  getAdminVideos,
  getCategories,
  getViewerSession,
} from "@/lib/supabase/repository";

export default async function AdminPage() {
  const session = await getViewerSession();
  const isAdmin = session.profile?.role === "admin";

  const [{ categories }, adminVideos] = isAdmin
    ? await Promise.all([getCategories(), getAdminVideos()])
    : [{ categories: [] }, []];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={isAdmin} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-medical-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Protected Content Governance</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
            HealthTube Editorial Curation Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Add, review, verify creator credentials, upload custom thumbnails to
            Supabase Storage, and publish educational healthcare videos. All
            mutations are enforced by PostgreSQL Row Level Security (
            <code>public.is_admin()</code>).
          </p>
        </div>

        {!session.configured ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 max-w-2xl">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold text-amber-950">
                  Connect Supabase Project to Enable Admin Curation
                </h2>
                <p className="mt-1.5 text-sm text-amber-900/90 leading-relaxed">
                  Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and run{" "}
                  <code>supabase/migrations/</code>. HealthTube never exposes
                  service-role keys in frontend code and relies strictly on
                  authenticated Supabase RLS policies.
                </p>
              </div>
            </div>
          </div>
        ) : !session.userId ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-navy-900">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-navy-900">
              Administrator Authentication Required
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Sign in with an authorized HealthTube administrator account to
              curate, review, and publish healthcare education videos.
            </p>
            <div className="mt-6">
              <Link
                href="/auth?next=/admin"
                className="inline-flex items-center justify-center rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
              >
                Sign In to Continue
              </Link>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Lock className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-navy-900">
                  Restricted to Authorized Administrators
                </h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  You are signed in as <strong>{session.email}</strong> with
                  role <code>viewer</code>. Supabase Row Level Security blocks
                  non-admin accounts from inserting, editing, or viewing
                  unpublished videos.
                </p>

                <div className="mt-5 rounded-xl bg-navy-950 p-4 text-xs text-slate-200">
                  <div className="flex items-center gap-2 font-semibold text-medical-500 mb-2">
                    <Terminal className="h-4 w-4" />
                    <span>
                      Grant Administrator Role in Supabase SQL Editor:
                    </span>
                  </div>
                  <pre className="overflow-x-auto font-mono text-xs text-slate-100">
                    {`update public.ht_profiles\nset role = 'admin'\nwhere email = '${session.email}';`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <AdminStudioClient
            categories={categories}
            initialVideos={adminVideos}
            adminUserId={session.userId}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
