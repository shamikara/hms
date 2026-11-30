"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowDown, ArrowUp, BookOpen, ExternalLink, Flame, Leaf, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { showToast } from "@/components/ui/toast";
import { confirmAction } from "@/components/ui/confirm-dialog";
import type { AlaCarteRow } from "@/features/menu/services/alacarte.service";
import {
  archiveAlaCarteItem,
  createAlaCarteItem,
  moveAlaCarteItem,
  saveAlaCarteShown,
  setAlaCarteAvailable,
  updateAlaCarteItem,
} from "@/features/menu/actions/menu.actions";
import { ALA_CARTE_CATEGORIES } from "@/features/menu/validations/menu.schema";
import { Switch } from "./Switch";

const small =
  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:border-emerald-600 hover:text-emerald-600 transition-colors disabled:opacity-50 disabled:pointer-events-none";
const field =
  "rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 px-3 py-2 text-sm text-stone-800 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40";
const input = `w-full ${field}`;

/** Same order as the website: suggested sections first, then custom A–Z. */
function rank(c: string) {
  const i = ALA_CARTE_CATEGORIES.findIndex((x) => x.toLowerCase() === c.toLowerCase());
  return i === -1 ? 1000 : i;
}

type Draft = { category: string; name: string; description: string; price: string; vegetarian: boolean; spicy: boolean; available: boolean };
const empty = (category = ""): Draft => ({ category, name: "", description: "", price: "", vegetarian: false, spicy: false, available: true });
const toDraft = (r: AlaCarteRow): Draft => ({
  category: r.category,
  name: r.name,
  description: r.description ?? "",
  price: String(r.price),
  vegetarian: r.vegetarian,
  spicy: r.spicy,
  available: r.available,
});

