import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  ClipboardCheck,
  Clock,
  Flame,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  getCategories,
  getPublishedVideos,
  getViewerSession,
} from "@/lib/supabase/repository";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import { CategoryGrid } from "@/components/CategoryGrid";

export default async function HomePage() {
  const [{ categories }, { videos: publishedVideos }, session] =
    await Promise.all([
      getCategories(),
      getPublishedVideos(),
      getViewerSession(),
    ]);

  const featuredVideos = publishedVideos.filter((v) => v.is_featured).slice(0, 3);
  const trendingVideos = publishedVideos.filter((v) => v.is_trending).slice(0, 4);
  const recentVideos = [...publishedVideos]
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    )
    .slice(0, 4);

  const videoCountsBySlug = publishedVideos.reduce<Record<string, number>>(
    (acc, video) => {
      acc[video.category_slug] = (acc[video.category_slug] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar
        userEmail={session.email}
        isAdmin={session.profile?.role === "admin"}
      />

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="relative overflow-hidden bg-navy-950 text-white border-b border-navy-800">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-navy-900 border border-navy-700 px-3.5 py-1.5 text-xs font-semibold text-medical-500">
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  <span>Curated Healthcare Video Discovery • Mate Technologies</span>
                </div>

                <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
                  Discover structured, transparent{" "}
                  <span className="text-medical-500">
                    healthcare education
                  </span>{" "}
                  videos.
                </h1>

                <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                  Built for patients, medical students, and families seeking
                  clear explanations of diseases, symptoms, prevention, and
                  healthy living — with transparent source and review status on
                  every video.
                </p>

                {/* Hero Search Bar */}
                <form
                  action="/explore"
                  method="GET"
                  className="mt-7 max-w-xl"
                >
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" />
                    <input
                      type="search"
                      name="q"
                      placeholder="Search e.g. hypertension, diabetes, hands-only CPR, sleep..."
                      aria-label="Search HealthTube catalog"
                      className="w-full rounded-2xl border border-navy-700 bg-navy-900/90 pl-12 pr-32 py-3.5 text-sm sm:text-base text-white placeholder:text-slate-400 focus:border-medical-500 focus:outline-none focus:ring-2 focus:ring-medical-500/30"
                    />
                    <button
                      type="submit"
                      className="absolute right-2 rounded-xl bg-medical-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-medical-500 transition-colors cursor-pointer"
                    >
                      Find Videos
                    </button>
                  </div>
                </form>

                {/* Quick Topic Pills */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400 font-medium">
                    Common topics:
                  </span>
                  {[
                    { label: "Diabetes", slug: "diabetes" },
                    { label: "Hypertension", slug: "hypertension" },
                    { label: "Heart Disease", slug: "heart-disease" },
                    { label: "First Aid & CPR", slug: "first-aid" },
                    { label: "Mental Health", slug: "mental-health" },
                  ].map((pill) => (
                    <Link
                      key={pill.slug}
                      href={`/explore?category=${pill.slug}`}
                      className="rounded-full bg-navy-900 border border-navy-700 px-3 py-1 font-medium text-slate-200 hover:border-medical-500 hover:text-medical-500 transition-colors"
                    >
                      {pill.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Trust & Safety Transparency Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-navy-800 bg-navy-900/80 p-6 shadow-lg">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-medical-500">
                    How HealthTube Labels Trust &amp; Safety
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    We separate creator identity verification from video-level
                    editorial review — and never fabricate doctor endorsements.
                  </p>

                  <div className="mt-5 space-y-3.5">
                    <div className="flex items-start gap-3 rounded-xl bg-navy-950/70 border border-navy-800 p-3.5">
                      <BadgeCheck className="h-5 w-5 text-medical-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-white">
                          1. Creator Credential Verification
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                          Indicates whether HealthTube administrators have
                          verified the creator or institution&apos;s official
                          professional identity.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-navy-950/70 border border-navy-800 p-3.5">
                      <ClipboardCheck className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-white">
                          2. Editorial Medical Review (Distinct)
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                          Tracked independently for each individual video to
                          show whether editorial scope and source attribution
                          have been reviewed.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-navy-950/70 border border-navy-800 p-3.5">
                      <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-white">
                          3. Educational Only — Never Diagnostic
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                          Demonstration dataset entries are clearly tagged{" "}
                          <span className="text-amber-300 font-semibold">
                            Demo Sample
                          </span>{" "}
                          without claiming clinical verification.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Health Videos */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-medical-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Editorial Spotlight</span>
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                Featured Health Videos
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Foundational explanations on high-burden chronic conditions.
              </p>
            </div>
            <Link
              href="/explore?filter=featured"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-medical-700 hover:text-navy-900 transition-colors"
            >
              <span>View all featured</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredVideos.map((video) => (
              <VideoCard key={video.id} video={video} featured />
            ))}
          </div>
        </section>

        {/* 10 Disease & Health Categories */}
        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-medical-700">
                Structured Medical Topics
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                Browse by Health Category
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Explore curated educational videos across 10 core healthcare and
                preventive medicine domains.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-medical-700 hover:text-navy-900 transition-colors"
            >
              <span>Open full catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <CategoryGrid
            categories={categories}
            videoCountsBySlug={videoCountsBySlug}
          />
        </section>

        {/* Trending Educational Videos */}
        <section className="bg-white border-y border-slate-200 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-medical-700">
                  <Flame className="h-3.5 w-3.5" />
                  <span>High Engagement Topics</span>
                </div>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                  Trending Educational Videos
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Widely studied lessons on cardiometabolic health, emergency
                  CPR, mental health, and nutrition.
                </p>
              </div>
              <Link
                href="/explore?sort=trending"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-medical-700 hover:text-navy-900 transition-colors"
              >
                <span>Browse trending</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trendingVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        </section>

        {/* Recently Added Videos */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-medical-700">
                <Clock className="h-3.5 w-3.5" />
                <span>Latest Additions</span>
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                Recently Added Videos
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Newly indexed healthcare lessons across preventive medicine,
                pediatrics, maternal health, and immunology.
              </p>
            </div>
            <Link
              href="/explore?sort=recent"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-medical-700 hover:text-navy-900 transition-colors"
            >
              <span>See all recent</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
