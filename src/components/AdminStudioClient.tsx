"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  ImagePlus,
  Loader2,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  CredentialVerificationStatus,
  EditorialReviewStatus,
  HealthCategory,
  HealthVideo,
  PublicationStatus,
} from "@/types/health";
import { TrustBadges } from "./TrustBadges";

interface AdminStudioClientProps {
  categories: HealthCategory[];
  initialVideos: HealthVideo[];
  adminUserId: string;
}

function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "").slice(0, 11);
    }
    const vParam = url.searchParams.get("v");
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && /^[a-zA-Z0-9_-]{11}$/.test(last)) return last;
  } catch {
    // ignore URL parse error
  }
  return "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function AdminStudioClient({
  categories,
  initialVideos,
  adminUserId,
}: AdminStudioClientProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [youtubeInput, setYoutubeInput] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [creatorName, setCreatorName] = useState("");
  const [creatorRoleLabel, setCreatorRoleLabel] = useState("");
  const [sourceOrganization, setSourceOrganization] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [durationLabel, setDurationLabel] = useState("5:30");
  const [shortDescription, setShortDescription] = useState("");
  const [detailedSummary, setDetailedSummary] = useState("");
  const [takeawaysText, setTakeawaysText] = useState("");
  const [credentialStatus, setCredentialStatus] =
    useState<CredentialVerificationStatus>("unverified");
  const [credentialNotes, setCredentialNotes] = useState("");
  const [editorialStatus, setEditorialStatus] =
    useState<EditorialReviewStatus>("pending_review");
  const [editorialNotes, setEditorialNotes] = useState("");
  const [publicationStatus, setPublicationStatus] =
    useState<PublicationStatus>("under_review");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setYoutubeInput("");
    setCategoryId(categories[0]?.id ?? "");
    setCreatorName("");
    setCreatorRoleLabel("");
    setSourceOrganization("");
    setSourceUrl("");
    setDurationLabel("5:30");
    setShortDescription("");
    setDetailedSummary("");
    setTakeawaysText("");
    setCredentialStatus("unverified");
    setCredentialNotes("");
    setEditorialStatus("pending_review");
    setEditorialNotes("");
    setPublicationStatus("under_review");
    setIsFeatured(false);
    setIsTrending(false);
    setThumbnailFile(null);
  }

  function populateForEdit(video: HealthVideo) {
    setEditingId(video.id);
    setTitle(video.title);
    setYoutubeInput(video.youtube_url || video.youtube_video_id);
    setCategoryId(video.category_id);
    setCreatorName(video.creator_name);
    setCreatorRoleLabel(video.creator_role_label);
    setSourceOrganization(video.source_organization);
    setSourceUrl(video.source_url);
    setDurationLabel(video.duration_label);
    setShortDescription(video.short_description);
    setDetailedSummary(video.detailed_summary);
    setTakeawaysText(video.key_takeaways.join("\n"));
    setCredentialStatus(video.credential_status);
    setCredentialNotes(video.credential_notes);
    setEditorialStatus(video.editorial_review_status);
    setEditorialNotes(video.editorial_review_notes);
    setPublicationStatus(video.status);
    setIsFeatured(video.is_featured);
    setIsTrending(video.is_trending);
    setErrorMsg(null);
    setSuccessMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveVideo(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const ytId = extractYouTubeId(youtubeInput);
    if (!ytId) {
      setErrorMsg(
        "Please enter a valid YouTube URL (e.g. https://www.youtube.com/watch?v=Txqe_CAD43c) or 11-character YouTube video ID."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase client is not configured.");
      return;
    }

    setSaving(true);
    try {
      let customThumbnailUrl: string | undefined;

      // Optional Supabase Storage upload for custom editorial thumbnail
      if (thumbnailFile) {
        const ext = thumbnailFile.name.split(".").pop() || "jpg";
        const filePath = `${ytId}-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("ht-video-thumbnails")
          .upload(filePath, thumbnailFile, { upsert: true });
        if (uploadErr) throw uploadErr;

        const { data: pubUrl } = supabase.storage
          .from("ht-video-thumbnails")
          .getPublicUrl(filePath);
        customThumbnailUrl = pubUrl.publicUrl;
      }

      const fullYtUrl = `https://www.youtube.com/watch?v=${ytId}`;
      const takeaways = takeawaysText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        title: title.trim(),
        youtube_video_id: ytId,
        youtube_url: fullYtUrl,
        category_id: categoryId,
        creator_name: creatorName.trim(),
        creator_role_label: creatorRoleLabel.trim(),
        source_organization: sourceOrganization.trim(),
        source_url: sourceUrl.trim() || fullYtUrl,
        duration_label: durationLabel.trim() || "5:00",
        short_description: shortDescription.trim(),
        detailed_summary: detailedSummary.trim() || shortDescription.trim(),
        key_takeaways: takeaways,
        credential_status: credentialStatus,
        credential_notes:
          credentialNotes.trim() ||
          (credentialStatus === "verified"
            ? "Creator institutional/professional identity verified by HealthTube administrator."
            : "Creator credentials have not been independently verified."),
        editorial_review_status: editorialStatus,
        editorial_review_notes:
          editorialNotes.trim() ||
          (editorialStatus === "editorially_reviewed"
            ? "Editorial scope and source attribution reviewed by HealthTube curator."
            : "Pending editorial review."),
        reviewed_by:
          editorialStatus === "editorially_reviewed" ? adminUserId : null,
        reviewed_at:
          editorialStatus === "editorially_reviewed"
            ? new Date().toISOString()
            : null,
        status: publicationStatus,
        is_featured: isFeatured,
        is_trending: isTrending,
        is_demo_data: false,
      };

      if (customThumbnailUrl) {
        payload.custom_thumbnail_url = customThumbnailUrl;
      }

      if (editingId) {
        const { error } = await supabase
          .from("ht_videos")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
        setSuccessMsg("Educational video updated via Supabase RLS.");
      } else {
        payload.slug = `${slugify(title)}-${ytId.slice(0, 5).toLowerCase()}`;
        payload.created_by = adminUserId;
        payload.published_at = new Date().toISOString();

        const { error } = await supabase.from("ht_videos").insert(payload);
        if (error) throw error;
        setSuccessMsg("New educational video added to HealthTube catalog.");
      }

      resetForm();
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to save video. Ensure your profile has role = 'admin'."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatusChange(
    videoId: string,
    nextStatus: PublicationStatus
  ) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase
      .from("ht_videos")
      .update({
        status: nextStatus,
        published_at:
          nextStatus === "published" ? new Date().toISOString() : undefined,
      })
      .eq("id", videoId);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccessMsg(`Updated publication status to "${nextStatus}".`);
      router.refresh();
    }
  }

  async function handleDeleteVideo(videoId: string, videoTitle: string) {
    if (!window.confirm(`Delete "${videoTitle}" from HealthTube catalog?`)) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase.from("ht_videos").delete().eq("id", videoId);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccessMsg("Video removed from catalog.");
      router.refresh();
    }
  }

  return (
    <div className="space-y-10">
      {/* Add / Edit Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-700">
              {editingId ? "Editing Catalog Entry" : "New Curation Submission"}
            </span>
            <h2 className="text-xl font-extrabold text-navy-900 mt-0.5">
              {editingId
                ? "Edit, Review & Publish Educational Video"
                : "Add Educational Healthcare Video"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-medical-100 bg-medical-50 p-3.5 text-xs text-medical-700">
            <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveVideo} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Video Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Understanding Type 2 Diabetes Prevention"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                YouTube URL or 11-Character Video ID *
              </label>
              <input
                type="text"
                required
                value={youtubeInput}
                onChange={(e) => setYoutubeInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=Txqe_CAD43c"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Health Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Duration Label
              </label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="e.g. 6:15"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Creator / Educator Name *
              </label>
              <input
                type="text"
                required
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                placeholder="Do not invent doctor titles — enter exact source creator"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Creator Role / Channel Type
              </label>
              <input
                type="text"
                value={creatorRoleLabel}
                onChange={(e) => setCreatorRoleLabel(e.target.value)}
                placeholder="e.g. Academic Medical Center Channel"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Source Organization *
              </label>
              <input
                type="text"
                required
                value={sourceOrganization}
                onChange={(e) => setSourceOrganization(e.target.value)}
                placeholder="e.g. World Health Organization / Mayo Clinic"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Primary Source Reference URL
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="Defaults to original YouTube URL"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">
              Short Educational Description *
            </label>
            <textarea
              rows={2}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise 1–2 sentence summary shown on discovery cards..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Detailed Educational Summary
              </label>
              <textarea
                rows={3}
                value={detailedSummary}
                onChange={(e) => setDetailedSummary(e.target.value)}
                placeholder="Expanded context for the watch page..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">
                Key Learning Takeaways (one per line)
              </label>
              <textarea
                rows={3}
                value={takeawaysText}
                onChange={(e) => setTakeawaysText(e.target.value)}
                placeholder={"First learning takeaway\nSecond learning takeaway"}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Trust & Safety Controls: Separate Credential Verification vs Editorial Review */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
              Trust &amp; Safety Governance (Never Invent Credentials)
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-navy-900 mb-1">
                  <BadgeCheck className="h-3.5 w-3.5 text-medical-600" />
                  1. Creator Credential Status
                </label>
                <select
                  value={credentialStatus}
                  onChange={(e) =>
                    setCredentialStatus(
                      e.target.value as CredentialVerificationStatus
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
                >
                  <option value="unverified">
                    Unverified (Default — No Verified Proof on File)
                  </option>
                  <option value="verified">
                    Verified (Official Channel / Credentials Confirmed)
                  </option>
                </select>
                <input
                  type="text"
                  value={credentialNotes}
                  onChange={(e) => setCredentialNotes(e.target.value)}
                  placeholder="Verification basis / audit note..."
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-navy-900 mb-1">
                  <ClipboardCheck className="h-3.5 w-3.5 text-sky-700" />
                  2. Editorial Medical Review (Distinct)
                </label>
                <select
                  value={editorialStatus}
                  onChange={(e) =>
                    setEditorialStatus(e.target.value as EditorialReviewStatus)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
                >
                  <option value="pending_review">Pending Editorial Review</option>
                  <option value="not_reviewed">Not Clinically Reviewed</option>
                  <option value="editorially_reviewed">
                    Editorially Reviewed (Scope &amp; Attribution Checked)
                  </option>
                </select>
                <input
                  type="text"
                  value={editorialNotes}
                  onChange={(e) => setEditorialNotes(e.target.value)}
                  placeholder="Editorial scope note..."
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-navy-900 mb-1">
                  Publication Status (RLS Gate)
                </label>
                <select
                  value={publicationStatus}
                  onChange={(e) =>
                    setPublicationStatus(e.target.value as PublicationStatus)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
                >
                  <option value="draft">Draft (Hidden from Public)</option>
                  <option value="under_review">
                    Under Review (Hidden from Public)
                  </option>
                  <option value="published">
                    Published (Public via RLS Policy)
                  </option>
                  <option value="archived">Archived (Hidden from Public)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-navy-900 mb-1">
                  <ImagePlus className="h-3.5 w-3.5 text-medical-600" />
                  Custom Thumbnail (Supabase Storage)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setThumbnailFile(e.target.files?.[0] ?? null)
                  }
                  className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-navy-900 file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </div>

              <div className="flex items-center gap-5 pt-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded border-slate-300 text-medical-600"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTrending}
                    onChange={(e) => setIsTrending(e.target.checked)}
                    className="rounded border-slate-300 text-medical-600"
                  />
                  Trending
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-medical-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-medical-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              <span>
                {editingId ? "Save Changes" : "Save Educational Video"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Catalog Review Queue & Published Management Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-extrabold text-navy-900">
          Catalog &amp; Editorial Review Queue ({initialVideos.length})
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 mb-5">
          Only items with <code>status = &apos;published&apos;</code> are
          readable by the public under PostgreSQL Row Level Security.
        </p>

        <div className="divide-y divide-slate-100">
          {initialVideos.map((vid) => (
            <div
              key={vid.id}
              className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      vid.status === "published"
                        ? "bg-medical-100 text-medical-700"
                        : vid.status === "under_review"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {vid.status}
                  </span>
                  <span className="text-xs font-semibold text-medical-700">
                    {vid.category_name}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500">
                    {vid.source_organization}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-navy-900">{vid.title}</h3>

                <TrustBadges
                  credentialStatus={vid.credential_status}
                  editorialStatus={vid.editorial_review_status}
                  isDemoData={vid.is_demo_data}
                  compact
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/watch/${vid.id}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Preview</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => populateForEdit(vid)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit / Review
                </button>
                {vid.status !== "published" ? (
                  <button
                    type="button"
                    onClick={() => handleQuickStatusChange(vid.id, "published")}
                    className="rounded-lg bg-medical-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-medical-700 cursor-pointer"
                  >
                    Publish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickStatusChange(vid.id, "under_review")
                    }
                    className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 cursor-pointer"
                  >
                    Move to Review
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteVideo(vid.id, vid.title)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
