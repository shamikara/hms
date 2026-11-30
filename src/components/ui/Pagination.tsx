"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * "Showing 26–50 of 132" with page links. Keeps every other search param
 * (filters, search) and only changes ?page, so links are shareable and the
 * browser's back button works.
 */
export function Pagination({ page, pageSize, total, noun = "items" }: { page: number; pageSize: number; total: number; noun?: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;

  const href = (p: number) => {
    const next = new URLSearchParams(params.toString());
    if (p <= 1) next.delete("page");
    else next.set("page", String(p));
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  // 1 … 4 5 [6] 7 8 … 20
  const around = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const list = [...around].sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) items.push("gap");
    items.push(p);
  });

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors";

  return (
    <nav aria-label="Pages" className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-stone-200 dark:border-stone-800">
      <p className="text-xs text-stone-500">
        Showing <span className="font-semibold text-stone-700 dark:text-stone-200">{from}–{to}</span> of{" "}
        <span className="font-semibold text-stone-700 dark:text-stone-200">{total}</span> {total === 1 ? noun.replace(/s$/, "") : noun}
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          {page > 1 ? (
            <Link href={href(page - 1)} className={`${btn} text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800`} aria-label="Previous page">
              <ChevronLeft className="w-4 h-4" />
            </Link>
          ) : (
            <span className={`${btn} text-stone-300 dark:text-stone-700`} aria-hidden>
              <ChevronLeft className="w-4 h-4" />
            </span>
          )}
          {items.map((it, i) =>
            it === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-xs text-stone-400">…</span>
            ) : (
              <Link
                key={it}
                href={href(it)}
                aria-current={it === page ? "page" : undefined}
                className={`${btn} ${
                  it === page
                    ? "bg-emerald-700 text-white"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                {it}
              </Link>
            ),
          )}
          {page < pages ? (
            <Link href={href(page + 1)} className={`${btn} text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800`} aria-label="Next page">
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <span className={`${btn} text-stone-300 dark:text-stone-700`} aria-hidden>
              <ChevronRight className="w-4 h-4" />
            </span>
          )}
        </div>
      )}
    </nav>
  );
}
