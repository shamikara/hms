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
function Landscape() {
  const elephant = (
    <path d="M6 30c0-9 7-15 17-15 6 0 10 2 13 5 2-3 5-4 8-3 4 1 6 5 5 9l-1 6c0 2-1 3-2 3h-1l1-6c-1 2-2 3-4 3v11h-4v-8h-2v8h-4V41c-3 1-7 1-10 0v12h-4v-8h-2v8H8V38c-1-2-2-4-2-8Zm42 3c1 4 2 9 0 12-1 2-3 1-2-1 1-3 0-6-1-9Z" />
  );
  return (
    <div aria-hidden className="pointer-events-none relative h-40 w-full overflow-hidden sm:h-56">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-900/10 to-amber-700/15" />
      <div className="absolute left-[12%] top-8 h-20 w-20 rounded-full bg-gradient-to-b from-amber-200/40 to-orange-500/20 blur-[1px] sm:h-28 sm:w-28" />
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-full w-full">
        <path d="M0 150 C 180 110 300 130 450 120 S 760 90 900 115 S 1250 100 1440 125 V240 H0Z" className="fill-stone-800" />
        <path d="M0 180 C 220 150 380 175 560 165 S 900 140 1080 160 S 1330 150 1440 165 V240 H0Z" className="fill-stone-900" />
        {/* acacia */}
        <g className="fill-stone-900">
          <rect x="1135" y="120" width="7" height="55" rx="2" />
          <path d="M1138 128 L1112 108 M1138 128 L1166 104" stroke="currentColor" strokeWidth="5" className="stroke-stone-900" />
          <ellipse cx="1140" cy="104" rx="62" ry="13" />
          <ellipse cx="1108" cy="110" rx="26" ry="8" />
          <ellipse cx="1172" cy="99" rx="28" ry="8" />
        </g>
        <path d="M0 205 C 260 190 520 215 760 205 S 1200 195 1440 210 V240 H0Z" className="fill-stone-950" />
      </svg>
      {/* herd on the far ridge */}
      <div className="herd absolute bottom-[45%] left-0 flex items-end gap-1 text-stone-800 sm:bottom-[46%]">
        <svg viewBox="0 0 56 56" className="h-9 w-9 fill-current sm:h-12 sm:w-12">{elephant}</svg>
        <svg viewBox="0 0 56 56" className="h-6 w-6 fill-current sm:h-8 sm:w-8">{elephant}</svg>
        <svg viewBox="0 0 56 56" className="h-8 w-8 fill-current sm:h-11 sm:w-11">{elephant}</svg>
      </div>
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
      <Landscape />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_1.4fr_1fr] gap-x-8 gap-y-12">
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

      {/* Big name, fading into the night */}
      <p
        aria-hidden
        className="pointer-events-none mt-14 px-2 text-center font-serif text-[15vw] uppercase leading-[0.8] tracking-[0.06em] text-transparent bg-gradient-to-b from-emerald-200/15 via-emerald-200/5 to-transparent bg-clip-text lg:text-[13rem]"
      >
        Lily Safari
      </p>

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
