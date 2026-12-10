import Link from "next/link";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  VideoOff,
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

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    filter?: string;
    trust?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const [params, { categories }, { videos: allPublished }, session] =
    await Promise.all([
      searchParams,
      getCategories(),
      getPublishedVideos(),
      getViewerSession(),
    ]);
  const query = (params.q ?? "").trim();
  const activeCategory = (params.category ?? "").trim();
  const activeSort = (params.sort ?? "featured").trim();
  const activeFilter = (params.filter ?? "").trim();
  const activeTrust = (params.trust ?? "all").trim();

  let videos = allPublished;

  // Category filter
  if (activeCategory) {
    videos = videos.filter((v) => v.category_slug === activeCategory);
  }

  // Featured shortcut filter
  if (activeFilter === "featured") {
    videos = videos.filter((v) => v.is_featured);
  }

  // Trust & Review filter
  if (activeTrust === "verified") {
    videos = videos.filter((v) => v.credential_status === "verified");
  } else if (activeTrust === "reviewed") {
    videos = videos.filter(
      (v) => v.editorial_review_status === "editorially_reviewed"
    );
  }

  // Search filter
  if (query) {
    const qLower = query.toLowerCase();
    videos = videos.filter(
      (v) =>
        v.title.toLowerCase().includes(qLower) ||
        v.short_description.toLowerCase().includes(qLower) ||
        v.detailed_summary.toLowerCase().includes(qLower) ||
        v.category_name.toLowerCase().includes(qLower) ||
        v.creator_name.toLowerCase().includes(qLower) ||
        v.source_organization.toLowerCase().includes(qLower)
    );
  }

  // Sorting
  videos = [...videos].sort((a, b) => {
    if (activeSort === "recent") {
      return (
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      );
    }
    if (activeSort === "trending") {
      if (a.is_trending !== b.is_trending) return a.is_trending ? -1 : 1;
      return (
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      );
    }
    // Default: featured first, then trending, then newest
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    if (a.is_trending !== b.is_trending) return a.is_trending ? -1 : 1;
    return (
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  });

  const selectedCategoryObj = categories.find(
    (c) => c.slug === activeCategory
  );

  const buildFilterHref = (overrides: Record<string, string | undefined>) => {
    const nextParams = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: query || undefined,
      category: activeCategory || undefined,
      sort: activeSort !== "featured" ? activeSort : undefined,
      filter: activeFilter || undefined,
      trust: activeTrust !== "all" ? activeTrust : undefined,
      ...overrides,
    };
    Object.entries(merged).forEach(([key, val]) => {
      if (val) nextParams.set(key, val);
    });
    const qs = nextParams.toString();
    return qs ? `/explore?${qs}` : "/explore";
  };

  const hasActiveFilters =
    Boolean(query) ||
    Boolean(activeCategory) ||
    Boolean(activeFilter) ||
    activeTrust !== "all" ||
    activeSort !== "featured";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar
        defaultQuery={query}
        userEmail={session.email}
        isAdmin={session.profile?.role === "admin"}
      />

      <main className="flex-1">
        {/* Discovery Header */}
        <section className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-medical-700">
                  Healthcare Video Discovery
                </span>
                <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">
                  {selectedCategoryObj
                    ? `${selectedCategoryObj.name} Education`
                    : query
                      ? `Search Results for "${query}"`
                      : "Explore Curated Healthcare Videos"}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
                  {selectedCategoryObj
                    ? selectedCategoryObj.description
                    : "Filter by medical topic, search symptoms or preventive practices, and inspect creator verification and editorial review status."}
                </p>
              </div>

              {/* Search within Discovery */}
              <form
                action="/explore"
                method="GET"
                className="w-full lg:max-w-md"
              >
                {activeCategory && (
                  <input
                    type="hidden"
                    name="category"
                    value={activeCategory}
                  />
                )}
                {activeSort !== "featured" && (
                  <input type="hidden" name="sort" value={activeSort} />
                )}
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="search"
                    name="q"
                    defaultValue={query}
                    placeholder="Refine topic, condition, or organization..."
                    aria-label="Filter healthcare videos by keyword"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-24 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-medical-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-medical-600 transition-colors cursor-pointer"
                  >
                    Filter
                  </button>
                </div>
              </form>
            </div>

            {/* Horizontal Category Pills */}
            <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <Link
                href={buildFilterHref({ category: undefined })}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  !activeCategory
                    ? "bg-navy-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Topics
              </Link>
              {categories.map((cat) => {
                const isSelected = activeCategory === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={buildFilterHref({
                      category: isSelected ? undefined : cat.slug,
                    })}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-medical-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-medical-50 hover:text-medical-700"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </div>

            {/* Sort & Trust Filter Controls */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Sort:
                </span>
                {[
                  { key: "featured", label: "Featured First" },
                  { key: "trending", label: "Trending" },
                  { key: "recent", label: "Recently Added" },
                ].map((opt) => (
                  <Link
                    key={opt.key}
                    href={buildFilterHref({
                      sort: opt.key === "featured" ? undefined : opt.key,
                    })}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                      activeSort === opt.key
                        ? "bg-navy-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}

                <span className="ml-2 inline-flex items-center gap-1 font-semibold text-slate-500">
                  <Filter className="h-3.5 w-3.5" />
                  Trust Status:
                </span>
                {[
                  { key: "all", label: "All Published" },
                  { key: "verified", label: "Verified Credentials" },
                  { key: "reviewed", label: "Editorially Reviewed" },
                ].map((opt) => (
                  <Link
                    key={opt.key}
                    href={buildFilterHref({
                      trust: opt.key === "all" ? undefined : opt.key,
                    })}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                      activeTrust === opt.key
                        ? "bg-medical-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="font-semibold text-slate-600">
                  Showing {videos.length}{" "}
                  {videos.length === 1 ? "video" : "videos"}
                </span>
                {hasActiveFilters && (
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Results Grid */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  featured={video.is_featured}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <VideoOff className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy-900">
                No matching educational videos found
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {activeTrust !== "all"
                  ? "Demonstration catalog entries never falsely claim verified doctor credentials or formal clinical review until verified by an administrator in the Curation Studio."
                  : "Try broadening your search terms or clearing the active topic filter."}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href="/explore"
                  className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
                >
                  Show All Published Videos
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
