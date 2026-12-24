"use client";
import { useEffect } from "react";
import { initSite } from "@/lib/siteInit";

// Replay the last tap made before the script was ready (see EARLY_TAPS in
// app/page.js). Car cards are re-rendered by initSite, so find the new card.
function replayEarlyTap() {
  window.__evReady = true;
  const q = window.__evEarly || [];
  window.__evEarly = [];
  let t = q[q.length - 1];
  if (!t) return;
  if (!document.contains(t)) {
    const id = t.classList && t.classList.contains("car") ? t.dataset.id : null;
    t = id ? document.querySelector(`#carGrid .car[data-id="${id}"]`) : null;
  }
  if (t) setTimeout(() => t.click(), 0);
}

export default function SiteScripts() {
  useEffect(() => {
    async function run() {
      let overrides = null;
      // The home page embeds the content in its HTML (SiteContentData), so
      // the page works at once. Fetch only if it is missing.
      const el = document.getElementById("ev-site-content");
      if (el) {
        try { overrides = JSON.parse(el.textContent || "{}"); } catch {}
      }
      if (!overrides) {
        overrides = {};
        try {
          const r = await fetch('/api/site-content');
          if (r.ok) overrides = await r.json();
        } catch {}
      }
      try { initSite(overrides); } catch (e) { console.error("[siteInit]", e); }
      finally { replayEarlyTap(); }
    }
    run();
  }, []);
  return null;
}
