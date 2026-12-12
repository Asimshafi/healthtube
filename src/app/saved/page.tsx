import Link from "next/link";
import { Bookmark, Lock, PlaySquare } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import {
  PatientLibraryClient,
  type LearningCollectionRow,
  type LearningHistoryRow,
  type PatientBookmarkRow,
} from "@/components/PatientLibraryClient";
import { getUserGovernanceRoles } from "@/lib/supabase/clinical-repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getUserSavedVideos,
  getViewerSession,
} from "@/lib/supabase/repository";

export default async function SavedVideosPage() {
  const session = await getViewerSession();
  const roles = await getUserGovernanceRoles(session.userId);

  let savedVideos: Awaited<ReturnType<typeof getUserSavedVideos>> = [];
  let bookmarks: PatientBookmarkRow[] = [];
  let collections: LearningCollectionRow[] = [];
  let history: LearningHistoryRow[] = [];

  if (session.userId) {
    const supabase = await createSupabaseServerClient();
    const [vids, bmRes, colRes, histRes] = await Promise.all([
      getUserSavedVideos(session.userId),
      supabase
        ? supabase
            .from("ht_patient_bookmarks")
            .select("*")
            .eq("user_id", session.userId)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      supabase
        ? supabase
            .from("ht_learning_collections")
            .select("*")
            .eq("user_id", session.userId)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
      supabase
        ? supabase
            .from("ht_learning_history")
            .select("*")
            .eq("user_id", session.userId)
            .order("viewed_at", { ascending: false })
            .limit(20)
        : Promise.resolve({ data: [] }),
    ]);

    savedVideos = vids;
    bookmarks = (bmRes.data ?? []) as PatientBookmarkRow[];
    collections = (colRes.data ?? []) as LearningCollectionRow[];
    history = (histRes.data ?? []) as LearningHistoryRow[];
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
            <Bookmark className="h-4 w-4" />
            <span>Private Patient Study Library &amp; Data Controls</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950">
            Saved Healthcare Guides, Videos &amp; Collections
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Protected by Supabase Row Level Security — strictly isolated to your
            account with full JSON export and one-click deletion.
          </p>
        </div>

        {!session.userId ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-navy-950">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-navy-950">
              Sign in to access your Saved Health Library
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Save 15-section disease guides, patient articles, educational
              videos, and private caregiver collections across devices.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth?next=/saved"
                className="rounded-xl bg-clinical-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-clinical-600 transition-colors"
              >
                Sign In / Create Account
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <PatientLibraryClient
              userId={session.userId}
              userEmail={session.email}
              bookmarks={bookmarks}
              collections={collections}
              history={history}
            />

            {/* Preserved Saved Educational Videos Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <PlaySquare className="h-5 w-5 text-clinical-700" />
                <h2 className="text-xl font-extrabold text-navy-950">
                  Saved Educational Videos ({savedVideos.length})
                </h2>
              </div>

              {savedVideos.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                  Open any educational video and click{" "}
                  <strong>Save for Study</strong> to bookmark it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {savedVideos.map((video) => (
                    <VideoCard key={video.id} video={video} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
