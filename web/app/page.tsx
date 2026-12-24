import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, CalendarDays, ChefHat, MoonStar, ShoppingBasket, Sparkles, Refrigerator, WifiOff } from "lucide-react";
import { InstallGuide } from "@/components/install-guide";
import { Logo } from "@/components/ui";
import { GITHUB_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Smart Meal Planner · Nigerian meals, planned for the week" },
};

const FEATURES = [
  { icon: CalendarDays, title: "A full week, planned in seconds", body: "Breakfast, lunch and dinner for every day, rotated across nine Nigerian cuisines so nobody gets bored." },
  { icon: ShoppingBasket, title: "A shopping list that writes itself", body: "Fill it from this week's meals, tap rice, garri or palm oil to add them, or paste a whole list at once." },
  { icon: Refrigerator, title: "Knows what's in your kitchen", body: "Tick an item bought and it moves to your kitchen. Run out? One tap puts it back on the list." },
  { icon: ChefHat, title: "How do I cook this?", body: "Search any dish and follow the steps, or watch a Nigerian cook make it on video without leaving the app." },
  { icon: BellRing, title: "Reminds you when to cook", body: "A gentle alert on your phone before each meal, so dinner is never a last-minute rush." },
  { icon: WifiOff, title: "Works without network", body: "Open the app and make changes offline. Everything saves when your data comes back." },
];

const PHOTOS = [
  { src: "/food/jollof-2.webp", name: "Jollof rice" },
  { src: "/food/pounded-yam-egusi-0.webp", name: "Yam & egusi" },
  { src: "/food/akara-pap-0.webp", name: "Akara & pap" },
  { src: "/food/banga-5.webp", name: "Banga soup" },
  { src: "/food/moi-moi-4.webp", name: "Moi moi" },
  { src: "/food/tuwo-shinkafa-1.webp", name: "Tuwo shinkafa" },
];

export default function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost btn-sm">Sign in</Link>
          <Link href="/signup" className="btn-primary btn-sm">Start free</Link>
        </nav>
      </header>

      <InstallGuide className="mx-5 mb-2 sm:mx-8" />

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pb-20 lg:pt-10">
          <div>
            <p className="eyebrow inline-flex items-center gap-1.5"><Sparkles size={13} aria-hidden /> Free and open source</p>
            <h1 className="serif mt-3 text-[40px] font-medium leading-[1.04] text-ink sm:text-[56px]">
              &ldquo;What are we eating today?&rdquo; <span className="text-palm-600">Sorted.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              Smart Meal Planner plans a week of Nigerian meals for your family, writes the shopping list, keeps track of
              what&rsquo;s in your kitchen and reminds you when it&rsquo;s time to cook.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary">Plan my week free</Link>
              <a href={GITHUB_URL} className="btn-outline" target="_blank" rel="noreferrer">View the code on GitHub</a>
            </div>
            <p className="mt-4 text-sm text-ink-mute">Works on any phone. Add it to your home screen like an app.</p>
          </div>

          <div className="grid grid-cols-3 items-start gap-3" aria-label="Some of the 60+ dishes in the planner">
            {PHOTOS.map((p, i) => (
              <figure key={p.src} className={i % 2 ? "mt-6" : ""}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small local photos, already sized */}
                <img src={p.src} alt={p.name} className="aspect-[4/5] w-full rounded-2xl object-cover shadow-[0_18px_40px_-24px_rgb(14_34_24/0.6)]" loading={i < 3 ? "eager" : "lazy"} />
                <figcaption className="mt-1.5 text-center text-xs text-ink-mute">{p.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8" aria-labelledby="features">
          <h2 id="features" className="serif text-[30px] font-medium text-ink sm:text-[36px]">Less thinking. More eating.</h2>
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-400 text-palm-900"><Icon size={19} aria-hidden /></span>
                <h3 className="mt-4 text-[16px] font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <div className="adire flex flex-col gap-6 rounded-[28px] p-8 text-white sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow !text-lime-400 inline-flex items-center gap-1.5"><MoonStar size={13} aria-hidden /> Day or night, online or off</p>
              <h2 className="serif mt-3 text-[30px] font-medium leading-tight sm:text-[38px]">Built for Nigerian homes, open for everyone.</h2>
              <p className="mt-3 text-white/75">
                The whole app is free and open source. Use it, share it with your family, or help make it better on GitHub.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/signup" className="btn-accent">Start free</Link>
              <a href={GITHUB_URL} className="btn rounded-full border border-white/25 px-5 text-white hover:bg-white/10" target="_blank" rel="noreferrer">Star on GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-edge/70 px-5 py-6 text-xs text-ink-mute sm:px-8">
        <span>© {new Date().getFullYear()} Nigerian Smart Meal Planner · MIT licence</span>
        <span className="flex gap-4">
          <Link href="/credits" className="hover:text-ink">Photo credits</Link>
          <a href={GITHUB_URL} className="hover:text-ink" target="_blank" rel="noreferrer">Source code</a>
        </span>
      </footer>
    </div>
  );
}
