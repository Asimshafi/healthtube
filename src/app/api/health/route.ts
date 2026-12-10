import { NextResponse } from "next/server";
import {
  getCategories,
  getPublishedVideos,
} from "@/lib/supabase/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const [{ categories, fromSupabase: categoriesFromDb }, { videos, fromSupabase: videosFromDb }] =
    await Promise.all([getCategories(), getPublishedVideos()]);

  return NextResponse.json({
    ok: true,
    platform: "HealthTube",
    company: "Mate Technologies",
    supabaseConfigured: isSupabaseConfigured(),
    dataSource: videosFromDb && categoriesFromDb ? "supabase_postgresql_rls" : "curated_demo_fallback",
    categoriesCount: categories.length,
    publishedVideosCount: videos.length,
    timestamp: new Date().toISOString(),
  });
}
