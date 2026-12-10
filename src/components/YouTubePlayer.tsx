import { ExternalLink } from "lucide-react";

interface YouTubePlayerProps {
  youtubeVideoId: string;
  title: string;
  sourceUrl: string;
}

export function YouTubePlayer({
  youtubeVideoId,
  title,
  sourceUrl,
}: YouTubePlayerProps) {
  const safeId = youtubeVideoId.replace(/[^a-zA-Z0-9_-]/g, "");
  const embedUrl = `https://www.youtube-nocookie.com/embed/${safeId}?rel=0&modestbranding=1`;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-navy-950 shadow-sm">
      <div className="relative aspect-video w-full bg-navy-950">
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-4 py-2.5 text-xs text-slate-300">
        <span>
          Privacy-enhanced YouTube player (<code>youtube-nocookie.com</code>)
        </span>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-medical-500 hover:text-medical-100 transition-colors"
        >
          <span>View original source on YouTube</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
