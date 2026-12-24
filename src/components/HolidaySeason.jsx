"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/useLang";
import { CAMPAIGN, campaignActive, cphToday } from "@/lib/campaign";

/* Seasonal snow + New Year discount badge (dates in src/lib/campaign.js).
 *
 * - Renders nothing on the server and nothing outside the campaign dates, so
 *   it cannot affect SEO HTML or hydration, and it switches itself off.
 * - Never on /admin or /portal.
 * - The snow is a single pointer-events:none canvas under the header, chat and
 *   mobile booking bar; it pauses in background tabs and is skipped entirely
 *   for visitors who ask for reduced motion.
 * - The badge links to the booking section and can be closed (remembered per
 *   campaign in this browser). */

const DANISH_MONTHS = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Snow drawn on one canvas with a simple physical model, so it reads as real
// snowfall rather than dots on a loop:
//  - depth of field: many tiny sharp flakes far away, fewer soft mid ones,
//    and a few large out-of-focus "bokeh" flakes close to the camera;
//  - one shared, gusting wind that near flakes feel more than far ones;
//  - each flake meanders on its own irregular path (two random sine
//    velocities, integrated) and flutters slightly in speed.
// Pre-rendered sprites keep the per-frame cost to a few drawImage calls; it
// starts after load + idle, pauses in background tabs, and is not rendered at
// all for visitors who ask for reduced motion.
function sprite(core, mid, edge) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(core, "rgba(255,255,255,0.92)");
  gr.addColorStop(mid, "rgba(240,247,255,0.35)");
  gr.addColorStop(edge, "rgba(240,247,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const SHARP = sprite(0.32, 0.55, 0.7);   // distant: crisp speck
    const SOFT = sprite(0.18, 0.5, 0.85);    // middle distance
    const BOKEH = sprite(0.05, 0.4, 1);      // close to the camera, out of focus
    let w = 0, h = 0, flakes = [], raf = 0, last = 0, started = 0, drawn = 0, time = 0;
    let startTimer = 0, idle = 0, minFrame = 16;

    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = (anywhere) => {
      const z = Math.pow(Math.random(), 1.4);            // 0 far … 1 near
      const bokeh = z > 0.9;
      const r = bokeh ? rnd(6, 13) : 1.0 + z * 2.8 + Math.random() * 0.6;
      return {
        z, bokeh, r,
        img: bokeh ? BOKEH : z > 0.45 ? SOFT : SHARP,
        x: rnd(-60, w + 60),
        y: anywhere ? rnd(-20, h) : rnd(-60, -10),
        vy: 20 + Math.pow(z, 1.3) * 105 + Math.random() * 12,   // px/s
        a: bokeh ? rnd(0.16, 0.32) : rnd(0.65, 0.95) * (0.8 + z * 0.25),
        f1: rnd(0.25, 0.9), p1: rnd(0, 6.3), a1: rnd(6, 18) * (0.4 + z),
        f2: rnd(0.9, 2.2), p2: rnd(0, 6.3), a2: rnd(2, 7) * (0.4 + z),
        f3: rnd(0.6, 1.6), p3: rnd(0, 6.3),
      };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const phone = w < 768;
      minFrame = phone ? 24 : 15;                          // ~40 fps phone, ~60 desktop
      const target = Math.round(Math.min(phone ? 80 : 170, Math.max(phone ? 62 : 45, (w * h) / 8500)));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    };
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      if (t - drawn < minFrame) return;
      drawn = t;
      if (!started) started = t;
      if (!last) last = t;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      time += dt;
      // Shared, gusting breeze (incommensurate sines ≈ smooth noise).
      const wind = 7 + 13 * Math.sin(time * 0.13) + 7 * Math.sin(time * 0.31 + 1.7) + 4 * Math.sin(time * 0.71 + 0.4);
      const fade = Math.min(1, (t - started) / 2500);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const vx = wind * (0.3 + f.z * 1.1)
          + f.a1 * Math.sin(f.f1 * time + f.p1)
          + f.a2 * Math.sin(f.f2 * time + f.p2);
        f.x += vx * dt;
        f.y += f.vy * (1 + 0.14 * Math.sin(f.f3 * time + f.p3)) * dt;
        if (f.y - f.r * 3 > h) Object.assign(f, make(false));
        if (f.x > w + 70) f.x -= w + 140;
        else if (f.x < -70) f.x += w + 140;
        const d = f.r * (f.bokeh ? 3 : 3.2);
        ctx.globalAlpha = f.a * fade;
        ctx.drawImage(f.img, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };
    const onVis = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    };
    const begin = () => {
      startTimer = setTimeout(() => {
        const go = () => {
          resize();
          raf = requestAnimationFrame(frame);
          window.addEventListener("resize", resize);
          document.addEventListener("visibilitychange", onVis);
        };
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 2000 });
        else go();
      }, 2500);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      clearTimeout(startTimer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      window.removeEventListener("load", begin);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return <canvas ref={ref} className="season-snow" aria-hidden="true" />;
}

