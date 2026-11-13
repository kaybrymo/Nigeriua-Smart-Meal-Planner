"use client";
import { Play, Search, Star } from "lucide-react";
import { useState } from "react";
import { cx, Modal, PageHeader } from "@/components/ui";
import { DISH_CATEGORIES, TOP_COOKS } from "@/lib/data/videos";
import { embed, searchVideos, thumb, type CookVideo } from "@/lib/videos";

export default function KitchenTvPage() {
  const [q, setQ] = useState("");
  const [cook, setCook] = useState("All Cooks");
  const [cat, setCat] = useState("All Categories");
  const [playing, setPlaying] = useState<CookVideo | null>(null);
  const videos = searchVideos(q, cook, cat);
  return (
    <>
      <PageHeader eyebrow="Discover" title="Nigerian Kitchen TV" description="Step-by-step cooking videos from well-known Nigerian cooks, matched to the dishes on your timetable." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="input pl-10" placeholder="Search a dish or cook" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search videos" />
        </div>
        <select className="input w-auto" value={cook} onChange={(e) => setCook(e.target.value)} aria-label="Cook">{TOP_COOKS.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1">{DISH_CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cx("chip shrink-0", cat === c && "chip-on")}>{c}</button>)}</div>
      {!videos.length ? <p className="card p-8 text-center text-sm text-ink-mute">No videos match. Try another dish or clear the filters.</p> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((v) => (
            <button key={v.id} onClick={() => setPlaying(v)} className="card group overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-palm-400">
              <span className="relative block aspect-video bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(v)} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
                <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-suya-600 shadow-pop"><Play size={20} fill="currentColor" /></span></span>
                <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">{v.duration}</span>
              </span>
              <span className="block p-4">
                <span className="badge bg-sand text-ink-soft">{v.dishCategory}</span>
                <span className="mt-2 block text-[15px] font-semibold leading-snug">{v.title}</span>
                <span className="mt-1 flex items-center gap-2 text-xs text-ink-mute">{v.cookName} · {v.viewCountDisplay} <span className="flex items-center gap-0.5 font-semibold text-gold-600"><Star size={11} fill="currentColor" /> {v.rating.toFixed(1)}</span></span>
              </span>
            </button>
          ))}
        </div>
      )}
      <Modal open={!!playing} onClose={() => setPlaying(null)} wide title={playing?.title ?? ""} subtitle={playing ? `${playing.cookName} · ${playing.channelName}` : undefined}>
        {playing && (
          <div className="space-y-4">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink"><iframe src={`${embed(playing)}&autoplay=1`} title={playing.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="absolute inset-0 h-full w-full" /></div>
            <div className="rounded-xl bg-gold-100 p-4 text-sm"><p className="font-bold text-gold-600">Chef&apos;s tip</p><p className="mt-1 leading-relaxed">{playing.chefTip}</p></div>
            <a href={`https://www.youtube.com/watch?v=${playing.videoId}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-palm-600 hover:underline">Open on YouTube</a>
          </div>
        )}
      </Modal>
    </>
  );
}