function ItemForm({
  draft,
  onChange,
  onSubmit,
  onCancel,
  busy,
  submitLabel,
  currency,
  categories,
}: {
  draft: Draft;
  onChange: (d: Draft) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  submitLabel: string;
  currency: string;
  categories: string[];
}) {
  return (
    <form
      className="space-y-2 rounded-xl border border-emerald-600/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_9rem] gap-2">
        <div>
          <input
            className={input}
            list="ala-carte-sections"
            placeholder="Section, e.g. Rice & Curry"
            value={draft.category}
            onChange={(e) => onChange({ ...draft, category: e.target.value })}
            aria-label="Section"
          />
          <datalist id="ala-carte-sections">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <input className={input} placeholder="Item name, e.g. Chicken kottu" value={draft.name} onChange={(e) => onChange({ ...draft, name: e.target.value })} aria-label="Name" />
        <label className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-stone-500">{currency}</span>
          <input
            className={`${input} pl-12 text-right font-mono`}
            inputMode="decimal"
            placeholder="0"
            value={draft.price}
            onChange={(e) => onChange({ ...draft, price: e.target.value })}
            aria-label={`Price in ${currency}`}
          />
        </label>
      </div>
      <input
        className={input}
        placeholder="Short description (optional), e.g. With egg, vegetables and curry gravy"
        value={draft.description}
        onChange={(e) => onChange({ ...draft, description: e.target.value })}
      />
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300">
          <input type="checkbox" checked={draft.vegetarian} onChange={(e) => onChange({ ...draft, vegetarian: e.target.checked })} /> Vegetarian
        </label>
        <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300">
          <input type="checkbox" checked={draft.spicy} onChange={(e) => onChange({ ...draft, spicy: e.target.checked })} /> Spicy
        </label>
        <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300">
          <input type="checkbox" checked={draft.available} onChange={(e) => onChange({ ...draft, available: e.target.checked })} /> Available now
        </label>
        <div className="flex-1" />
        <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white disabled:opacity-50">
          <Save className="w-3.5 h-3.5" /> {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className={small}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function AlaCarteBoard({ items, currency, shown }: { items: AlaCarteRow[]; currency: string; shown: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<{ id: string; draft: Draft } | null>(null);
  const [onSite, setOnSite] = useState(shown);

  const sections = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    return cats.map((c) => ({ category: c, items: items.filter((i) => i.category === c) }));
  }, [items]);
  const categories = useMemo(
    () => [...new Set([...sections.map((s) => s.category), ...ALA_CARTE_CATEGORIES])],
    [sections],
  );
  const money = (n: number) => `${currency} ${n.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;

  const run = (action: () => Promise<{ success: boolean; error?: string }>, message: string, after?: () => void) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        if (message) showToast(message);
        after?.();
        router.refresh();
      } else setError(result.error ?? "That did not work.");
    });
  };
  const payload = (d: Draft) => ({ ...d, price: d.price.replace(/,/g, "").trim() });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif text-stone-900 dark:text-stone-50 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" /> À la carte menu
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            The standing menu with fixed prices, shown on the Food page every day. Change a price and it updates on the
            website straight away. Switch an item off to hide it for now (out of stock, off season) without deleting it.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
            <Switch
              checked={onSite}
              disabled={isPending}
              label="Show the à la carte menu on the website"
              onChange={(v) => {
                setOnSite(v);
                run(
                  async () => {
                    const r = await saveAlaCarteShown(v);
                    if (!r.success) setOnSite(!v);
                    return r;
                  },
                  v ? "À la carte menu is on the website." : "À la carte menu is hidden from the website.",
                );
              }}
            />
            {onSite ? "On website" : "Hidden from website"}
          </label>
          <a href="/dining#a-la-carte" target="_blank" rel="noreferrer" className={small}>
            <ExternalLink className="w-3.5 h-3.5" /> View Food page
          </a>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      {adding ? (
        <ItemForm
          draft={adding}
          onChange={setAdding}
          onCancel={() => setAdding(null)}
          onSubmit={() => run(() => createAlaCarteItem(payload(adding)), `${adding.name.trim()} added.`, () => setAdding(empty(adding.category)))}
          busy={isPending}
          submitLabel="Add item"
          currency={currency}
          categories={categories}
        />
      ) : (
        <button className={small} onClick={() => setAdding(empty())}>
          <Plus className="w-3.5 h-3.5" /> Add an item
        </button>
      )}

      {sections.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 p-10 text-center text-sm text-stone-500">
          No items yet. Add the first one above; pick a section like &ldquo;Rice &amp; Curry&rdquo; or type your own.
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {sections.map((section) => (
          <section key={section.category} className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
            <header className="flex items-center justify-between">
              <h2 className="font-serif text-lg text-stone-900 dark:text-stone-50">{section.category}</h2>
              <button className={small} onClick={() => setAdding(empty(section.category))}>
                <Plus className="w-3.5 h-3.5" /> Add here
              </button>
            </header>
            <ul className="divide-y divide-stone-100 dark:divide-stone-800">
              {section.items.map((item, idx) =>
                editing?.id === item.id ? (
                  <li key={item.id} className="py-2">
                    <ItemForm
                      draft={editing.draft}
                      onChange={(draft) => setEditing({ id: item.id, draft })}
                      onCancel={() => setEditing(null)}
                      onSubmit={() => run(() => updateAlaCarteItem(item.id, payload(editing.draft)), "Item updated.", () => setEditing(null))}
                      busy={isPending}
                      submitLabel="Save item"
                      currency={currency}
                      categories={categories}
                    />
                  </li>
                ) : (
                  <li key={item.id} className="py-2.5 flex items-start gap-3">
                    <Switch
                      checked={item.available}
                      disabled={isPending}
                      label={`${item.name} available`}
                      onChange={(v) => run(() => setAlaCarteAvailable(item.id, v), v ? `${item.name} is back on the menu.` : `${item.name} hidden for now.`)}
                    />
                    <div className={`flex-1 min-w-0 ${item.available ? "" : "opacity-50"}`}>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-stone-900 dark:text-stone-50">{item.name}</span>
                        {item.vegetarian && <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-label="Vegetarian" />}
                        {item.spicy && <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" aria-label="Spicy" />}
                        <span className="flex-1 border-b border-dotted border-stone-300 dark:border-stone-700 translate-y-[-3px]" aria-hidden />
                        <span className="text-sm font-mono text-stone-700 dark:text-stone-200 whitespace-nowrap">{money(item.price)}</span>
                      </div>
                      {item.description && <p className="text-xs text-stone-500 mt-0.5">{item.description}</p>}
                      {!item.available && <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">Hidden from the website</p>}
                    </div>
                    <div className="flex items-center shrink-0">
                      <button className="p-1.5 text-stone-400 hover:text-emerald-600 disabled:opacity-30" disabled={idx === 0 || isPending} aria-label={`Move ${item.name} up`} onClick={() => run(() => moveAlaCarteItem(item.id, -1), "")}>
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 text-stone-400 hover:text-emerald-600 disabled:opacity-30" disabled={idx === section.items.length - 1 || isPending} aria-label={`Move ${item.name} down`} onClick={() => run(() => moveAlaCarteItem(item.id, 1), "")}>
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 text-stone-400 hover:text-emerald-600" aria-label={`Edit ${item.name}`} onClick={() => setEditing({ id: item.id, draft: toDraft(item) })}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        className="p-1.5 text-stone-400 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: `Remove ${item.name}?`,
                            message: "It comes off the menu and the website. To hide it just for a while, use its switch instead.",
                            confirmLabel: "Remove",
                            tone: "danger",
                          });
                          if (ok) run(() => archiveAlaCarteItem(item.id), `${item.name} removed.`);
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
