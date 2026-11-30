import { Flame, Leaf } from "lucide-react";
import type { PublicAlaCarte } from "@/features/menu/services/alacarte.service";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The standing à la carte menu on the Food page, prices set in Admin > Menus. */
export function AlaCarteMenu({ menu }: { menu: PublicAlaCarte }) {
  const money = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  return (
    <section id="a-la-carte" className="py-20 px-6 sm:px-12 lg:px-24 border-b border-stone-850 bg-stone-900 scroll-mt-24">
      <div className="max-w-5xl mx-auto">
        <div className="text-center space-y-3 mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 block">Any Time</span>
          <h2 className="text-3xl sm:text-4xl font-serif text-white">À la carte</h2>
          <p className="text-stone-400 text-sm">
            Cooked to order from the restaurant menu. Prices in {menu.currency === "LKR" ? "Sri Lankan rupees (LKR)" : menu.currency}.
          </p>
        </div>

        {menu.sections.length > 1 && (
          <nav aria-label="Menu sections" className="flex flex-wrap justify-center gap-2 mb-10">
            {menu.sections.map((s) => (
              <a
                key={s.category}
                href={`#menu-${slug(s.category)}`}
                className="px-4 py-1.5 rounded-full border border-stone-700 text-xs text-stone-300 hover:border-emerald-500 hover:text-emerald-300 transition-colors"
              >
                {s.category}
              </a>
            ))}
          </nav>
        )}

        <div className="columns-1 md:columns-2 gap-6 [column-fill:_balance]">
          {menu.sections.map((s) => (
            <div
              key={s.category}
              id={`menu-${slug(s.category)}`}
              className="mb-6 break-inside-avoid rounded-2xl border border-stone-800 bg-stone-950/70 p-6 sm:p-7 scroll-mt-28"
            >
              <h3 className="font-serif text-xl text-white border-b border-dashed border-stone-700 pb-3 mb-4">{s.category}</h3>
              <ul className="space-y-3.5">
                {s.items.map((d) => (
                  <li key={d.name}>
                    <div className="flex items-baseline gap-2">
                      <span className="text-stone-100 font-medium">{d.name}</span>
                      {d.vegetarian && <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-label="Vegetarian" />}
                      {d.spicy && <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" aria-label="Spicy" />}
                      <span className="flex-1 border-b border-dotted border-stone-700 translate-y-[-3px]" aria-hidden />
                      <span className="text-sm font-mono text-stone-300 whitespace-nowrap">{money(d.price)}</span>
                    </div>
                    {d.description && <p className="text-sm text-stone-400 mt-0.5 leading-relaxed">{d.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-stone-500 mt-4">
          <Leaf className="inline w-3 h-3 text-emerald-400" aria-hidden /> vegetarian &nbsp;·&nbsp;{" "}
          <Flame className="inline w-3 h-3 text-orange-400" aria-hidden /> spicy &nbsp;·&nbsp; Tell the team about allergies.
        </p>
      </div>
    </section>
  );
}
