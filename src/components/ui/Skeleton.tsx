/**
 * Grey placeholders shown while an admin page's data loads.
 *
 * Next.js swaps these in the moment a link is clicked and replaces them when
 * the page's HTML arrives, so the panel never sits on the old screen looking
 * frozen. The shapes deliberately echo the real layout -- same card radius,
 * same column count -- so little jumps when the content lands.
 *
 * The pulse is behind `motion-safe`, so a visitor who asks for reduced motion
 * gets the same grey blocks holding still.
 */

/** One grey block; `className` gives it its size. */
export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      aria-hidden
      style={style}
      className={`rounded-md bg-stone-200/80 dark:bg-stone-800/80 motion-safe:animate-pulse ${className}`}
    />
  );
}

/** The serif title and one line of description every admin page opens with. */
export function SkeletonHeader() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-full max-w-md" />
    </div>
  );
}

/** The card every admin panel sits in. */
function Panel({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

/** A row of summary tiles, as on the dashboard and Revenue & Finance. */
export function SkeletonStats({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: count }, (_, i) => (
        <Panel key={i} className="p-6 space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-3 w-32" />
        </Panel>
      ))}
    </div>
  );
}

/** The search box and filter chips above a list. */
export function SkeletonToolbar({ chips = 0 }: { chips?: number }) {
  return (
    <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-3">
      <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
      {chips > 0 && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: chips }, (_, i) => (
            <Skeleton key={i} className="h-7 w-24 rounded-full" />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * A list panel: optional toolbar, a header strip, then rows. Row widths vary a
 * little so it reads as a table rather than a block of identical bars.
 */
export function SkeletonTable({
  rows = 8,
  cols = 5,
  chips = 0,
  toolbar = false,
}: {
  rows?: number;
  cols?: number;
  chips?: number;
  toolbar?: boolean;
}) {
  const widths = ["w-11/12", "w-3/4", "w-5/6", "w-2/3", "w-10/12"];
  return (
    <Panel className="overflow-hidden">
      {toolbar && <SkeletonToolbar chips={chips} />}
      <div className="px-6 py-3 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 flex gap-6">
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-stone-200 dark:divide-stone-800">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="px-6 py-4 flex items-center gap-6">
            {Array.from({ length: cols }, (_, c) => (
              <div key={c} className="flex-1">
                <Skeleton className={`h-4 ${widths[(r + c) % widths.length]}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="px-6 py-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-8 w-40 rounded-xl" />
      </div>
    </Panel>
  );
}

/** A chart panel: title, legend, then bars of differing heights. */
export function SkeletonChart({ className = "" }: { className?: string }) {
  // Fixed heights, not random ones, so the server and browser agree.
  const bars = [40, 62, 35, 78, 54, 88, 47, 66, 30, 72, 58, 83];
  return (
    <Panel className={`p-6 ${className}`}>
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
      </div>
      <div className="mt-4 flex gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-3 w-20" />
        ))}
      </div>
      <div className="mt-6 flex h-48 items-end gap-2 sm:gap-3">
        {bars.map((h, i) => (
          <Skeleton key={i} className="flex-1 rounded-t-md rounded-b-none" style={{ height: `${h}%` }} />
        ))}
      </div>
    </Panel>
  );
}

/** Wraps a whole loading screen so screen readers announce it once. */
export function SkeletonScreen({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" className="space-y-8">
      <span className="sr-only">Loading</span>
      {children}
    </div>
  );
}
