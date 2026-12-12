"use client";

import { useState } from "react";
import { ExternalLink, Wifi, WifiOff } from "lucide-react";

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
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const safeId = youtubeVideoId.replace(/[^a-zA-Z0-9_-]/g, "");
  const embedUrl = `https://www.youtube-nocookie.com/embed/${safeId}?rel=0&modestbranding=1`;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-navy-950 shadow-sm">
      {lowBandwidth ? (
        <div className="flex flex-col items-center justify-center bg-navy-900 px-6 py-14 text-center text-white">
          <WifiOff className="h-8 w-8 text-medical-500 mb-3" />
          <p className="text-base font-extrabold">
            Low-Bandwidth Data-Saver Mode Active
          </p>
          <p className="mt-1 text-xs text-slate-300 max-w-md">
            Video streaming is paused so you can read the educational summary
            and key learning points below without consuming mobile data.
          </p>
          <button
            type="button"
            onClick={() => setLowBandwidth(false)}
            className="mt-4 rounded-xl bg-clinical-600 px-4 py-2 text-xs font-bold text-white hover:bg-clinical-500 cursor-pointer"
          >
            Load Video Stream
          </button>
        </div>
      ) : (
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
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900 px-4 py-2.5 text-xs text-slate-300">
        <button
          type="button"
          onClick={() => setLowBandwidth((v) => !v)}
          className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-white cursor-pointer"
        >
          {lowBandwidth ? (
            <Wifi className="h-3.5 w-3.5 text-medical-500" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span>
            {lowBandwidth ? "Enable Video Player" : "Low-Bandwidth Text Mode"}
          </span>
        </button>

        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-medical-500 hover:text-medical-100 transition-colors"
        >
          <span>Original YouTube Source</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
