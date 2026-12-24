import type { Metadata } from "next";
import Link from "next/link";
import { Logo, PageHeader } from "@/components/ui";
import { FOOD_PHOTOS, smallPhoto } from "@/lib/food-photos";

export const metadata: Metadata = { title: "Photo credits" };

export default function CreditsPage() {
  const photos = [...new Map(Object.values(FOOD_PHOTOS).map((p) => [p.src, p])).values()];
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
      <Link href="/" className="mb-8 inline-block" aria-label="Smart Meal Planner home"><Logo /></Link>
      <PageHeader eyebrow="About" title="Photo credits" description="The food photos in this app come from Wikimedia Commons and are used under the licences below. Some are cropped to fit. Thank you to the photographers." />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {photos.map((p) => (
          <li key={p.src} className="card flex items-center gap-3 p-2.5 pr-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={smallPhoto(p.src)} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold">{p.credit}</p>
              <p className="text-xs text-ink-mute">{p.license || "See source for licence"}</p>
              <a href={p.source} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-palm-600 hover:underline">View original on Wikimedia Commons</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
