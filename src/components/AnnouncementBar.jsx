import { getSettings } from "@/lib/getSettings";
import { applySettings, DEFAULT_SETTINGS } from "@/lib/settings";
const HTML = `<!-- ANNOUNCEMENT BAR -->
<div class="ann-bar">
  <div class="ann-inner">
    <span class="ann-pulse"></span>
    <span class="ann-text">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
      <strong data-i18n="ann_main">Betal først når bilen er ren</strong>
      <span class="ann-sep">·</span>
      <span class="ann-sub" data-i18n="ann_sub">Ingen forudbetaling – 100% tilfredshedsgaranti</span>
    </span>
    <a href="https://dk.trustpilot.com/review/elite-vask.dk" target="_blank" rel="noopener" class="ann-tp" aria-label="Se vores anmeldelser – Trustpilot" data-i18n-aria="ann_tp_aria" title="Trustpilot">
      <span class="ann-tp-cta" data-i18n="ann_tp_cta">Se vores anmeldelser</span>
      <span class="ann-tp-word"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect width="24" height="24" rx="3" fill="#00b67a"/><path fill="#fff" d="M12 4.5l1.97 4.78 5.15.42-3.92 3.36 1.2 5.02L12 15.78 7.6 18.5l1.2-5.02L4.88 9.7l5.15-.42z"/></svg>Trustpilot</span>
      <span class="ann-tp-stars" aria-hidden="true">
        <svg viewBox="0 0 127 24" height="13" aria-hidden="true">
          <g>
            <rect width="24" height="24" rx="2.5" fill="#00b67a"/><path fill="#fff" d="M12 5l1.8 4.35 4.7.38-3.57 3.06 1.09 4.58L12 14.9 7.98 17.37l1.09-4.58L5.5 9.73l4.7-.38z"/>
            <rect x="25.75" width="24" height="24" rx="2.5" fill="#00b67a"/><path fill="#fff" d="M37.75 5l1.8 4.35 4.7.38-3.57 3.06 1.09 4.58-4.02-2.47-4.02 2.47 1.09-4.58-3.57-3.06 4.7-.38z"/>
            <rect x="51.5" width="24" height="24" rx="2.5" fill="#00b67a"/><path fill="#fff" d="M63.5 5l1.8 4.35 4.7.38-3.57 3.06 1.09 4.58-4.02-2.47-4.02 2.47 1.09-4.58-3.57-3.06 4.7-.38z"/>
            <rect x="77.25" width="24" height="24" rx="2.5" fill="#00b67a"/><path fill="#fff" d="M89.25 5l1.8 4.35 4.7.38-3.57 3.06 1.09 4.58-4.02-2.47-4.02 2.47 1.09-4.58-3.57-3.06 4.7-.38z"/>
            <rect x="103" width="24" height="24" rx="2.5" fill="#00b67a"/><path fill="#fff" d="M115 5l1.8 4.35 4.7.38-3.57 3.06 1.09 4.58-4.02-2.47-4.02 2.47 1.09-4.58-3.57-3.06 4.7-.38z"/>
          </g>
        </svg>
      </span>
    </a>
  </div>
</div>`;
export default async function AnnouncementBar() {
  const s = await getSettings();
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const html = HTML
    .replace(`>${DEFAULT_SETTINGS.annMain.da}<`, `>${esc(s.annMain.da)}<`)
    .replace(`>${DEFAULT_SETTINGS.annSub.da}<`, `>${esc(s.annSub.da)}<`);
  return <div dangerouslySetInnerHTML={{ __html: applySettings(html, s) }} />;
}
