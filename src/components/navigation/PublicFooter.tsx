import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone, Star } from "lucide-react";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { getSiteContent } from "@/features/site/services/site.service";
import { HOME, fill, type Locale } from "@/lib/i18n/home";
import { SITE } from "@/lib/seo/site";

/**
 * Udawalawe at dusk: layered ridges, an acacia, and a small herd walking
 * slowly along the far ridge. Pure SVG + CSS, so it costs nothing to render;
 * the walk stops for visitors who prefer reduced motion.
 */
/**
 * One elephant, drawn in parts rather than as a single silhouette so the legs
 * can swing on their own. The far pair is drawn first and dimmed, so the body
 * covers it and the animal reads as having depth.
 *
 * Gait is a diagonal walk: the near foreleg steps with the far hind leg, and
 * the other pair answers half a stride later. The timing lives in globals.css.
 */
function Elephant({ className = "" }: { className?: string }) {
  // The viewBox stops at the near feet (y 51) and the drawing is pinned to the
  // bottom of its box, so the hooves are the box's bottom edge: nothing under
  // them to make the animal look lifted off the ground.
  return (
    <svg viewBox="0 0 56 51" preserveAspectRatio="xMidYMax meet" className={`walker fill-current ${className}`}>
      <g className="walk-far">
        {/* far foreleg steps with the near hind leg */}
        <rect className="walk-leg step-b" x="26.5" y="30" width="5.5" height="19" rx="2.6" />
        <rect className="walk-leg" x="18.5" y="30" width="5.5" height="19" rx="2.6" />
      </g>
      <g className="walk-body">
        <path
          className="walk-tail"
          d="M9.5 24c-3.2 3-3.6 8-1.6 11.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="11" y="20" width="31" height="19" rx="9" />
        <ellipse cx="44.5" cy="27.5" rx="9.5" ry="10.5" />
        <path
          className="walk-trunk"
          d="M52 32c2.6 4.6 2.2 10-.8 13.6-1 1.2-.2 2.6 1.2 2.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <ellipse className="walk-ear" cx="41" cy="26" rx="6.8" ry="8.6" />
      </g>
      <g className="walk-near">
        <rect className="walk-leg" x="33" y="30" width="6.2" height="21" rx="2.8" />
        <rect className="walk-leg step-b" x="12.5" y="30" width="6.2" height="21" rx="2.8" />
      </g>
    </svg>
  );
}

/**
 * A spotted deer (chital) -- the other animal you see on every Udawalawe
 * drive. Same four-leg rig as the elephant, so it walks to the same timing
 * with its own cadence; thinner legs and a quicker step read as a lighter
 * animal.
 */
function Deer({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 52" preserveAspectRatio="xMidYMax meet" className={`walker fill-current ${className}`}>
      <g className="walk-far">
        <rect className="walk-leg step-b" x="30" y="33" width="2.8" height="17" rx="1.4" />
        <rect className="walk-leg" x="19" y="33" width="2.8" height="17" rx="1.4" />
      </g>
      <g className="walk-body">
        <path
          className="walk-tail"
          d="M14 29c-2.2 1-3.4 2.8-3.6 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="15" y="27" width="24" height="12" rx="6" />
        {/* neck */}
        <path d="M35 33 42 19" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="44.5" cy="16" rx="5.6" ry="3.6" transform="rotate(-20 44.5 16)" />
        {/* antlers */}
        <path
          className="walk-ear"
          d="M43 12 40.5 4.5M43 12 46.5 5.5M41.4 7.5 38 6.2M45.6 7.8 49 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
      <g className="walk-near">
        <rect className="walk-leg" x="34.5" y="33" width="3.2" height="19" rx="1.6" />
        <rect className="walk-leg step-b" x="16" y="33" width="3.2" height="19" rx="1.6" />
      </g>
    </svg>
  );
}

/** A flat-topped acacia, the shape that makes a ridge read as dry-zone Sri Lanka. */
function Acacia({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 56" style={style} className={`fill-current ${className}`}>
      <rect x="29.5" y="20" width="5" height="36" rx="2" />
      <path d="M32 25 19 14M32 25 45 12" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="32" cy="12" rx="26" ry="6.5" />
      <ellipse cx="15.5" cy="17" rx="12" ry="4.4" />
      <ellipse cx="48.5" cy="15.5" rx="13" ry="5" />
    </svg>
  );
}

