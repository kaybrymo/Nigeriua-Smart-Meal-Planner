"use client";
import { Share, X } from "lucide-react";
import { useEffect, useState } from "react";
import { closeGuide, guideClosed, isInstalled, isIPhone } from "@/lib/install";
import { cx } from "./ui";

/** How to put the app on an iPhone's Home Screen. iPhones have no install button, so people have to be shown. */
export function InstallGuide({ className }: { className?: string }) {
  // Checked after the page loads: the server cannot know the phone, and the first draw must match the server's.
  const [show, setShow] = useState(false);
  useEffect(() => setShow(isIPhone() && !isInstalled() && !guideClosed()), []);
  if (!show) return null;
  return (
    <section aria-labelledby="install-title" className={cx("glass no-print flex items-start gap-3 rounded-[22px] px-4 py-3 shadow-card", className)}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-palm-600 text-lime-400"><Share size={18} aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <h2 id="install-title" className="text-sm font-bold">Install on iPhone</h2>
        <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-xs text-ink-soft">
          <li>Tap <strong>Share</strong>. If you can&apos;t see it, tap <strong>•••</strong> first.</li>
          <li>Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
        </ol>
        <p className="mt-1 text-xs text-ink-mute">Not there? Open this page in Safari.</p>
      </div>
      <button type="button" onClick={() => { closeGuide(); setShow(false); }} aria-label="Close install guide"
        className="-mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 text-ink-soft transition hover:bg-ink/10 active:scale-95"><X size={17} /></button>
    </section>
  );
}
