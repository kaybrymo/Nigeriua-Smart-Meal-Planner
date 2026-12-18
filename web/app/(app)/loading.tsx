// Shown the moment a menu item is tapped, while the next page arrives, so a slow connection never looks frozen.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="mb-6 space-y-2.5">
        <div className="h-3 w-24 rounded-full bg-sand" />
        <div className="h-8 w-64 max-w-full rounded-xl bg-sand" />
        <div className="h-3 w-80 max-w-full rounded-full bg-sand" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card h-40 bg-ivory" />)}
      </div>
    </div>
  );
}
