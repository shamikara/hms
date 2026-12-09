"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { HomeDict } from "@/lib/i18n/home";

/**
 * "A morning in the park": three real photographs from Udawalawe, each cut
 * into depth layers (sky and far hills, the middle ground, the foreground).
 * As the visitor scrolls, the camera drifts into each scene: nearer layers
 * grow and move faster than far ones, which reads as real depth. The mouse
 * adds a small sideways look-around.
 *
 * Layers were made from the original photos with a depth model and live in
 * /public/safari-depth (back layer = 0, nearer layers have transparency).
 * With reduced motion the scenes are shown as still photos.
 */

const SCENES = [
  { key: "lake", layers: 2, focus: "50% 45%" },
  { key: "herd", layers: 3, focus: "50% 55%" },
  { key: "family", layers: 2, focus: "50% 60%" },
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export function SafariDepth({ t }: { t: HomeDict["depth"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[][]>(SCENES.map(() => []));
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.dataset.still = "true";
      return;
    }
    const small = window.matchMedia("(max-width: 640px)").matches;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const render = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const p = clamp(-r.top / Math.max(1, travel));
      const n = SCENES.length;
      // smooth the pointer
      tx += (mx - tx) * 0.12;
      ty += (my - ty) * 0.12;

      SCENES.forEach((scene, i) => {
        const local = clamp(p * n - i);
        // fade between scenes around each boundary
        const fadeIn = i === 0 ? 1 : ease(clamp((p * n - i + 0.18) / 0.3));
        const fadeOut = i === n - 1 ? 1 : 1 - ease(clamp((p * n - i - 0.88) / 0.3));
        const opacity = Math.min(fadeIn, fadeOut);
        const el = sceneRefs.current[i];
        if (el) {
          el.style.opacity = String(opacity);
          el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        }
        if (opacity < 0.01) return;

        const count: number = scene.layers;
        layerRefs.current[i].forEach((layer, k) => {
          if (!layer) return;
          const depth = count === 1 ? 0 : k / (count - 1); // 0 far .. 1 near
          // camera moves forward through the scene: near things grow faster
          // kept small on purpose: big differences between layers reveal the filled-in gaps
          const scale = 1.08 + local * (0.04 + depth * (small ? 0.04 : 0.06));
          const y = (0.5 - local) * depth * (small ? 1.5 : 2.5); // vh
          const x = tx * depth * (small ? 0 : 1); // percent
          const yy = ty * depth * (small ? 0 : 0.8);
          layer.style.transform = `translate3d(${x}%, calc(${y}vh + ${yy}%), 0) scale(${scale})`;
        });

        const cap = captionRefs.current[i];
        if (cap) {
          const show = ease(clamp((local - 0.08) / 0.2)) * (i === n - 1 ? 1 : 1 - ease(clamp((local - 0.72) / 0.18)));
          cap.style.opacity = String(show);
          cap.style.transform = `translate3d(0, ${(1 - show) * 24}px, 0)`;
        }
        dotRefs.current[i]?.setAttribute("data-on", String(Math.min(n - 1, Math.floor(p * n)) === i));
      });

      if (Math.abs(mx - tx) > 0.001 || Math.abs(my - ty) > 0.001) raf = requestAnimationFrame(render);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / window.innerWidth - 0.5) * -2;
      my = (e.clientY / window.innerHeight - 0.5) * -2;
      schedule();
    };

    let attached = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !attached) {
        attached = true;
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        window.addEventListener("pointermove", onPointer, { passive: true });
        schedule();
      } else if (!entry.isIntersecting && attached) {
        attached = false;
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        window.removeEventListener("pointermove", onPointer);
      }
    });
    io.observe(section);
    render();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label={t.label}
      className="group/depth relative bg-stone-950 h-[340svh] data-[still=true]:h-auto"
    >
      <div className="sticky top-0 h-svh overflow-hidden group-data-[still=true]/depth:static group-data-[still=true]/depth:h-auto group-data-[still=true]/depth:space-y-1">
        {SCENES.map((scene, i) => {
          const copy = t.scenes[i];
          return (
            <div
              key={scene.key}
              ref={(el) => {
                sceneRefs.current[i] = el;
              }}
              className="absolute inset-0 group-data-[still=true]/depth:relative group-data-[still=true]/depth:h-[80svh] group-data-[still=true]/depth:!opacity-100 group-data-[still=true]/depth:!visible"
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              {Array.from({ length: scene.layers }, (_, k) => (
                <div
                  key={k}
                  ref={(el) => {
                    layerRefs.current[i][k] = el;
                  }}
                  className="absolute inset-0 will-change-transform group-data-[still=true]/depth:!transform-none"
                  style={{ transform: "scale(1.08)" }}
                >
                  <Image
                    src={`/safari-depth/${scene.key}-${k}.webp`}
                    alt={k === 0 ? copy.alt : ""}
                    fill
                    sizes="100vw"
                    quality={80}
                    className="object-cover"
                    style={{ objectPosition: scene.focus }}
                  />
                </div>
              ))}
              {/* readable text over any photo */}
              <div className="absolute inset-0 bg-linear-to-t from-stone-950/85 via-stone-950/15 to-stone-950/40" />

              <div
                ref={(el) => {
                  captionRefs.current[i] = el;
                }}
                className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-16 sm:px-8 sm:pb-20 lg:px-16 group-data-[still=true]/depth:!opacity-100 group-data-[still=true]/depth:!transform-none"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                {i === 0 ? (
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">{t.eyebrow}</p>
                ) : null}
                <p className="font-mono text-sm text-amber-200/90">{copy.time}</p>
                <h2 className="mt-2 max-w-3xl font-serif text-4xl leading-[1.05] text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.4)] sm:text-6xl md:text-7xl">
                  {copy.title}
                </h2>
                <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">{copy.text}</p>
              </div>
            </div>
          );
        })}

        {/* progress */}
        <div aria-hidden className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col gap-3 sm:right-8 group-data-[still=true]/depth:hidden">
          {SCENES.map((s, i) => (
            <span
              key={s.key}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              data-on={i === 0}
              className="h-8 w-[3px] rounded-full bg-white/25 transition-colors duration-300 data-[on=true]:bg-amber-200"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
