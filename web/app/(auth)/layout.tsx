import { CalendarDays, ShoppingBasket, Store, UtensilsCrossed } from "lucide-react";
import { Logo } from "@/components/ui";
import { db } from "@/lib/db";
import { marketEnabled } from "@/lib/server/features";

const POINTS = [
  { icon: CalendarDays, title: "A full week, planned for you", body: "Breakfast, lunch, dinner and a drink for every day, rotated around your household's cuisine." },
  { icon: UtensilsCrossed, title: "Cooks from what you have", body: "Your kitchen inventory steers the timetable, so less foodstuff goes to waste." },
  { icon: ShoppingBasket, title: "One shopping list", body: "Ingredients for the week, priced in naira and ticked off as you buy." },
  { icon: Store, title: "Compare market vendors", body: "See which vendor covers your whole list and what it will cost before you order." },
];

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const market = await marketEnabled(await db()).catch(() => false);
  const points = market ? POINTS : POINTS.filter((p) => p.icon !== Store);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="adire relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <Logo light />
        <div className="max-w-md">
          <p className="eyebrow !text-lime-400">Nigerian household meal planning</p>
          <h1 className="serif mt-3 text-[46px] font-medium leading-[1.05]">What are we eating this week? Sorted.</h1>
          <ul className="mt-9 space-y-5">
            {points.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15"><Icon size={18} /></span>
                <span>
                  <span className="block text-[15px] font-semibold">{title}</span>
                  <span className="block text-sm leading-relaxed text-white/70">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/50">Jollof, Amala, Egusi, Tuwo, Banga and 60+ more dishes across nine Nigerian cuisines.</p>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-ink-mute">© {new Date().getFullYear()} Nigerian Smart Meal Planner</p>
      </main>
    </div>
  );
}
