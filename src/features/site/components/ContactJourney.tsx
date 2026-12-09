"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Binoculars,
  CheckCircle2,
  Home,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import type { ContactValues } from "@/features/site/validations/site.schema";
import { ENQUIRY_SUBJECTS } from "@/features/enquiries/validations/enquiry.schema";
import { submitEnquiry } from "@/features/enquiries/actions/enquiry.actions";

/**
 * The contact form as a short journey: one question at a time, with a jeep
 * driving a dotted trail to the house as the guest goes. What it sends is the
 * same enquiry as before (Admin > Enquiries + the inbox); the answers to the
 * topic-specific questions are written into the message so staff see them.
 */

type Topic = "room" | "safari" | "food" | "other";

const TOPICS: { id: Topic; subject: (typeof ENQUIRY_SUBJECTS)[number]; label: string; hint: string; icon: typeof BedDouble }[] = [
  { id: "room", subject: "Room enquiry", label: "A room", hint: "Dates, prices, rooms for families", icon: BedDouble },
  { id: "safari", subject: "Safari drive", label: "A safari", hint: "Jeeps, drivers, times", icon: Binoculars },
  { id: "food", subject: "Food or dietary requirements", label: "Food", hint: "Diets, allergies, celebrations", icon: UtensilsCrossed },
  { id: "other", subject: "Something else", label: "Something else", hint: "Anything at all", icon: Sparkles },
];

const STOPS = ["Topic", "Details", "Your note", "You"];

const SAFARI_TIMES = ["Morning", "Afternoon", "Full day", "Not sure yet"];
const FOOD_NEEDS = ["Vegetarian", "Vegan", "Allergies", "Children's meals", "A celebration", "Early breakfast"];

const SUGGESTIONS: Record<Topic, string[]> = {
  room: ["Is there a room for a family of four?", "Can we check in early?", "Do you offer airport pickup?"],
  safari: ["Which time is best for elephants?", "Can we combine it with the Elephant Transit Home?", "Can you pick us up from the resort?"],
  food: ["I have a nut allergy.", "Could you make a birthday cake?", "Can we have breakfast before the safari?"],
  other: ["How do we get there from Ella?", "Is there parking?", "Can you arrange a driver?"],
};

const PLACEHOLDER: Record<Topic, string> = {
  room: "Anything we should know? Children's ages, arrival time, special occasions...",
  safari: "Anything we should know? What you'd love to see, pickup, cameras...",
  food: "Tell us what you need and we'll plan around it...",
  other: "How can we help?",
};

const field =
  "w-full px-4 py-3 rounded-xl bg-stone-950 border border-stone-800 focus:border-emerald-500 focus:outline-none text-sm text-stone-100 placeholder:text-stone-600 transition-colors";
const labelCls = "block text-xs font-mono uppercase text-stone-400 mb-2";

