import Link from "next/link";
import { Bookmark, Compass, Lock } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import {
  getUserSavedVideos,
  getViewerSession,
} from "@/lib/supabase/repository";

export default async function SavedVideosPage() {
  const session = await getViewerSession();
  const savedVideos = session.userId
    ? await getUserSavedVideos(session.userId)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar
        userEmail={session.email}
        isAdmin={session.profile?.role === "admin"}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-medical-700">
            <Bookmark className="h-3.5 w-3.5" />
            <span>Personal Study Library</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
            Saved Healthcare Videos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Protected by Supabase Row Level Security — only your authenticated
            account can read or modify your saved educational videos.
          </p>
        </div>

        {!session.userId ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-navy-900">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-navy-900">
              Sign in to access your Saved Study Library
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Create a free HealthTube account with Supabase Auth to bookmark
              educational lessons across diseases, first aid, and preventive
              medicine.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth?next=/saved"
                className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
              >
                Sign In / Create Account
              </Link>
            </div>
          </div>
        ) : savedVideos.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-medical-50 text-medical-700">
              <Bookmark className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-navy-900">
              No saved videos yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Open any healthcare video and click{" "}
              <strong>Save for Study</strong> to add it to your personal
              library.
            </p>
            <div className="mt-6">
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
              >
                <Compass className="h-4 w-4" />
                Explore Videos
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
