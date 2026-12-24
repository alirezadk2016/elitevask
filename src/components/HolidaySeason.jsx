"use client";
import { useEffect, useRef, useState } from "react";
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

function Deer({ back }) {
  return (
    <g className={back ? "sl-deer sl-deer-back" : "sl-deer"}>
      <ellipse cx="4" cy="22" rx="5" ry="3.4" fill="#f3e6d3" transform="rotate(-25 4 22)" />
      <path d="M14 34 L5 41 L-3 40" stroke="#6b4429" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 35 L12 45 L5 47" stroke="#7a4e30" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 33 L52 40 L59 37" stroke="#6b4429" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M39 35 L47 45 L55 45" stroke="#7a4e30" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 24 C8 14 22 11 34 13 C44 14 50 19 49 27 C48 35 38 38 26 38 C14 38 5 33 6 24 Z" fill="#8b5a36" />
      <path d="M14 33 C22 37 34 37 42 33 C38 37 30 39 25 39 C20 39 16 37 14 33 Z" fill="#c69a6b" />
      <path d="M40 17 C44 10 48 4 53 1 L60 5 C56 11 52 18 49 25 Z" fill="#8b5a36" />
      <path d="M51 -1 C55 -6 63 -6 69 -2 C73 1 74 4 72 6 C68 8 62 8 57 7 C53 6 50 3 51 -1 Z" fill="#94603a" />
      <ellipse cx="70.5" cy="3.4" rx="3.6" ry="3" fill="#d8b48a" />
      <circle cx="73.2" cy="2.6" r="1.7" fill="#2a1a10" />
      <circle cx="60.5" cy="-1.5" r="1.2" fill="#1d130c" />
      <path d="M54 -3 C51 -6 49 -9 50 -11 C53 -10 55 -7 56 -4 Z" fill="#6b4429" />
      <g stroke="#e2c79a" strokeWidth="1.9" fill="none" strokeLinecap="round">
        <path d="M57 -4 C55 -11 50 -16 44 -18" />
        <path d="M53 -11 C50 -11 47 -9 45 -7" />
        <path d="M50 -15 C50 -19 49 -22 47 -24" />
        <path d="M61 -5 C62 -12 60 -18 56 -22" />
        <path d="M61 -13 C64 -14 66 -17 67 -20" />
      </g>
      <path d="M41 16 C45 22 46 29 43 36" stroke="#c62828" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="45.5" cy="27" r="2.4" fill="#f5c542" stroke="#b8860b" strokeWidth=".6" />
    </g>
  );
}

