import { unstable_cache } from 'next/cache';
import { kv } from '@vercel/kv';
import { normalizeHours } from './hours';
import { normalizeSettings } from './settings';

// FAQ, prices, add-ons, opening hours and company settings for the home
// page's script (siteInit.js). Read on the server and embedded in the home
// page's HTML, so the booking buttons, menu and prices work as soon as the
// page's script runs, without waiting for a separate request.
// /api/site-content returns the same data for anything that still fetches it.
// Tagged 'site-content': every admin save refreshes it at once.
async function read() {
  const [faq, prices, extras, hours, settings] = await Promise.all([
    kv.get('content:faq'),
    kv.get('content:prices'),
    kv.get('content:extras'),
    kv.get('content:hours'),
    kv.get('content:settings'),
  ]);
  const result = {};
  if (faq)    result.faq    = typeof faq    === 'string' ? JSON.parse(faq)    : faq;
  if (prices) result.prices = typeof prices === 'string' ? JSON.parse(prices) : prices;
  if (extras) result.extras = typeof extras === 'string' ? JSON.parse(extras) : extras;
  // Always a valid hours object (normalized) so the client never has to know
  // the defaults — hours drives the booking slot grid.
  result.hours = normalizeHours(hours);
  result.settings = normalizeSettings(settings);
  return result;
}

const cachedRead = unstable_cache(read, ['site-content'], { revalidate: 60, tags: ['site-content'] });

// A failed read throws inside the cache, so it is never stored: the next
// request tries KV again. null makes the caller fall back to siteInit's
// built-in defaults, exactly as when the old fetch failed.
export async function getSiteContent() {
  try { return await cachedRead(); }
  catch (e) { console.error('[siteContent]', e && e.message); return null; }
}

// JSON that is safe inside <script type="application/json">: "<" can never
// close the tag (FAQ answers are admin-written free text).
export function siteContentJson(data) {
  return JSON.stringify(data || {}).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