function niceDate(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

function Counter({ label, value, onChange, min = 1, max = 20 }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="inline-flex items-center rounded-xl border border-stone-800 bg-stone-950">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="p-3 text-stone-300 disabled:opacity-30 hover:text-emerald-400">
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-10 text-center text-stone-100 font-medium" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="p-3 text-stone-300 disabled:opacity-30 hover:text-emerald-400">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function Chips({ options, selected, onToggle, single = false }: { options: string[]; selected: string[]; onToggle: (o: string) => void; single?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role={single ? "radiogroup" : "group"}>
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            role={single ? "radio" : "checkbox"}
            aria-checked={on}
            onClick={() => onToggle(o)}
            className={`px-4 py-2 rounded-full border text-sm transition-colors ${
              on ? "border-emerald-500 bg-emerald-500/15 text-emerald-200" : "border-stone-700 text-stone-300 hover:border-stone-500"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** The dotted trail with the jeep. Finished stops can be clicked to go back. */
function Trail({ step, done, onJump }: { step: number; done: boolean; onJump: (s: number) => void }) {
  // Jeep position: on a stop while answering it, at the house when sent.
  const pct = done ? 100 : (step / STOPS.length) * 100;
  return (
    <div className="relative pt-9 pb-7" aria-label={`Step ${Math.min(step + 1, STOPS.length)} of ${STOPS.length}`}>
      <div className="absolute left-3 right-3 top-[46px] border-t-2 border-dashed border-stone-700" aria-hidden />
      <div
        className="absolute left-3 top-[46px] border-t-2 border-emerald-500 transition-[width] duration-700 ease-out motion-reduce:transition-none"
        style={{ width: `calc((100% - 24px) * ${pct / 100})` }}
        aria-hidden
      />
      {/* the jeep */}
      <div
        className="absolute top-0 -translate-x-1/2 transition-[left] duration-700 ease-out motion-reduce:transition-none"
        style={{ left: `calc(12px + (100% - 24px) * ${pct / 100})` }}
        aria-hidden
      >
        <svg viewBox="0 0 40 26" className="h-7 w-11 text-emerald-400 drop-shadow-[0_2px_6px_rgba(16,185,129,0.35)]">
          <path fill="currentColor" d="M5 9h19l4-6h6v6h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-4a4 4 0 0 1 4-4Z" />
          <rect x="7" y="4" width="13" height="2" rx="1" fill="currentColor" />
          <rect x="8" y="4" width="2" height="5" fill="currentColor" />
          <rect x="17" y="4" width="2" height="5" fill="currentColor" />
          <circle cx="9" cy="20" r="4.2" className="fill-stone-950" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="30" cy="20" r="4.2" className="fill-stone-950" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </div>
      <ol className="relative flex justify-between">
        {STOPS.map((label, i) => {
          const reached = done || i < step;
          const current = !done && i === step;
          return (
            <li key={label} className="flex flex-col items-center w-0">
              <button
                type="button"
                disabled={!reached}
                onClick={() => onJump(i)}
                aria-current={current ? "step" : undefined}
                aria-label={reached ? `Back to ${label}` : label}
                className={`h-3.5 w-3.5 rounded-full border-2 transition-colors ${
                  reached ? "bg-emerald-500 border-emerald-500 hover:scale-125" : current ? "bg-stone-950 border-emerald-400" : "bg-stone-950 border-stone-600"
                }`}
              />
              <span className={`mt-2 whitespace-nowrap text-[10px] sm:text-[11px] font-mono uppercase tracking-wider ${current ? "text-emerald-300" : "text-stone-500"}`}>
                {label}
              </span>
            </li>
          );
        })}
        <li className="flex flex-col items-center w-0" aria-hidden>
          <Home className={`h-4 w-4 -mt-0.5 ${done ? "text-emerald-400" : "text-stone-600"}`} />
          <span className="mt-1.5 whitespace-nowrap text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-stone-500">Lily</span>
        </li>
      </ol>
    </div>
  );
}

export function ContactJourney({ contact }: { contact: ContactValues }) {
  const [step, setStep] = useState(0);
  const [topic, setTopic] = useState<Topic | null>(null);

  // details
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [safariTime, setSafariTime] = useState<string[]>([]);
  const [safariDate, setSafariDate] = useState("");
  const [people, setPeople] = useState(2);
  const [foodNeeds, setFoodNeeds] = useState<string[]>([]);
  const [otherDates, setOtherDates] = useState("");

  // note + you
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to each new question, so keyboard and screen-reader users follow along.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, sentTo]);

  const today = new Date().toISOString().slice(0, 10);
  const topicInfo = TOPICS.find((t) => t.id === topic);
  const whatsapp = `https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent("Hello! I have a question about staying at Lily Safari Resort.")}`;

  /** Dates in the short "travel dates" field staff see in the enquiry list. */
  const travelDates = (() => {
    if (topic === "room" && checkIn) return `${niceDate(checkIn)}${checkOut ? ` – ${niceDate(checkOut)}` : ""} · ${adults} adult${adults === 1 ? "" : "s"}`;
    if (topic === "safari" && safariDate) return niceDate(safariDate);
    if (otherDates.trim()) return otherDates.trim();
    return "";
  })().slice(0, 80);

  /** The answers to this topic's questions, as lines at the top of the message. */
  const detailLines = (() => {
    const lines: string[] = [];
    if (topic === "room") {
      if (checkIn) lines.push(`Dates: ${niceDate(checkIn)}${checkOut ? ` to ${niceDate(checkOut)}` : ""}`);
      lines.push(`Adults: ${adults}`);
    }
    if (topic === "safari") {
      if (safariTime.length) lines.push(`Safari: ${safariTime[0]}`);
      if (safariDate) lines.push(`Date: ${niceDate(safariDate)}`);
      lines.push(`People: ${people}`);
    }
    if (topic === "food" && foodNeeds.length) lines.push(`Food: ${foodNeeds.join(", ")}`);
    return lines;
  })();

  const message = [detailLines.join("\n"), note.trim()].filter(Boolean).join("\n\n");
  const datesBad = topic === "room" && checkIn !== "" && checkOut !== "" && checkOut <= checkIn;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const noteOk = message.trim().length >= 5 && (note.trim().length > 0 || detailLines.length > 0);

  const canNext = [topic !== null, !datesBad, noteOk, name.trim().length >= 2 && emailOk][step];

  const pickTopic = (t: Topic) => {
    setTopic(t);
    setStep(1);
  };

  const send = () => {
    if (!topicInfo) return;
    setError(null);
    startTransition(async () => {
      const result = await submitEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: topicInfo.subject,
        travelDates,
        message,
        website,
      });
      if (result.success) setSentTo(email.trim());
      else setError(result.error ?? "Your message could not be sent. Please try again.");
    });
  };

  const restart = () => {
    setSentTo(null);
    setStep(0);
    setTopic(null);
    setNote("");
    setSafariTime([]);
    setFoodNeeds([]);
    setCheckIn("");
    setCheckOut("");
    setSafariDate("");
    setOtherDates("");
  };

  const heading = (text: string, sub?: string) => (
    <div className="mb-6">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl sm:text-3xl font-serif text-white outline-none">
        {text}
      </h2>
      {sub && <p className="text-sm text-stone-400 mt-1.5">{sub}</p>}
    </div>
  );

  const bookHref = (() => {
    const q = new URLSearchParams();
    if (checkIn) q.set("checkIn", checkIn);
    if (checkOut) q.set("checkOut", checkOut);
    q.set("guests", String(Math.min(adults, 6)));
    return `/book?${q}`;
  })();

  return (
    <div className="relative bg-stone-900/60 p-6 sm:p-10 rounded-2xl border border-stone-800 shadow-2xl">
      {/* Shortcuts for people who would rather not type */}
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-xs text-stone-500 mr-1">Quickest:</span>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 hover:bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors">
          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-stone-700 hover:border-emerald-600 px-3.5 py-1.5 text-xs font-medium text-stone-200 transition-colors">
          <Phone className="w-3.5 h-3.5" /> {contact.phoneDisplay}
        </a>
      </div>

      <Trail step={step} done={!!sentTo} onJump={(s) => !sentTo && setStep(s)} />

      {sentTo ? (
        <div className="py-6 text-center space-y-4" role="status">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-serif text-white outline-none">
            You&apos;ve arrived. Your message is with the team
          </h2>
          <p className="text-sm text-stone-400 max-w-md mx-auto">
            We usually reply within a day. A copy is on its way to <span className="text-stone-200">{sentTo}</span> (check
            the spam folder if you don&apos;t see it). For anything urgent, call or WhatsApp{" "}
            <a href={`tel:${contact.phone}`} className="text-emerald-400 hover:underline">{contact.phoneDisplay}</a>.
          </p>
          <button type="button" onClick={restart} className="mt-2 px-5 py-2.5 rounded-xl border border-stone-700 text-xs font-medium text-stone-300 hover:border-emerald-600 hover:text-emerald-400 transition-colors">
            Ask something else
          </button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!canNext || isPending) return;
            if (step < 3) setStep(step + 1);
            else send();
          }}
        >
          {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>

          <div key={step} className="animate-in fade-in slide-in-from-right-4 duration-500 motion-reduce:animate-none">
            {step === 0 && (
              <>
                {heading("What can we help with?", "Pick one. It takes about a minute, and goes straight to the team at the house.")}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TOPICS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => pickTopic(t.id)}
                      className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 ${
                        topic === t.id ? "border-emerald-500 bg-emerald-500/10" : "border-stone-800 bg-stone-950/60 hover:border-emerald-600/60"
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-950 text-emerald-400 group-hover:bg-emerald-900">
                        <t.icon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-medium text-stone-100">{t.label}</span>
                        <span className="block text-xs text-stone-500 mt-0.5">{t.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && topic === "room" && (
              <>
                {heading("When are you thinking of coming?", "Rough dates are fine. Leave them blank if you're not sure yet.")}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="j-in" className={labelCls}>Check in</label>
                    <input id="j-in" type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={field} />
                  </div>
                  <div>
                    <label htmlFor="j-out" className={labelCls}>Check out</label>
                    <input id="j-out" type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={field} />
                  </div>
                </div>
                {datesBad && <p className="mt-2 text-xs text-amber-400">Check-out needs to be after check-in.</p>}
                <div className="mt-5">
                  <Counter label="Adults" value={adults} onChange={setAdults} />
                </div>
                {checkIn && checkOut && !datesBad && (
                  <p className="mt-6 rounded-xl border border-emerald-800/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-100">
                    Just want a room? You can{" "}
                    <Link href={bookHref} className="font-semibold text-emerald-300 underline underline-offset-4">
                      see prices and book these dates now
                    </Link>
                    , or carry on and ask us first.
                  </p>
                )}
              </>
            )}

            {step === 1 && topic === "safari" && (
              <>
                {heading("Tell us about your safari", "Udawalawe is open 6am to 6pm. We'll confirm the time and price with you.")}
                <span className={labelCls}>When in the day?</span>
                <Chips options={SAFARI_TIMES} selected={safariTime} single onToggle={(o) => setSafariTime(safariTime[0] === o ? [] : [o])} />
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label htmlFor="j-safari-date" className={labelCls}>Which day? (optional)</label>
                    <input id="j-safari-date" type="date" min={today} value={safariDate} onChange={(e) => setSafariDate(e.target.value)} className={field} />
                  </div>
                  <Counter label="People" value={people} onChange={setPeople} max={12} />
                </div>
              </>
            )}

            {step === 1 && topic === "food" && (
              <>
                {heading("What should the kitchen know?", "Tick anything that applies. You can add details next.")}
                <Chips
                  options={FOOD_NEEDS}
                  selected={foodNeeds}
                  onToggle={(o) => setFoodNeeds(foodNeeds.includes(o) ? foodNeeds.filter((x) => x !== o) : [...foodNeeds, o])}
                />
                <div className="mt-5 max-w-sm">
                  <label htmlFor="j-food-dates" className={labelCls}>Your dates (optional)</label>
                  <input id="j-food-dates" type="text" value={otherDates} maxLength={80} onChange={(e) => setOtherDates(e.target.value)} placeholder="e.g. 15 – 18 March" className={field} />
                </div>
              </>
            )}

            {step === 1 && topic === "other" && (
              <>
                {heading("Are you coming on particular dates?", "Optional. It helps us give you the right answer.")}
                <div className="max-w-sm">
                  <label htmlFor="j-other-dates" className={labelCls}>Your dates</label>
                  <input id="j-other-dates" type="text" value={otherDates} maxLength={80} onChange={(e) => setOtherDates(e.target.value)} placeholder="e.g. 15 – 18 March, or not sure yet" className={field} />
                </div>
              </>
            )}

            {step === 2 && topic && (
              <>
                {heading("Anything else we should know?", detailLines.length ? "Optional. We already have your answers so far." : "A line or two is plenty.")}
                <label htmlFor="j-note" className="sr-only">Your message</label>
                <textarea id="j-note" rows={5} value={note} maxLength={3500} onChange={(e) => setNote(e.target.value)} placeholder={PLACEHOLDER[topic]} className={`${field} resize-none`} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTIONS[topic].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNote((n) => (n.trim() ? `${n.trim()}\n${s}` : s))}
                      className="px-3 py-1.5 rounded-full border border-dashed border-stone-700 text-xs text-stone-400 hover:border-emerald-600 hover:text-emerald-300 transition-colors"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && topicInfo && (
              <>
                {heading("Last stop: where should we reply?")}
                {error && (
                  <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="j-name" className={labelCls}>Your name *</label>
                    <input id="j-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
                  </div>
                  <div>
                    <label htmlFor="j-email" className={labelCls}>Email *</label>
                    <input id="j-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="So we can reply" className={field} />
                  </div>
                  <div className="sm:col-span-2 sm:max-w-xs">
                    <label htmlFor="j-phone" className={labelCls}>Phone / WhatsApp (optional)</label>
                    <input id="j-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 123 4567" className={field} />
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-stone-800 bg-stone-950/60 p-4 text-sm">
                  <p className="text-xs font-mono uppercase tracking-wider text-stone-500 mb-2">Your message</p>
                  <p className="text-stone-200 font-medium">{topicInfo.subject}</p>
                  {travelDates && <p className="text-stone-400 text-xs mt-0.5">{travelDates}</p>}
                  <p className="mt-2 whitespace-pre-line text-stone-400 line-clamp-6">{message}</p>
                </div>
              </>
            )}
          </div>

          {/* Back / next */}
          {step > 0 && (
            // On phones Next is full width with its label centred, so the
            // floating chat button in the corner never sits on top of it.
            <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl text-sm text-stone-300 hover:text-white">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="submit"
                disabled={!canNext || isPending}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 sm:py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {step < 3 ? (
                  <>
                    {step === 1 && !detailLines.length && !travelDates ? "Skip" : "Next"} <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> {isPending ? "Sending..." : "Send to the team"}
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