// Santa in his sleigh, pulled by two reindeer; the offer is written on the
// sleigh. Drawn in SVG so it is sharp on every screen and the text is real
// text (Danish or English). Original drawing, no third-party artwork.
function SantaSleigh({ text }) {
  return (
    <svg className="sl-svg" viewBox="-8 -4 300 152" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="evsl-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e53935" /><stop offset="1" stopColor="#a51d1d" />
        </linearGradient>
        <linearGradient id="evsl-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#f2b93b" /><stop offset="1" stopColor="#ffe08a" />
        </linearGradient>
      </defs>
      <g className="sl-fly">
        <g className="sl-trail">
          <circle cx="6" cy="118" r="2.2" fill="#fff6c8" opacity=".9" />
          <circle cx="-2" cy="104" r="1.5" fill="#fff6c8" opacity=".7" />
          <circle cx="14" cy="132" r="1.3" fill="#fff6c8" opacity=".6" />
          <path d="M22 140 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 z" fill="#fff1b0" />
        </g>
        <g stroke="#f2c14e" strokeWidth="1.3" fill="none" opacity=".95">
          <path d="M140 78 C170 80 200 86 228 92" />
          <path d="M140 79 C176 72 214 68 254 69" />
        </g>
        <g transform="translate(206 40) scale(1.08)"><Deer back /></g>
        <g transform="translate(180 62) scale(1.12)"><Deer /></g>
        <path d="M26 74 C20 58 30 44 44 44 C58 44 64 58 60 74 Z" fill="#7b5534" />
        <path d="M36 46 C40 40 48 40 52 46" stroke="#5c3d22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="30" y="34" width="15" height="13" rx="2" fill="#2e9e5b" />
        <rect x="36.3" y="34" width="2.4" height="13" fill="#ffd54f" />
        <rect x="44" y="28" width="13" height="18" rx="2" fill="#f2b93b" />
        <rect x="49.3" y="28" width="2.4" height="18" fill="#e53935" />
        <g className="sl-santa">
          <path d="M68 92 C62 70 70 54 88 52 C106 54 114 70 108 92 Z" fill="#d32f2f" />
          <path d="M86 54 L90 54 L90 92 L86 92 Z" fill="#fff" opacity=".9" />
          <path d="M104 66 C116 66 126 70 134 76" stroke="#c62828" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M128 72 C131 74 133 75 135 77" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".95" />
          <circle cx="140" cy="79" r="5" fill="#2e7d32" />
          <circle cx="88" cy="38" r="12" fill="#f8cfae" />
          <circle cx="80.5" cy="41" r="2.6" fill="#f4a3a0" opacity=".8" />
          <circle cx="95.5" cy="41" r="2.6" fill="#f4a3a0" opacity=".8" />
          <circle cx="84" cy="36.5" r="1.4" fill="#2b2b2b" />
          <circle cx="92" cy="36.5" r="1.4" fill="#2b2b2b" />
          <circle cx="88" cy="40" r="2.2" fill="#f1a98a" />
          <path d="M75 40 C74 52 80 63 88 64 C96 63 102 52 101 40 C97 46 93 47 88 47 C83 47 79 46 75 40 Z" fill="#fff" />
          <path d="M80 44 C83 41 86 42 88 44 C90 42 93 41 96 44 C93 46 90 46 88 45 C86 46 83 46 80 44 Z" fill="#f1f1f1" />
          <path d="M76 30 C76 18 86 12 96 14 C104 16 110 20 113 27 L102 26 C100 28 99 30 99 31 Z" fill="#d32f2f" />
          <rect x="74" y="27" width="28" height="7.5" rx="3.75" fill="#fff" />
          <circle cx="114" cy="28" r="4.6" fill="#fff" />
        </g>
        <path d="M14 122 L150 122 C170 122 178 110 176 96 C175 88 168 84 161 86 C156 88 155 94 160 96 C158 100 150 98 142 98 L46 98 L40 70 C38 58 26 56 18 62 C10 68 10 84 12 96 Z"
          fill="url(#evsl-red)" stroke="url(#evsl-gold)" strokeWidth="2.4" strokeLinejoin="round" />
        <g stroke="url(#evsl-gold)" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M8 140 L160 140 C176 140 186 132 186 120 C186 112 180 109 175 112" />
          <path d="M8 140 C0 140 -2 132 4 130" />
          <path d="M44 122 L40 140" />
          <path d="M126 122 L122 140" />
        </g>
        <text x="90" y="119" textAnchor="middle" className="sl-text">{text}</text>
      </g>
    </svg>
  );
}

export default function HolidaySeason() {
  const pathname = usePathname() || "/";
  const en = useLang() === "en";
  const [on, setOn] = useState(false);
  const [motion, setMotion] = useState(false);
  const [badge, setBadge] = useState(false);
  const key = `campaign-closed:${CAMPAIGN.id}`;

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
    try { closed = localStorage.getItem(key) === "1"; } catch {}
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
    try { localStorage.setItem(key, "1"); } catch {}
  };

  return (
    <>
      {motion && <Snow />}
      {badge && (
        <div className="season-badge season-sleigh" role="region" aria-label={en ? "New Year offer" : "Nytårstilbud"}>
          <Link href="/#vaelg" className="season-sleigh-link" onClick={openBooking}
            aria-label={en ? `New Year discount ${CAMPAIGN.discountPct}% – book by ${until}, deducted automatically` : `Nytårsrabat ${CAMPAIGN.discountPct} % – book senest ${until}, trækkes fra automatisk`}>
            <SantaSleigh text={en ? `New Year ${CAMPAIGN.discountPct}% off` : `Nytårsrabat ${CAMPAIGN.discountPct} %`} />
            <span className="season-sleigh-cap">{en ? `Book by ${until}` : `Book senest ${until}`}</span>
          </Link>
          <button type="button" className="season-badge-x season-sleigh-x" onClick={close} aria-label={en ? "Close offer" : "Luk tilbud"}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
    </>
  );
}
