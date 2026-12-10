"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface SaveVideoButtonProps {
  videoId: string;
  userId: string | null;
  initialSaved: boolean;
  supabaseConfigured: boolean;
}

export function SaveVideoButton({
  videoId,
  userId,
  initialSaved,
  supabaseConfigured,
}: SaveVideoButtonProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      videoId
    );

  async function handleToggleSave() {
    setMessage(null);

    if (!supabaseConfigured) {
      setMessage("Connect Supabase env vars to save videos to your account.");
      return;
    }

    if (!userId) {
      router.push(`/auth?next=/watch/${videoId}`);
      return;
    }

    if (!isUuid) {
      setMessage("Run Supabase seed migration to enable database bookmarks.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    try {
      if (saved) {
        const { error } = await supabase
          .from("ht_saved_videos")
          .delete()
          .eq("user_id", userId)
          .eq("video_id", videoId);
        if (error) throw error;
        setSaved(false);
      } else {
        const { error } = await supabase
          .from("ht_saved_videos")
          .insert({ user_id: userId, video_id: videoId });
        if (error) throw error;
        setSaved(true);
      }
      router.refresh();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Unable to update saved status."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start sm:items-end gap-1">
      <button
        type="button"
        onClick={handleToggleSave}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
          saved
            ? "bg-medical-600 text-white hover:bg-medical-700"
            : "border border-slate-300 bg-white text-navy-900 hover:border-medical-600 hover:text-medical-700"
        }`}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : saved ? (
          <BookmarkCheck className="h-3.5 w-3.5" />
        ) : (
          <Bookmark className="h-3.5 w-3.5" />
        )}
        <span>{saved ? "Saved to Library" : "Save for Study"}</span>
      </button>
      {message && (
        <span className="text-[11px] text-amber-700 max-w-xs">{message}</span>
      )}
    </div>
  );
}
