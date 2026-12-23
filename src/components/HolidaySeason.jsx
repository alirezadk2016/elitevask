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

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0, started = 0, drawn = 0, startTimer = 0;

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10 - Math.random() * 40,
      r: 0.8 + Math.random() * 2.2,
      vy: 18 + Math.random() * 34,          // px per second — slow, gentle
      sway: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.5,
    });
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.max(14, Math.min(80, Math.round((w * h) / 16000)));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    };
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      // ~25 fps is plenty for slow snow and keeps the main-thread cost low.
      if (t - drawn < 40) return;
      drawn = t;
      if (!last) { last = t; started = t; }
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const fade = Math.min(1, (t - started) / 1800);   // ease the snow in
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y - f.r > h) Object.assign(f, make(false));
        ctx.globalAlpha = f.a * fade;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const onVis = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    };
    // Start only after the page has loaded and settled, so the snow never
    // competes with the first paint or the booking scripts.
    const begin = () => {
      startTimer = setTimeout(() => {
        resize();
        raf = requestAnimationFrame(frame);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", onVis);
      }, 3500);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      clearTimeout(startTimer);
      window.removeEventListener("load", begin);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return <canvas ref={ref} className="season-snow" aria-hidden="true" />;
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
  const close = () => {
    setBadge(false);
    try { localStorage.setItem(key, "1"); } catch {}
  };

  return (
    <>
      {motion && <Snow />}
      {badge && (
        <div className="season-badge" role="region" aria-label={en ? "New Year offer" : "Nytårstilbud"}>
          <Link href="/#vaelg" className="season-badge-link">
            <span className="season-badge-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11" />
                <path d="M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3 9.8l3.4.9-.9 3.4M21 14.2l-3.4-.9.9-3.4M3 14.2l3.4-.9-.9-3.4M21 9.8l-3.4.9.9 3.4" />
              </svg>
            </span>
            <span className="season-badge-txt">
              <strong>{en ? `New Year discount ${CAMPAIGN.discountPct}%` : `Nytårsrabat ${CAMPAIGN.discountPct} %`}</strong>
              <span>{en ? `Book by ${until} – deducted automatically` : `Book senest ${until} – trækkes fra automatisk`}</span>
            </span>
          </Link>
          <button type="button" className="season-badge-x" onClick={close} aria-label={en ? "Close offer" : "Luk tilbud"}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
    </>
  );
}
