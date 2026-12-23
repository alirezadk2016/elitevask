"use client";
import { useEffect, useState } from "react";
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

// Snow made of CSS-animated flakes: the browser runs the movement on the
// compositor (GPU), so the page's main thread does no per-frame work — unlike
// a canvas redrawn from JavaScript. Each flake combines a slow fall with a
// gentle sway; size, opacity, speed and drift come from a depth value so far
// flakes are small, faint and slow and near ones larger and quicker.
function makeFlakes(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const z = Math.pow(Math.random(), 1.5);         // mostly far away
    const near = z > 0.93;                          // a few big soft ones
    const fall = 24 - z * 14 + Math.random() * 5;   // seconds per screen height
    out.push({
      x: Math.random() * 100,                       // vw
      size: Math.round((3 + z * 9) * (near ? 1.7 : 1) * 10) / 10,
      a: Math.round((0.42 + z * 0.48 + Math.random() * 0.08) * (near ? 0.75 : 1) * 100) / 100,
      fall: Math.round(fall * 10) / 10,
      delay: Math.round(Math.random() * fall * 10) / 10,   // negative: already falling
      drift: Math.round(10 + z * 50 + Math.random() * 20), // px of wind over the fall
      sway: Math.round(6 + z * 16 + Math.random() * 6),
      swayDur: Math.round((3 + Math.random() * 3.5) * 10) / 10,
      swayDelay: Math.round(Math.random() * 6 * 10) / 10,
    });
  }
  return out;
}

function Snow() {
  const [flakes, setFlakes] = useState(null);
  useEffect(() => {
    let timer = 0, idle = 0;
    // Start only after the page has loaded and settled, so the snow never
    // competes with the first paint or the booking scripts.
    const begin = () => {
      timer = setTimeout(() => {
        const go = () => {
          const phone = window.innerWidth < 768;
          setFlakes(makeFlakes(phone ? 34 : 70));
        };
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 2000 });
        else go();
      }, 3000);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      window.removeEventListener("load", begin);
    };
  }, []);
  if (!flakes) return null;
  return (
    <div className="season-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="sf"
          style={{ left: `${f.x}vw`, animationDuration: `${f.fall}s`, animationDelay: `-${f.delay}s`, "--drift": `${f.drift}px` }}
        >
          <i
            style={{ width: f.size, height: f.size, opacity: f.a, animationDuration: `${f.swayDur}s`, animationDelay: `-${f.swayDelay}s`, "--sway": `${f.sway}px` }}
          />
        </span>
      ))}
    </div>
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
        <div className="season-badge" role="region" aria-label={en ? "New Year offer" : "Nytårstilbud"}>
          <Link href="/#vaelg" className="season-badge-link" onClick={openBooking}>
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
