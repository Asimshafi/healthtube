import { NextResponse } from "next/server";
import {
  getCategories,
  getPublishedVideos,
} from "@/lib/supabase/repository";
import {
  getPatientArticles,
  getPublishedDiseases,
  getTrustedSources,
} from "@/lib/supabase/clinical-repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const [
    { categories, fromSupabase: categoriesFromDb },
    { videos, fromSupabase: videosFromDb },
    diseases,
    sources,
    articles,
  ] = await Promise.all([
    getCategories(),
    getPublishedVideos(),
    getPublishedDiseases(),
    getTrustedSources(),
    getPatientArticles(),
  ]);

  return NextResponse.json({
    ok: true,
    platform: "HealthTube Digital Health Information Platform",
    company: "Mate Technologies",
    supabaseConfigured: isSupabaseConfigured(),
    dataSource:
      videosFromDb && categoriesFromDb
        ? "supabase_postgresql_rls"
        : "curated_demo_fallback",
    modules: {
      diseasesCount: diseases.length,
      trustedSourcesCount: sources.length,
      patientArticlesCount: articles.length,
      videoCategoriesCount: categories.length,
      publishedVideosCount: videos.length,
    },
    categoriesCount: categories.length,
    publishedVideosCount: videos.length,
    timestamp: new Date().toISOString(),
  });
}