/** Acacias along the ridge line. Uneven spacing reads as scrub, not an avenue. */
const RIDGE_TREES = [
  { left: "3%", size: "h-5 w-6 sm:h-7 sm:w-8" },
  { left: "13%", size: "h-4 w-5 sm:h-5 sm:w-6" },
  { left: "22%", size: "h-6 w-7 sm:h-8 sm:w-9" },
  { left: "37%", size: "h-4 w-5 sm:h-6 sm:w-7" },
  { left: "56%", size: "h-5 w-6 sm:h-7 sm:w-8" },
  { left: "68%", size: "h-4 w-5 sm:h-5 sm:w-6" },
  { left: "80%", size: "h-6 w-7 sm:h-9 sm:w-10" },
  { left: "91%", size: "h-4 w-5 sm:h-6 sm:w-7" },
];

/**
 * Udawalawe at dusk, flat-design style: the sun low behind layered ridges,
 * acacias along the skyline, and a few elephants and spotted deer walking the
 * middle ridge. Every layer is a tone darker than the one behind it, which is
 * what gives the depth -- no photographs, no images to download.
 *
 * Ridges stretch with the viewport (`preserveAspectRatio="none"`), which hills
 * tolerate; the trees and animals sit in their own layers so they keep their
 * proportions on a phone.
 */
function Landscape() {
  return (
    <div aria-hidden className="pointer-events-none relative mt-14 h-52 w-full overflow-hidden sm:h-72">
      {/* dusk sky */}
      <div className="absolute inset-0 bg-linear-to-b from-stone-950 via-amber-950/50 to-amber-900/25" />

      {/* the sun, sitting low so the ridges cut across it */}
      <div className="absolute left-1/2 top-[11%] h-24 w-24 -translate-x-1/2 rounded-full bg-linear-to-b from-amber-200/80 via-orange-400/55 to-orange-600/25 sm:h-36 sm:w-36" />

      {/* furthest mountains, palest -- angular, so they read as distance */}
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-full w-full">
        <path
          className="fill-stone-800"
          d="M0 196 L128 120 L196 166 L300 96 L408 172 L516 128 L632 186 L726 146 L846 200 L962 138 L1082 192 L1204 132 L1322 186 L1440 150 V320 H0Z"
        />
        <path
          className="fill-stone-900"
          d="M0 232 C 180 206 320 230 460 220 S 780 196 940 216 S 1250 210 1440 224 V320 H0Z"
        />
      </svg>

      {/* skyline acacias, standing on the middle ridge. Their feet go a
          little below the ground line; the ground strip below hides them. */}
      <div className="absolute inset-x-0 bottom-[28.8%] h-0 text-stone-950">
        {RIDGE_TREES.map((t) => (
          <Acacia key={t.left} className={`absolute bottom-0 ${t.size}`} style={{ left: t.left }} />
        ))}
      </div>

      {/* the herd, silhouetted against the glow. Feet sit just below the
          ground line (28.6% vs 30%) so the strip in front covers the hooves. */}
      <div className="herd absolute bottom-[28.6%] left-0 flex items-end gap-2 text-stone-950 sm:gap-3">
        <Elephant className="h-9 w-9 sm:h-12 sm:w-12" />
        <Elephant className="h-6 w-6 sm:h-8 sm:w-8" />
        <Deer className="h-5 w-5 sm:h-7 sm:w-7" />
        <Deer className="h-4 w-4 sm:h-6 sm:w-6" />
      </div>

      {/* The ground they walk on. The middle ridge behind is a rolling curve,
          but the herd moves in a straight line, so on its own the animals
          hovered over every dip and sank into every rise. This near-level
          strip, the same colour as the ridge, runs in front of their feet at
          30% (wobbling by under half a percent), so wherever they are the
          hooves are just inside the ground. */}
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-full w-full">
        <path
          className="fill-stone-900"
          d="M0 224 C 240 222.8 480 225.2 720 224 S 1200 222.8 1440 224 V320 H0Z"
        />
      </svg>

      {/* foreground, darkest, in front of the herd */}
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-full w-full">
        <path
          className="fill-stone-950"
          d="M0 268 C 260 256 520 276 760 268 S 1200 258 1440 274 V320 H0Z"
        />
      </svg>
      <Acacia className="absolute bottom-[9%] left-[7%] h-16 w-20 text-stone-950 sm:h-24 sm:w-28" />
      <Acacia className="absolute bottom-[7%] right-[10%] h-20 w-24 text-stone-950 sm:h-28 sm:w-32" />
    </div>
  );
}

