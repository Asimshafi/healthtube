import type {
  CredentialVerificationStatus,
  EditorialReviewStatus,
  HealthCategory,
  HealthVideo,
  PublicationStatus,
  UserProfile,
} from "@/types/health";
import { DEMO_CATEGORIES, DEMO_VIDEOS } from "@/data/demo-health-data";
import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";

interface RawCategoryJoin {
  id: string;
  slug: string;
  name: string;
}

interface RawVideoRow {
  id: string;
  slug: string;
  title: string;
  youtube_video_id: string;
  youtube_url: string;
  custom_thumbnail_url: string | null;
  short_description: string;
  detailed_summary: string;
  key_takeaways: string[] | null;
  creator_name: string;
  creator_role_label: string;
  source_organization: string;
  source_url: string;
  category_id: string;
  duration_label: string;
  credential_status: CredentialVerificationStatus;
  credential_notes: string;
  editorial_review_status: EditorialReviewStatus;
  editorial_review_notes: string;
  reviewed_at: string | null;
  status: PublicationStatus;
  is_featured: boolean;
  is_trending: boolean;
  is_demo_data: boolean;
  medical_specialty?: string;
  language_code?: string;
  video_module_category?: string;
  disease_id?: string | null;
  is_source_verified?: boolean;
  is_clinically_reviewed?: boolean;
  published_at: string;
  created_at: string;
  ht_categories?: RawCategoryJoin | RawCategoryJoin[] | null;
}

function mapVideoRow(
  row: RawVideoRow,
  categoriesFallback: HealthCategory[]
): HealthVideo & { custom_thumbnail_url?: string | null } {
  const joinedCat = Array.isArray(row.ht_categories)
    ? row.ht_categories[0]
    : row.ht_categories;
  const matchedFallback = categoriesFallback.find(
    (c) => c.id === row.category_id
  );

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    youtube_video_id: row.youtube_video_id,
    youtube_url: row.youtube_url,
    custom_thumbnail_url: row.custom_thumbnail_url,
    short_description: row.short_description,
    detailed_summary: row.detailed_summary || row.short_description,
    key_takeaways: Array.isArray(row.key_takeaways) ? row.key_takeaways : [],
    creator_name: row.creator_name,
    creator_role_label: row.creator_role_label || "Educational Content Creator",
    source_organization: row.source_organization,
    source_url: row.source_url,
    category_id: row.category_id,
    category_slug: joinedCat?.slug ?? matchedFallback?.slug ?? "preventive-medicine",
    category_name: joinedCat?.name ?? matchedFallback?.name ?? "General Health",
    duration_label: row.duration_label || "5:00",
    credential_status: row.credential_status,
    credential_notes: row.credential_notes,
    editorial_review_status: row.editorial_review_status,
    editorial_review_notes: row.editorial_review_notes,
    reviewed_at: row.reviewed_at,
    status: row.status,
    is_featured: row.is_featured,
    is_trending: row.is_trending,
    is_demo_data: row.is_demo_data,
    medical_specialty: row.medical_specialty ?? "general-medicine",
    language_code: row.language_code ?? "en",
    video_module_category: row.video_module_category ?? "diseases_and_conditions",
    disease_id: row.disease_id ?? null,
    is_source_verified: row.is_source_verified ?? false,
    is_clinically_reviewed: row.is_clinically_reviewed ?? false,
    published_at: row.published_at,
    created_at: row.created_at,
  };
}

export async function getViewerSession(): Promise<{
  configured: boolean;
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
}> {
  if (!isSupabaseConfigured()) {
    return { configured: false, userId: null, email: null, profile: null };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { configured: false, userId: null, email: null, profile: null };
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { configured: true, userId: null, email: null, profile: null };
    }

    const { data: profileRow } = await supabase
      .from("ht_profiles")
      .select("id, email, full_name, role, created_at")
      .eq("id", user.id)
      .maybeSingle();

    const profile: UserProfile = profileRow
      ? {
          id: profileRow.id,
          email: profileRow.email ?? user.email ?? null,
          full_name: profileRow.full_name ?? null,
          role: profileRow.role === "admin" ? "admin" : "viewer",
          created_at: profileRow.created_at,
        }
      : {
          id: user.id,
          email: user.email ?? null,
          full_name: null,
          role: "viewer",
          created_at: new Date().toISOString(),
        };

    return {
      configured: true,
      userId: user.id,
      email: user.email ?? null,
      profile,
    };
  } catch {
    return { configured: true, userId: null, email: null, profile: null };
  }
}

export async function getCategories(): Promise<{
  categories: HealthCategory[];
  fromSupabase: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { categories: DEMO_CATEGORIES, fromSupabase: false };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { categories: DEMO_CATEGORIES, fromSupabase: false };
    }

    const { data, error } = await supabase
      .from("ht_categories")
      .select("id, slug, name, description, icon_name, display_order")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { categories: DEMO_CATEGORIES, fromSupabase: false };
    }

    return { categories: data as HealthCategory[], fromSupabase: true };
  } catch {
    return { categories: DEMO_CATEGORIES, fromSupabase: false };
  }
}

