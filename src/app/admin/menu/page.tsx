import Link from "next/link";
import { loadMenuBoard } from "@/features/menu/actions/menu.actions";
import { MenuBoard } from "@/features/menu/components/MenuBoard";
import { AlaCarteBoard } from "@/features/menu/components/AlaCarteBoard";

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ date?: string; tab?: string }> }) {
  const { date, tab } = await searchParams;
  // À la carte is the default tab; a ?date= means the day planner is in use.
  const carte = tab !== "today" && !date;
  const result = await loadMenuBoard(date);
  const data = result.success && result.data ? result.data : null;

  const tabClass = (on: boolean) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      on ? "bg-emerald-700 text-white" : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
    }`;

  return (
    <div className="space-y-6">
      <nav aria-label="Menus" className="inline-flex gap-1 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-1">
        <Link href="/admin/menu" className={tabClass(carte)} aria-current={carte ? "page" : undefined}>
          À la carte
        </Link>
        <Link href="/admin/menu?tab=today" className={tabClass(!carte)} aria-current={!carte ? "page" : undefined}>
          Today&apos;s menu
        </Link>
      </nav>
      {carte && data ? (
        <AlaCarteBoard items={data.alaCarte} currency={data.currency} shown={data.settings.alaCarte} />
      ) : (
        <MenuBoard data={data} loadError={result.success ? undefined : result.error} />
      )}
    </div>
  );
}
