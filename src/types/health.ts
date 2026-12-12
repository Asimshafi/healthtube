export type CredentialVerificationStatus = "verified" | "unverified";

export type EditorialReviewStatus =
  | "editorially_reviewed"
  | "pending_review"
  | "not_reviewed";

export type PublicationStatus = "draft" | "under_review" | "published" | "archived";

export interface HealthCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  display_order: number;
}

export interface HealthVideo {
  id: string;
  slug: string;
  title: string;
  youtube_video_id: string;
  youtube_url: string;
  custom_thumbnail_url?: string | null;
  short_description: string;
  detailed_summary: string;
  key_takeaways: string[];
  creator_name: string;
  creator_role_label: string;
  source_organization: string;
  source_url: string;
  category_id: string;
  category_slug: string;
  category_name: string;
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
}

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "viewer" | "admin";
  created_at: string;
}