export async function getPublishedVideos(): Promise<{
  videos: HealthVideo[];
  fromSupabase: boolean;
}> {
  const { categories } = await getCategories();

  if (!isSupabaseConfigured()) {
    return {
      videos: DEMO_VIDEOS.filter((v) => v.status === "published"),
      fromSupabase: false,
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        videos: DEMO_VIDEOS.filter((v) => v.status === "published"),
        fromSupabase: false,
      };
    }

    const { data, error } = await supabase
      .from("ht_videos")
      .select(
        `
        id, slug, title, youtube_video_id, youtube_url, custom_thumbnail_url,
        short_description, detailed_summary, key_takeaways,
        creator_name, creator_role_label, source_organization, source_url,
        category_id, duration_label,
        credential_status, credential_notes,
        editorial_review_status, editorial_review_notes, reviewed_at,
        status, is_featured, is_trending, is_demo_data,
        medical_specialty, language_code, video_module_category, disease_id, is_source_verified, is_clinically_reviewed,
        published_at, created_at,
        ht_categories ( id, slug, name )
      `
      )
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return {
        videos: DEMO_VIDEOS.filter((v) => v.status === "published"),
        fromSupabase: false,
      };
    }

    const mapped = (data as unknown as RawVideoRow[]).map((row) =>
      mapVideoRow(row, categories)
    );
    return { videos: mapped, fromSupabase: true };
  } catch {
    return {
      videos: DEMO_VIDEOS.filter((v) => v.status === "published"),
      fromSupabase: false,
    };
  }
}

export async function getVideoByIdOrSlug(
  idOrSlug: string
): Promise<HealthVideo | null> {
  const { videos } = await getPublishedVideos();
  const match = videos.find(
    (v) => v.id === idOrSlug || v.slug === idOrSlug
  );
  if (match) return match;

  // Also check if admin is viewing an unpublished draft directly via Supabase RLS
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { categories } = await getCategories();
        const isUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            idOrSlug
          );
        const query = supabase
          .from("ht_videos")
          .select(
            `
            id, slug, title, youtube_video_id, youtube_url, custom_thumbnail_url,
            short_description, detailed_summary, key_takeaways,
            creator_name, creator_role_label, source_organization, source_url,
            category_id, duration_label,
            credential_status, credential_notes,
            editorial_review_status, editorial_review_notes, reviewed_at,
            status, is_featured, is_trending, is_demo_data,
            published_at, created_at,
            ht_categories ( id, slug, name )
          `
          );

        const { data } = await (isUuid
          ? query.eq("id", idOrSlug)
          : query.eq("slug", idOrSlug)
        ).maybeSingle();

        if (data) {
          return mapVideoRow(data as unknown as RawVideoRow, categories);
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function isVideoSavedByUser(
  userId: string | null,
  videoId: string
): Promise<boolean> {
  if (!userId || !isSupabaseConfigured()) return false;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      videoId
    );
  if (!isUuid) return false;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return false;
    const { data } = await supabase
      .from("ht_saved_videos")
      .select("id")
      .eq("user_id", userId)
      .eq("video_id", videoId)
      .maybeSingle();
    return Boolean(data);
  } catch {
    return false;
  }
}

export async function getUserSavedVideos(
  userId: string
): Promise<HealthVideo[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { categories } = await getCategories();

    const { data, error } = await supabase
      .from("ht_saved_videos")
      .select(
        `
        id,
        created_at,
        ht_videos (
          id, slug, title, youtube_video_id, youtube_url, custom_thumbnail_url,
          short_description, detailed_summary, key_takeaways,
          creator_name, creator_role_label, source_organization, source_url,
          category_id, duration_label,
          credential_status, credential_notes,
          editorial_review_status, editorial_review_notes, reviewed_at,
          status, is_featured, is_trending, is_demo_data,
          published_at, created_at,
          ht_categories ( id, slug, name )
        )
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];

    const results: HealthVideo[] = [];
    for (const item of data as unknown as Array<{
      ht_videos: RawVideoRow | RawVideoRow[] | null;
    }>) {
      const rawVid = Array.isArray(item.ht_videos)
        ? item.ht_videos[0]
        : item.ht_videos;
      if (rawVid) {
        results.push(mapVideoRow(rawVid, categories));
      }
    }
    return results;
  } catch {
    return [];
  }
}

export async function getAdminVideos(): Promise<HealthVideo[]> {
  if (!isSupabaseConfigured()) return DEMO_VIDEOS;

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { categories } = await getCategories();

    const { data, error } = await supabase
      .from("ht_videos")
      .select(
        `
        id, slug, title, youtube_video_id, youtube_url, custom_thumbnail_url,
        short_description, detailed_summary, key_takeaways,
        creator_name, creator_role_label, source_organization, source_url,
        category_id, duration_label,
        credential_status, credential_notes,
        editorial_review_status, editorial_review_notes, reviewed_at,
        status, is_featured, is_trending, is_demo_data,
        medical_specialty, language_code, video_module_category, disease_id, is_source_verified, is_clinically_reviewed,
        published_at, created_at,
        ht_categories ( id, slug, name )
      `
      )
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return (data as unknown as RawVideoRow[]).map((row) =>
      mapVideoRow(row, categories)
    );
  } catch {
    return [];
  }
}