// Santa in his sleigh with two reindeer (AI-generated image, background
// removed, public/season/santa-sleigh.webp, 760x332). The discount is real
// text laid over the sleigh's red side panel, so it follows the language.
function SantaSleigh() {
  return (
    <span className="sl-art">
      <Image src="/season/santa-sleigh.webp" width={760} height={332} alt="" draggable={false}
        sizes="(max-width: 768px) 250px, 380px" quality={80} />
      <span className="sl-pct" aria-hidden="true">−{CAMPAIGN.discountPct} %</span>
    </span>
  );
}

export default function HolidaySeason() {
  const pathname = usePathname() || "/";
  const en = useLang() === "en";
  const [on, setOn] = useState(false);
  const [motion, setMotion] = useState(false);
  const [badge, setBadge] = useState(false);
  // ":sleigh": the badge was redesigned as Santa's sleigh, so visitors who
  // closed the earlier plain badge get to see the new one once.
  const key = `campaign-closed:${CAMPAIGN.id}:sleigh`;

  const excluded = pathname.startsWith("/admin") || pathname.startsWith("/portal");

  useEffect(() => {
    if (excluded || !campaignActive(cphToday())) return;
    // Client-only by design: the date check and the motion preference are only
    // known in the browser, and nothing here belongs in the server HTML.
    /* eslint-disable react-hooks/set-state-in-effect */
    setOn(true);
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    /* eslint-enable react-hooks/set-state-in-effect */
    let closed = false;
    // Closing hides the sleigh for this visit only (sessionStorage): the
    // next visit shows it again, so nobody misses it for the rest of the
    // campaign because of one tap on ×.
    try { closed = sessionStorage.getItem(key) === "1"; } catch {}
    if (closed) return;
    // Desktop: show shortly after the snow starts. Phone: wait until the
    // visitor has scrolled a little, so the badge never sits on top of the
    // first screen's booking/call buttons.
    const phone = window.matchMedia("(max-width: 768px)").matches;
    let shown = false;
    const show = () => { if (!shown) { shown = true; setBadge(true); } };
    const onScroll = () => { if (window.scrollY > 320) show(); };
    const t = phone ? 0 : setTimeout(show, 4200);
    if (phone) window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", onScroll); };
  }, [excluded, key]);

  if (!on) return null;

  const [, m, d] = CAMPAIGN.end.split("-").map(Number);
  const until = en ? `${d} ${EN_MONTHS[m - 1]}` : `${d}. ${DANISH_MONTHS[m - 1]}`;
  // On the home page open the booking guide in place (the same as the header's
  // "Book nu"); from other pages the link goes to "/#vaelg", which opens it on
  // arrival (siteInit.js).
  const openBooking = (e) => {
    if (pathname !== "/") return;
    const book = document.querySelector("[data-book]");
    if (book) { e.preventDefault(); book.click(); }
  };
  const close = () => {
    setBadge(false);
    try { sessionStorage.setItem(key, "1"); } catch {}
  };

  return (
    <>
      {motion && <Snow />}
      {badge && (
        <div className="season-badge season-sleigh" role="region" aria-label={en ? "New Year offer" : "Nytårstilbud"}>
          <Link href="/#vaelg" className="season-sleigh-link" onClick={openBooking}
            aria-label={en ? `New Year discount ${CAMPAIGN.discountPct}% – book by ${until}, deducted automatically` : `Nytårsrabat ${CAMPAIGN.discountPct} % – book senest ${until}, trækkes fra automatisk`}>
            <SantaSleigh />
            <span className="season-sleigh-cap"><strong>{en ? "New Year discount" : "Nytårsrabat"}</strong> · {en ? `book by ${until}` : `book senest ${until}`}</span>
          </Link>
          <button type="button" className="season-badge-x season-sleigh-x" onClick={close} aria-label={en ? "Close offer" : "Luk tilbud"}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
    </>
  );
}
