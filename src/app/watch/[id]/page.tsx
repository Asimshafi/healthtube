import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Flag,
  Info,
  Play,
  ShieldAlert,
  ShieldQuestion,
  Stethoscope,
} from "lucide-react";
import {
  getPublishedDiseases,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import {
  getPublishedVideos,
  getVideoByIdOrSlug,
  getViewerSession,
  isVideoSavedByUser,
} from "@/lib/supabase/repository";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { TrustBadges } from "@/components/TrustBadges";
import { SaveVideoButton } from "@/components/SaveVideoButton";

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

export default async function WatchVideoPage({ params }: WatchPageProps) {
  const { id } = await params;

  const [video, { videos: publishedVideos }, session, allDiseases] =
    await Promise.all([
      getVideoByIdOrSlug(id),
      getPublishedVideos(),
      getViewerSession(),
      getPublishedDiseases(),
    ]);

  if (!video) {
    notFound();
  }

  const roles = await getUserGovernanceRoles(session.userId);
  const linkedDisease = allDiseases.find(
    (d) =>
      (video.disease_id && d.id === video.disease_id) ||
      d.slug.startsWith(video.category_slug)
  );
  const initialSaved = await isVideoSavedByUser(session.userId, video.id);

  // Related videos: same category first, then featured/trending fallbacks
  const sameCategory = publishedVideos.filter(
    (v) => v.id !== video.id && v.category_slug === video.category_slug
  );
  const otherTopics = publishedVideos.filter(
    (v) => v.id !== video.id && v.category_slug !== video.category_slug
  );
  const relatedVideos = [...sameCategory, ...otherTopics].slice(0, 5);

  const formattedDate = new Date(video.published_at).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar
        userEmail={session.email}
        isAdmin={roles.length > 0}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:text-medical-700 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Explore</span>
            </Link>
            <span>/</span>
            <Link
              href={`/explore?category=${video.category_slug}`}
              className="font-semibold text-medical-700 hover:underline"
            >
              {video.category_name}
            </Link>
          </div>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Duration: {video.duration_label}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Primary Player & Clinical Metadata Column */}
          <div className="lg:col-span-8 space-y-6">
            <YouTubePlayer
              youtubeVideoId={video.youtube_video_id}
              title={video.title}
              sourceUrl={video.source_url}
            />

            {/* Video Title & Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/videos?topic=${video.category_slug}`}
                    className="rounded-full bg-clinical-50 border border-clinical-100 px-3 py-1 text-xs font-bold text-clinical-700 hover:bg-clinical-100 transition-colors"
                  >
                    {video.category_name}
                  </Link>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    Specialty: {video.medical_specialty ?? "general-medicine"}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase text-slate-700">
                    Lang: {video.language_code ?? "en"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Indexed {formattedDate}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-navy-900 leading-snug">
                {video.title}
              </h1>

              <div className="mt-3">
                <TrustBadges
                  credentialStatus={video.credential_status}
                  editorialStatus={video.editorial_review_status}
                  isDemoData={video.is_demo_data}
                />
              </div>

              <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                {video.short_description}
              </p>

              {/* Creator & Source Attribution Strip */}
              <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {video.creator_name}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {video.creator_role_label}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Building2 className="h-3.5 w-3.5 text-medical-600" />
                    <span>Source: {video.source_organization}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <SaveVideoButton
                    videoId={video.id}
                    userId={session.userId}
                    initialSaved={initialSaved}
                    supabaseConfigured={session.configured}
                  />
                  <a
                    href={video.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:border-clinical-600 hover:text-clinical-700 transition-colors"
                  >
                    <span>Verify Original Source</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/report-misinformation?type=video&slug=${encodeURIComponent(video.slug)}&title=${encodeURIComponent(video.title)}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100"
                  >
                    <Flag className="h-3.5 w-3.5 text-amber-700" />
                    <span>Report Video</span>
                  </Link>
                </div>
              </div>

              {linkedDisease && (
                <div className="mt-4 rounded-xl border border-clinical-100 bg-clinical-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-clinical-700 shrink-0" />
                    <span className="font-semibold text-navy-950">
                      Connected Structured Condition Guide:{" "}
                      <strong>{linkedDisease.name}</strong>
                    </span>
                  </div>
                  <Link
                    href={`/diseases/${linkedDisease.slug}`}
                    className="font-bold text-clinical-700 hover:underline"
                  >
                    Open 15-Section Medical Guide &rarr;
                  </Link>
                </div>
              )}
            </div>

            {/* Trust & Safety Breakdown: Credential Verification vs Editorial Review */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                Trust, Verification &amp; Review Transparency
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                HealthTube strictly separates creator credential verification
                from video-specific editorial review.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Box 1: Creator Credentials */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2">
                    {video.credential_status === "verified" ? (
                      <BadgeCheck className="h-4 w-4 text-medical-600 shrink-0" />
                    ) : (
                      <ShieldQuestion className="h-4 w-4 text-slate-500 shrink-0" />
                    )}
                    <h3 className="text-xs font-bold text-navy-900">
                      Creator Professional Credentials:{" "}
                      <span
                        className={
                          video.credential_status === "verified"
                            ? "text-medical-700"
                            : "text-slate-600"
                        }
                      >
                        {video.credential_status === "verified"
                          ? "Verified"
                          : "Unverified"}
                      </span>
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {video.credential_notes}
                  </p>
                </div>

                {/* Box 2: Editorial Medical Review */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-sky-700 shrink-0" />
                    <h3 className="text-xs font-bold text-navy-900">
                      Editorial Medical Review:{" "}
                      <span className="text-navy-800">
                        {video.editorial_review_status ===
                        "editorially_reviewed"
                          ? "Completed"
                          : video.editorial_review_status === "pending_review"
                            ? "Pending Review"
                            : "Not Clinically Reviewed"}
                      </span>
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {video.editorial_review_notes}
                  </p>
                </div>
              </div>

              {video.is_demo_data && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Demonstration Data Notice:</strong> This entry is
                    part of HealthTube&apos;s starter educational catalog. No
                    physician endorsement or clinical verification is claimed.
                  </p>
                </div>
              )}
            </div>

            {/* Educational Overview & Key Learning Takeaways */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-base font-bold text-navy-900">
                  Educational Summary
                </h2>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {video.detailed_summary}
                </p>
              </div>

              {video.key_takeaways.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-sm font-bold text-navy-900">
                    Key Learning Points
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {video.key_takeaways.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Mandatory Educational Disclaimer Callout */}
            <div className="rounded-2xl border border-navy-800 bg-navy-950 p-5 text-slate-200">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-medical-500 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p className="font-bold text-white text-sm">
                    Educational Information Disclaimer — Not Medical Advice
                  </p>
                  <p className="mt-1 text-slate-300">
                    This video and summary are presented solely for general
                    healthcare education. HealthTube does not diagnose medical
                    conditions, recommend personalized treatments, or prescribe
                    medications. Never disregard or delay professional medical
                    advice because of educational content viewed online.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Related Educational Videos */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-navy-900">
                  Related Educational Videos
                </h2>
                <Link
                  href={`/explore?category=${video.category_slug}`}
                  className="text-xs font-semibold text-medical-700 hover:underline"
                >
                  See topic
                </Link>
              </div>

              <div className="space-y-4">
                {relatedVideos.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/watch/${rel.id}`}
                    className="group flex gap-3 rounded-xl p-2 -mx-2 hover:bg-slate-50 transition-colors"
                  >
                    <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-navy-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://i.ytimg.com/vi/${rel.youtube_video_id}/hqdefault.jpg`}
                        alt={rel.title}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-navy-950/85 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        {rel.duration_label}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-navy-950/40 transition-opacity">
                        <Play className="h-5 w-5 text-white fill-current" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded bg-medical-50 px-1.5 py-0.5 text-[10px] font-semibold text-medical-700">
                        {rel.category_name}
                      </span>
                      <h3 className="mt-1 text-xs font-bold text-navy-900 group-hover:text-medical-700 line-clamp-2 leading-snug">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500 truncate">
                        {rel.source_organization}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Emergency Care Reminder */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Experiencing Acute Symptoms?</span>
              </div>
              <p className="mt-1.5 leading-relaxed text-amber-900/90">
                If you or someone near you has chest pain, difficulty breathing,
                sudden weakness, or another medical emergency, call your local
                emergency number immediately instead of watching educational
                videos.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