export async function PublicFooter({ locale = "en" }: { locale?: Locale } = {}) {
  const { contact } = await getSiteContent();
  const t = HOME[locale].footer;
  const links = [
    { href: "/about", label: t.about },
    { href: "/rooms", label: t.rooms },
    { href: "/safari", label: t.safari },
    { href: "/safari/drivers", label: t.drivers },
    { href: "/dining", label: t.food },
    { href: "/guide", label: t.guide },
    { href: "/contact", label: t.contact },
  ];
  const head = "text-[11px] font-semibold text-stone-200 uppercase tracking-[0.25em] font-mono";

  return (
    <footer className="relative bg-stone-950 text-stone-400 font-sans select-none">
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 pt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_1.4fr_1fr] gap-x-8 gap-y-12">
        {/* Brand */}
        <div className="space-y-4 sm:col-span-2 lg:col-span-1">
          <Link href="/" className="flex items-center gap-3 text-white">
            <Image src="/brand/logo-128.png" alt="Lily Resort Udawalawe logo" width={128} height={128} className="h-14 w-14 rounded-full ring-1 ring-emerald-700/40" />
            <span className="text-lg font-serif tracking-widest uppercase leading-tight">Lily Safari Resort</span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-stone-400">{t.blurb}</p>
          <p className="inline-flex items-center gap-2 rounded-full border border-stone-800 bg-stone-900/70 px-3 py-1.5 text-xs text-stone-300">
            <span className="flex text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden />
              ))}
            </span>
            {fill(t.rated, { n: SITE.rating.value, c: SITE.rating.count })}
          </p>
          {t.englishOnly && <p className="text-[11px] text-stone-500">{t.englishOnly}</p>}
        </div>

        {/* Explore */}
        <nav aria-label={t.explore} className="space-y-4">
          <h4 className={head}>{t.explore}</h4>
          <ul className="columns-2 gap-6 text-sm sm:columns-1 [&>li]:mb-2.5">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-emerald-400 transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div className="space-y-4">
          <h4 className={head}>{t.contactDesk}</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${SITE.geo.latitude},${SITE.geo.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-400 transition-colors"
              >
                {contact.street}, {contact.locality} {contact.postalCode}, Sri Lanka
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden />
              <a href={`tel:${contact.phone}`} className="hover:text-emerald-400 transition-colors">{contact.phoneDisplay}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden />
              <a href={`mailto:${contact.email}`} className="[overflow-wrap:anywhere] hover:text-emerald-400 transition-colors">{contact.email}</a>
            </li>
          </ul>
        </div>

        {/* Account */}
        <div className="space-y-4">
          <h4 className={head}>{t.account}</h4>
          <p className="text-sm text-stone-400">{t.accountText}</p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-800/50 hover:bg-emerald-900 transition-colors text-sm font-medium"
          >
            {t.signIn} &rarr;
          </Link>
          <Link href="/register" className="block text-center text-xs text-stone-400 hover:text-emerald-400 transition-colors">
            {t.register}
          </Link>
        </div>
      </div>

      {/* Sunset over the ridge, with the herd walking it. Sits at the very
          bottom so the page ends on the park rather than on a line of text. */}
      <Landscape />

      {/* extra bottom padding on phones: the fixed chat launcher sits in the
          bottom-right corner and would otherwise cover this line */}
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 pt-6 pb-24 sm:pb-6 border-t border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-stone-400 font-mono">
        <p>&copy; {new Date().getFullYear()} Lily Safari Resort. {t.rights}</p>
        <p>
          {t.builtWith} <span className="text-stone-300 font-semibold">Platform OS</span> {t.by}{" "}
          <a
            href="https://pulsecraftlabs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-300 hover:text-emerald-400 font-semibold transition-colors underline underline-offset-4"
          >
            PulseCraft Labs
          </a>
        </p>
      </div>

      {/* Mounted here because the footer renders on exactly the guest-facing
          pages — not login, not admin. The widget is fixed-position, so it
          escapes the footer's layout box. */}
      <ChatWidget />
    </footer>
  );
}
