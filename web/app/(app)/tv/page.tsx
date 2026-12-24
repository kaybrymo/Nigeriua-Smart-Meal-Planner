"use client";
import { Play, Search } from "lucide-react";
import { useState } from "react";
import { MealThumb } from "@/components/meal-card";
import { cx, Modal, PageHeader } from "@/components/ui";
import { DISH_CATEGORIES } from "@/lib/data/videos";
import { coverName, embed, searchVideos, youtubeSearch, type CookVideo } from "@/lib/videos";

export default function KitchenTvPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [playing, setPlaying] = useState<CookVideo | null>(null);
  const videos = searchVideos(q, cat);
  return (
    <>
      <PageHeader eyebrow="Discover" title="Nigerian Kitchen TV" description="Step-by-step cooking videos from Nigerian cooks on YouTube. Each one is listed under the dish it actually teaches." />
      <div className="relative mb-4">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
        <input className="input pl-11" placeholder="Search a dish or channel, e.g. egusi, jollof, akara" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search videos" />
      </div>
      <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto pb-1">{DISH_CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cx("chip shrink-0", cat === c && "chip-on")}>{c}</button>)}</div>
      {!videos.length ? (
        <div className="card p-8 text-center text-sm text-ink-mute">
          <p>No video here matches{q ? ` “${q}”` : ""}.</p>
          {q && <a href={youtubeSearch(q)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-4"><Play size={13} /> Search YouTube for “{q}”</a>}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((v) => (
            <button key={v.id} onClick={() => setPlaying(v)} className="group text-left">
              <span className="relative block aspect-video overflow-hidden rounded-3xl bg-ink">
                {/* Our own photo, not YouTube's preview: nothing is asked of Google until a video is played. */}
                <MealThumb name={coverName(v)} className="h-full w-full opacity-90 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100" />
                <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-surface/95 text-palm-700 shadow-pop"><Play size={20} fill="currentColor" /></span></span>
                <span className="badge absolute left-3 top-3 bg-lime-400 text-palm-900">{v.dish}</span>
              </span>
              <span className="mt-2.5 block text-[15px] font-semibold leading-snug">{v.title}</span>
              <span className="mt-0.5 block text-xs text-ink-mute">{v.channel} · {v.category}</span>
            </button>
          ))}
        </div>
      )}
      <Modal open={!!playing} onClose={() => setPlaying(null)} wide title={playing ? `How to make ${playing.dish}` : ""} subtitle={playing ? `${playing.channel} on YouTube` : undefined}>
        {playing && (
          <div className="space-y-4">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink"><iframe src={`${embed(playing)}&autoplay=1`} title={playing.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full" /></div>
            <p className="text-sm font-semibold">{playing.title}</p>
            <a href={`https://www.youtube.com/watch?v=${playing.videoId}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-palm-600 hover:underline">Open on YouTube</a>
          </div>
        )}
      </Modal>
    </>
  );
}
