"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface BookmarkEntityButtonProps {
  entityType: "disease" | "article" | "video";
  entityId: string;
  entitySlug: string;
  entityTitle: string;
  userId: string | null;
  initialBookmarked: boolean;
}

export function BookmarkEntityButton({
  entityType,
  entityId,
  entitySlug,
  entityTitle,
  userId,
  initialBookmarked,
}: BookmarkEntityButtonProps) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (!userId) {
      const nextUrl =
        entityType === "disease"
          ? `/diseases/${entitySlug}`
          : entityType === "article"
            ? `/education/${entitySlug}`
            : `/watch/${entityId}`;
      router.push(`/auth?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    try {
      if (bookmarked) {
        await supabase
          .from("ht_patient_bookmarks")
          .delete()
          .eq("user_id", userId)
          .eq("entity_type", entityType)
          .eq("entity_id", entityId);
        setBookmarked(false);
      } else {
        await supabase.from("ht_patient_bookmarks").insert({
          user_id: userId,
          entity_type: entityType,
          entity_id: entityId,
          entity_slug: entitySlug,
          entity_title: entityTitle,
        });
        setBookmarked(true);
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={`no-print inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
        bookmarked
          ? "bg-medical-600 text-white hover:bg-medical-700"
          : "border border-slate-300 bg-white text-navy-900 hover:border-clinical-600 hover:text-clinical-700"
      }`}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : bookmarked ? (
        <BookmarkCheck className="h-3.5 w-3.5" />
      ) : (
        <Bookmark className="h-3.5 w-3.5" />
      )}
      <span>{bookmarked ? "Saved" : "Save Guide"}</span>
    </button>
  );
}
