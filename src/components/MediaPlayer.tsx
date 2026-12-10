"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import type { MediaSource } from "@/data/media";

function youtubeId(src: string) {
  const m = src.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1];
}

function resolve(src: string): { kind: "video" | "iframe"; url: string; poster?: string } {
  const yt = youtubeId(src);
  if (yt)
    return {
      kind: "iframe",
      url: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&hl=tr&cc_lang_pref=tr&fs=1`,
      poster: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    };
  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(src)) return { kind: "video", url: src };
  return { kind: "iframe", url: src };
}

/** Üç kaynaklı oynatıcı: kaynaklar src/data/media.ts dosyasından gelir. */
export function MediaPlayer({ title, sources }: { title: string; sources: MediaSource[] }) {
  const firstIdx = Math.max(0, sources.findIndex((s) => s.src.trim()));
  const [active, setActive] = useState(firstIdx);
  const [playing, setPlaying] = useState(false);
  const current = sources[active];
  const media = current?.src.trim() ? resolve(current.src.trim()) : null;

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-navy-950 shadow-xl ring-1 ring-navy-800">
        {!media ? (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-blue-100/70">Bu kaynak henüz eklenmedi.</div>
        ) : playing ? (
          media.kind === "video" ? (
            <video key={media.url} className="absolute inset-0 size-full bg-black" src={media.url} controls autoPlay playsInline />
          ) : (
            <iframe
              key={media.url}
              className="absolute inset-0 size-full"
              src={media.url}
              title={`${title} – ${current.ad}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 size-full" aria-label={`Oynat: ${title} – ${current.ad}`}>
            {media.poster && (
              // eslint-disable-next-line @next/next/no-img-element -- dış kaynak kapak görseli
              <img
                src={media.poster}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
            <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-white shadow-2xl ring-8 ring-white/20 transition group-hover:scale-110">
              <Play className="ml-1 size-9 fill-current" aria-hidden />
            </span>
            <span className="absolute bottom-4 left-5 font-display text-lg font-extrabold text-white">{title}</span>
          </button>
        )}
      </div>
      <div role="group" aria-label="Kaynak seç" className="mt-3 grid grid-cols-3 gap-2">
        {sources.map((s, i) => {
          const empty = !s.src.trim();
          const on = i === active;
          return (
            <button
              key={i}
              type="button"
              disabled={empty}
              aria-pressed={on}
              onClick={() => {
                setActive(i);
                setPlaying(true);
              }}
              className={`rounded-xl px-3 py-3.5 text-sm font-extrabold transition sm:text-base ${
                on
                  ? "bg-blue-600 text-white shadow-lg"
                  : empty
                    ? "cursor-not-allowed border border-dashed border-line text-muted opacity-60"
                    : "border border-line bg-surface text-heading hover:border-blue-400 hover:bg-tint"
              }`}
            >
              {s.ad}
            </button>
          );
        })}
      </div>
    </div>
  );
}
