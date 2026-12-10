import Link from "next/link";
import { Building2, Play, Sparkles, TrendingUp } from "lucide-react";
import type { HealthVideo } from "@/types/health";
import { TrustBadges } from "./TrustBadges";

interface VideoCardProps {
  video: HealthVideo;
  featured?: boolean;
}

export function VideoCard({ video, featured = false }: VideoCardProps) {
  const thumbnailUrl =
    video.custom_thumbnail_url ||
    `https://i.ytimg.com/vi/${video.youtube_video_id}/hqdefault.jpg`;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all hover:shadow-md ${
        featured
          ? "border-medical-500/40 ring-1 ring-medical-500/15"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Thumbnail */}
      <Link
        href={`/watch/${video.id}`}
        className="relative aspect-video w-full overflow-hidden bg-navy-900 block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-navy-950/85 backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {video.category_name}
          </span>
          {video.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-medical-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
          {!video.is_featured && video.is_trending && (
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-800/90 px-2.5 py-0.5 text-[11px] font-semibold text-medical-100">
              <TrendingUp className="h-3 w-3 text-medical-500" />
              Trending
            </span>
          )}
        </div>

        {/* Play indicator + Duration */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy-900 shadow-xs group-hover:bg-medical-600 group-hover:text-white transition-colors">
            <Play className="h-3 w-3 fill-current" />
            Watch Lesson
          </span>
          <span className="rounded bg-navy-950/85 px-2 py-0.5 text-xs font-medium text-white">
            {video.duration_label}
          </span>
        </div>
      </Link>

      {/* Editorial Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2.5">
          <TrustBadges
            credentialStatus={video.credential_status}
            editorialStatus={video.editorial_review_status}
            isDemoData={video.is_demo_data}
            compact
          />
        </div>

        <Link href={`/watch/${video.id}`} className="block">
          <h3 className="text-base font-bold leading-snug text-navy-900 group-hover:text-medical-700 transition-colors line-clamp-2">
            {video.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {video.short_description}
        </p>

        {/* Creator / Source Footer */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-navy-900 truncate">
                {video.creator_name}
              </p>
              <p className="flex items-center gap-1 text-slate-500 truncate mt-0.5">
                <Building2 className="h-3 w-3 shrink-0 text-medical-600" />
                <span className="truncate">{video.source_organization}</span>
              </p>
            </div>
            <Link
              href={`/explore?category=${video.category_slug}`}
              className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-medical-50 hover:text-medical-700 transition-colors"
            >
              More topic
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
