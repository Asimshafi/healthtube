"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bookmark,
  Download,
  FolderPlus,
  History,
  Loader2,
  Lock,
  Trash2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface PatientBookmarkRow {
  id: string;
  entity_type: "disease" | "article" | "video";
  entity_id: string;
  entity_slug: string;
  entity_title: string;
  created_at: string;
}

export interface LearningCollectionRow {
  id: string;
  title: string;
  description: string;
  created_at: string;
}

export interface LearningHistoryRow {
  id: string;
  entity_type: "disease" | "article" | "video";
  entity_slug: string;
  entity_title: string;
  viewed_at: string;
  expires_at: string;
}

interface PatientLibraryClientProps {
  userId: string;
  userEmail: string | null;
  bookmarks: PatientBookmarkRow[];
  collections: LearningCollectionRow[];
  history: LearningHistoryRow[];
}

export function PatientLibraryClient({
  userId,
  userEmail,
  bookmarks,
  collections,
  history,
}: PatientLibraryClientProps) {
  const router = useRouter();
  const [collectionTitle, setCollectionTitle] = useState("");
  const [collectionDesc, setCollectionDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function getEntityHref(type: string, slug: string) {
    if (type === "disease") return `/diseases/${slug}`;
    if (type === "article") return `/education/${slug}`;
    return `/watch/${slug}`;
  }

  async function handleCreateCollection(e: React.FormEvent) {
    e.preventDefault();
    if (!collectionTitle.trim()) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setBusy(true);
    setNotice(null);
    try {
      const { error } = await supabase.from("ht_learning_collections").insert({
        user_id: userId,
        title: collectionTitle.trim(),
        description: collectionDesc.trim(),
      });
      if (error) throw error;
      setCollectionTitle("");
      setCollectionDesc("");
      setNotice("Created private learning collection.");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not create folder.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveBookmark(id: string) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("ht_patient_bookmarks").delete().eq("id", id);
    router.refresh();
  }

  async function handleClearHistory() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true);
    await supabase.rpc("ht_clear_my_learning_history");
    setBusy(false);
    setNotice("Your reading history has been permanently cleared.");
    router.refresh();
  }

  function handleExportPersonalData() {
    const payload = {
      exported_at: new Date().toISOString(),
      platform: "HealthTube Digital Health Library",
      account_email: userEmail,
      retention_policy:
        "Reading history auto-expires after 90 days; search queries are never stored.",
      bookmarks,
      learning_collections: collections,
      reading_history: history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `healthtube-personal-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handlePurgeAllPersonalData() {
    if (
      !window.confirm(
        "Permanently delete all your saved bookmarks, videos, collections, and reading history, and sign out?"
      )
    ) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setBusy(true);
    await Promise.all([
      supabase.from("ht_patient_bookmarks").delete().eq("user_id", userId),
      supabase.from("ht_saved_videos").delete().eq("user_id", userId),
      supabase.from("ht_learning_collections").delete().eq("user_id", userId),
      supabase.from("ht_learning_history").delete().eq("user_id", userId),
    ]);
    await supabase.auth.signOut();
    setBusy(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-10">
      {notice && (
        <div className="rounded-xl border border-medical-200 bg-medical-50 px-4 py-3 text-xs font-semibold text-medical-800">
          {notice}
        </div>
      )}

      {/* 1. Saved Disease Pages & Articles */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-clinical-700" />
          <h2 className="text-lg font-extrabold text-navy-950">
            Saved Disease Guides &amp; Patient Articles ({bookmarks.length})
          </h2>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-slate-500">
            Click <strong>Save Guide</strong> on any 15-section Disease Page or
            Patient Education Article to keep it here for offline/clinic
            reference.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="min-w-0">
                  <span className="rounded bg-clinical-100 px-2 py-0.5 text-[10px] font-bold uppercase text-clinical-800">
                    {bm.entity_type}
                  </span>
                  <Link
                    href={getEntityHref(bm.entity_type, bm.entity_slug)}
                    className="mt-1 block text-sm font-extrabold text-navy-950 hover:text-clinical-700 truncate"
                  >
                    {bm.entity_title}
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveBookmark(bm.id)}
                  title="Remove bookmark"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Private Family / Caregiver Learning Collections */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
        <div className="flex items-center gap-2">
          <FolderPlus className="h-5 w-5 text-medical-600" />
          <div>
            <h2 className="text-lg font-extrabold text-navy-950">
              Private Family &amp; Caregiver Learning Collections (
              {collections.length})
            </h2>
            <p className="text-xs text-slate-500">
              Organize study lists for yourself or a family member (private—no
              public social sharing or unmoderated comments).
            </p>
          </div>
        </div>

        <form
          onSubmit={handleCreateCollection}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            required
            value={collectionTitle}
            onChange={(e) => setCollectionTitle(e.target.value)}
            placeholder="Collection name (e.g., Mother's Blood Pressure & Salt Guide)"
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
          />
          <input
            type="text"
            value={collectionDesc}
            onChange={(e) => setCollectionDesc(e.target.value)}
            placeholder="Optional note for clinic visit..."
            className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-navy-950"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-clinical-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-clinical-600 cursor-pointer shrink-0"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Create Collection"
            )}
          </button>
        </form>

        {collections.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {collections.map((col) => (
              <div
                key={col.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-sm font-extrabold text-navy-950">
                  {col.title}
                </p>
                {col.description && (
                  <p className="mt-1 text-xs text-slate-600">
                    {col.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Private Reading History with 90-Day Auto-Retention & One-Click Wipe */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-clinical-700" />
            <div>
              <h2 className="text-lg font-extrabold text-navy-950">
                Recent Reading History ({history.length})
              </h2>
              <p className="text-xs text-slate-500">
                Visible strictly to your account via Supabase RLS • Auto-expires
                after 90 days.
              </p>
            </div>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-navy-900 hover:bg-slate-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Reading History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-500">No recent reading history.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {history.map((h) => (
              <div
                key={h.id}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <Link
                  href={getEntityHref(h.entity_type, h.entity_slug)}
                  className="font-bold text-clinical-700 hover:underline"
                >
                  {h.entity_title}
                </Link>
                <span className="text-slate-400">
                  Viewed {new Date(h.viewed_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Privacy & Data Sovereignty Self-Service (Export & Delete) */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
        <div className="flex items-center gap-2 text-navy-950">
          <Lock className="h-5 w-5 text-medical-600" />
          <h2 className="text-base font-extrabold">
            Privacy by Design: Data Export &amp; Deletion Controls
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
          HealthTube collects the minimum necessary account data (email and the
          items you choose to save). Private health searches are never stored or
          sold, and no medical records are collected. You can export a copy of
          your saved data or permanently purge all personal records at any time.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportPersonalData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-navy-950 hover:bg-slate-100 cursor-pointer"
          >
            <Download className="h-4 w-4 text-clinical-700" />
            Export My Personal Data (JSON)
          </button>
          <button
            type="button"
            onClick={handlePurgeAllPersonalData}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-800 hover:bg-red-100 cursor-pointer"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
            Delete All My Saved Data &amp; Sign Out
          </button>
        </div>
      </section>
    </div>
  );
}
