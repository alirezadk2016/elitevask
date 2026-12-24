import { createHash, timingSafeEqual, randomUUID } from 'crypto';
import { kv } from '@vercel/kv';
import { put, del } from '@vercel/blob';
import { normalizeHours, DEFAULT_HOURS } from '@/lib/hours';
import { normalizeSettings } from '@/lib/settings';
import { revalidatePath, revalidateTag } from 'next/cache';

const AUTH = process.env.ADMIN_SECRET;

function authorized(req) {
  // No secret configured → deny everything (never accept "Bearer undefined").
  if (!AUTH) return false;
  const h = req.headers.get('authorization') || '';
  const a = createHash('sha256').update(h).digest();
  const b = createHash('sha256').update(`Bearer ${AUTH}`).digest();
  return timingSafeEqual(a, b);
}

// Only these content collections may be written – prevents a bogus ?type=
// from creating/overwriting arbitrary content:* keys.
const CONTENT_TYPES = new Set(['gallery', 'videos', 'faq', 'extras', 'beforeafter', 'reviews']);

// The public content route caches for 60s; bust it so a CMS edit shows on the
// site immediately instead of a minute later.
function revalidateContent(type) {
  try {
    revalidatePath('/api/site-content');
    // The home page embeds this content in its HTML (lib/siteContent.js).
    revalidateTag('site-content', { expire: 0 });
    revalidatePath('/');
    if (type === 'gallery' || type === 'beforeafter') revalidatePath('/galleri');
    if (type === 'faq') revalidatePath('/faq');
    // /priser renders the KV price matrix and add-ons.
    if (type === 'packages' || type === 'extras') revalidatePath('/priser');
    if (type === 'reviews') revalidateTag('reviews', { expire: 0 });
  } catch {}
}

// GET /api/admin/content?type=gallery|videos|faq|extras|packages
export async function GET(req) {
  if (!authorized(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const type = new URL(req.url).searchParams.get('type') || 'gallery';
  if (type === 'packages') {
    const prices = await kv.get('content:prices') || {};
    return Response.json({ prices });
  }
  if (type === 'settings') {
    const stored = await kv.get('content:settings');
    return Response.json({ settings: normalizeSettings(stored), isDefault: !stored });
  }
  if (type === 'hours') {
    const stored = await kv.get('content:hours');
    return Response.json({ hours: normalizeHours(stored || DEFAULT_HOURS), isDefault: !stored });
  }
  const items = await kv.get(`content:${type}`) || [];
  return Response.json({ items });
}

// POST /api/admin/content — add item or update prices

// Uploads: only real images, bounded size, and a safe file name. Without this
// an admin upload could put an .html/.svg (script-capable) file on the public
// blob domain, and the raw client file name went straight into the path.
const UPLOAD_TYPES = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp'], ['image/gif', 'gif'], ['image/avif', 'avif']]);
const UPLOAD_MAX = 15 * 1024 * 1024;
function checkUpload(file) {
  if (!file || typeof file === 'string') return 'no_file';
  if (!UPLOAD_TYPES.has(file.type)) return 'bad_type';
  if (!file.size || file.size > UPLOAD_MAX) return 'too_large';
  return null;
}
function safeName(file, tag) {
  const base = String(file.name || 'billede').replace(/\.[^.]*$/, '').normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'billede';
  return `${Date.now()}-${tag ? tag + '-' : ''}${base}.${UPLOAD_TYPES.get(file.type)}`;
}
const UPLOAD_ERR = { no_file: 'Vælg en fil.', bad_type: 'Kun billeder (JPG, PNG, WebP, GIF, AVIF) kan uploades.', too_large: 'Filen er for stor (maks. 15 MB).' };
const uploadError = (code) => Response.json({ error: code, message: UPLOAD_ERR[code] }, { status: 400 });

export async function POST(req) {
  if (!authorized(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });

  const contentType = req.headers.get('content-type') || '';
  let item;

  if (contentType.includes('multipart/form-data')) {
    const form = await req.formData();
    const type = form.get('type') || 'gallery';
    if (type !== 'gallery' && type !== 'beforeafter') return Response.json({ error: 'invalid_type' }, { status: 400 });

    // Before/after pair: two files (before + after)
    if (type === 'beforeafter') {
      const beforeFile = form.get('before');
      const afterFile = form.get('after');
      const caption = String(form.get('caption') || '').slice(0, 200);
      if (!beforeFile || !afterFile) return Response.json({ error: 'need_two_files' }, { status: 400 });
      const badBa = checkUpload(beforeFile) || checkUpload(afterFile);
      if (badBa) return uploadError(badBa);
      const b = await put(`elite-vask/beforeafter/${safeName(beforeFile, 'b')}`, beforeFile, { access: 'public' });
      const a = await put(`elite-vask/beforeafter/${safeName(afterFile, 'a')}`, afterFile, { access: 'public' });
      const baItem = {
        id: randomUUID(),
        before: b.url,
        after: a.url,
        caption,
        source: 'upload',
        uploadedAt: new Date().toISOString(),
      };
      const existingBa = await kv.get('content:beforeafter') || [];
      await kv.set('content:beforeafter', [baItem, ...existingBa]);
      revalidateContent('beforeafter');
      return Response.json({ ok: true, item: baItem });
    }

    // File upload via Vercel Blob (gallery)
    const file = form.get('file');
    const caption = String(form.get('caption') || '').slice(0, 200);
    const album = String(form.get('album') || '').trim().slice(0, 60);

    const bad = checkUpload(file);
    if (bad) return uploadError(bad);

    const blob = await put(`elite-vask/${type}/${safeName(file)}`, file, {
      access: 'public',
    });

    item = {
      id: randomUUID(),
      url: blob.url,
      caption,
      ...(album ? { album } : {}),
      source: 'upload',
      uploadedAt: new Date().toISOString(),
    };

    const existing = await kv.get(`content:${type}`) || [];
    await kv.set(`content:${type}`, [item, ...existing]);
    revalidateContent(type);
    return Response.json({ ok: true, item });

  } else {
    const body = await req.json();
    const { type = 'gallery' } = body;

    // Packages: replace entire price matrix (validated: only known car/pkg
    // keys, numeric cells; empty/NaN cells dropped so the public site never
    // gets "fra kr. 0" or string-concatenation totals).
    if (type === 'packages') {
      const { prices } = body;
      if (!prices || typeof prices !== 'object' || Array.isArray(prices)) {
        return Response.json({ error: 'invalid_prices' }, { status: 400 });
      }
      const CARS = ['lille', 'mellem', 'stor', 'varebil'];
      const PKGS = ['hele', 'udv', 'indv', 'guld'];
      const clean = {};
      for (const car of CARS) {
        const row = prices[car];
        if (!row || typeof row !== 'object') continue;
        const cleanRow = {};
        for (const p of PKGS) {
          const n = Number(row[p]);
          if (Number.isFinite(n) && n > 0) cleanRow[p] = n;
        }
        if (Object.keys(cleanRow).length) clean[car] = cleanRow;
      }
      await kv.set('content:prices', clean);
      revalidateContent('packages');
      return Response.json({ ok: true, prices: clean });
    }

    // Company settings (phone, e-mail, social, announcement bar).
    if (type === 'settings') {
      const clean = normalizeSettings(body.settings);
      await kv.set('content:settings', clean);
      try { revalidatePath('/', 'layout'); revalidatePath('/api/site-content'); revalidateTag('settings', { expire: 0 }); revalidateTag('site-content', { expire: 0 }); } catch {}
      return Response.json({ ok: true, settings: clean });
    }

    // Opening hours: validate + store the whole config (single object).
    if (type === 'hours') {
      const clean = normalizeHours(body.hours);
      await kv.set('content:hours', clean);
      // Bust the cached public content route so the booking wizard picks up
      // the new hours on the next request instead of after the 60s TTL.
      try { revalidatePath('/api/site-content'); revalidateTag('hours', { expire: 0 }); revalidateTag('site-content', { expire: 0 }); revalidatePath('/'); } catch {}
      return Response.json({ ok: true, hours: clean });
    }

    // FAQ item
    if (type === 'faq') {
      const { item: faqItem } = body;
      if (!faqItem || !faqItem.q || !faqItem.a) {
        return Response.json({ error: 'invalid_item' }, { status: 400 });
      }
      const newItem = { id: randomUUID(), ...faqItem };
      const existing = await kv.get('content:faq') || [];
      await kv.set('content:faq', [...existing, newItem]);
      revalidateContent('faq');
      return Response.json({ ok: true, item: newItem });
    }

    // Extras item
    if (type === 'extras') {
      const { item: extItem } = body;
      if (!extItem || !extItem.name) {
        return Response.json({ error: 'invalid_item' }, { status: 400 });
      }
      // Keep a stable slug id when one is supplied (the built-in add-ons use
      // 'motor', 'lak', … and the package "included" logic matches on those).
      // A random UUID here made the Guld package re-sell services it already
      // includes. Unknown/unsafe ids still get a UUID.
      const existing = await kv.get('content:extras') || [];
      const wanted = typeof extItem.id === 'string' && /^[a-z0-9_-]{1,40}$/.test(extItem.id)
        && !existing.some((e) => e && e.id === extItem.id)
        ? extItem.id : randomUUID();
      const newItem = { ...extItem, id: wanted };
      await kv.set('content:extras', [...existing, newItem]);
      revalidateContent('extras');
      return Response.json({ ok: true, item: newItem });
    }

    // Customer review — a real quote the manager copies in from Google or
    // Trustpilot. Bounded so a paste of an entire page cannot land in KV.
    if (type === 'reviews') {
      const { item: rv } = body;
      const text = String(rv?.text ?? '').trim().slice(0, 900);
      if (!text) return Response.json({ error: 'invalid_item' }, { status: 400 });
      const rating = Math.max(1, Math.min(5, parseInt(rv?.rating, 10) || 5));
      const src = ['google', 'trustpilot', 'facebook'].includes(rv?.source) ? rv.source : 'google';
      const newItem = {
        id: randomUUID(),
        name: String(rv?.name ?? '').trim().slice(0, 80),
        city: String(rv?.city ?? '').trim().slice(0, 60),
        text, rating, source: src,
        addedAt: new Date().toISOString(),
      };
      const existingRv = await kv.get('content:reviews') || [];
      await kv.set('content:reviews', [newItem, ...existingRv]);
      revalidateContent('reviews');
      return Response.json({ ok: true, item: newItem });
    }

    // Before/after via URLs
    if (type === 'beforeafter') {
      const { caption = '' } = body;
      const before = safeMediaUrl(body.before);
      const after = safeMediaUrl(body.after);
      if (!before || !after) return Response.json({ error: 'need_two_urls', message: 'Begge felter skal være gyldige http(s)-billedlinks.' }, { status: 400 });
      const baItem = { id: randomUUID(), before, after, caption, source: 'url', uploadedAt: new Date().toISOString() };
      const existingBa = await kv.get('content:beforeafter') || [];
      await kv.set('content:beforeafter', [baItem, ...existingBa]);
      revalidateContent('beforeafter');
      return Response.json({ ok: true, item: baItem });
    }

    // URL-based (gallery / videos) — reject unknown collections
    if (!CONTENT_TYPES.has(type)) {
      return Response.json({ error: 'invalid_type' }, { status: 400 });
    }
    const { caption = '', title = '', album = '' } = body;
    const url = safeMediaUrl(body.url);
    if (!url) return Response.json({ error: 'no_url', message: 'Indsæt et gyldigt http(s)-link.' }, { status: 400 });

    if (type === 'videos') {
      // Host must match, AND an id must actually be extractable — otherwise
      // getEmbedUrl() falls back to returning the raw URL and we would store
      // an arbitrary link as if it were a YouTube embed.
      if (!videoHost(url) || getEmbedUrl(url) === url) {
        return Response.json({ error: 'unsupported_video', message: 'Kun YouTube- og Vimeo-links understøttes.' }, { status: 400 });
      }
    }

    item = {
      id: randomUUID(),
      url,
      caption,
      title,
      ...(album ? { album } : {}),
      source: 'url',
      uploadedAt: new Date().toISOString(),
    };

    if (type === 'videos') {
      item.platform = url.includes('youtube') || url.includes('youtu.be') ? 'youtube' : 'vimeo';
      item.embedUrl = getEmbedUrl(url);
      item.thumbnail = getThumbnail(url);
    }

    const existing = await kv.get(`content:${type}`) || [];
    await kv.set(`content:${type}`, [item, ...existing]);
    revalidateContent(type);
    return Response.json({ ok: true, item });
  }
}

// PUT /api/admin/content — update individual faq/extras item
export async function PUT(req) {
  if (!authorized(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const body = await req.json();
  const { type, id, item: updated } = body;

  if (!id || !updated || !['faq', 'extras', 'gallery', 'beforeafter', 'reviews'].includes(type)) {
    return Response.json({ error: 'invalid_request' }, { status: 400 });
  }

  const key = `content:${type}`;
  const existing = await kv.get(key) || [];
  const updated_list = existing.map(i => i.id === id ? { ...i, ...updated, id } : i);
  await kv.set(key, updated_list);
  // Without this an edit sat behind the cached read for up to five minutes,
  // so a manager fixing a typo saw no change and edited it again.
  revalidateContent(type);
  return Response.json({ ok: true });
}

// DELETE /api/admin/content
export async function DELETE(req) {
  if (!authorized(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const { type = 'gallery', id, ids, blobUrl, blobUrls } = await req.json();

  if (type === 'packages') {
    await kv.del('content:prices');
    revalidateContent('packages');
    return Response.json({ ok: true });
  }

  // Delete from Blob storage if it was an upload
  if (blobUrl) {
    try { await del(blobUrl); } catch {}
  }
  // Before/after items hold two blob URLs
  if (Array.isArray(blobUrls)) {
    for (const u of blobUrls) { try { await del(u); } catch {} }
  }

  const key = `content:${type}`;
  const existing = await kv.get(key) || [];

  // Bulk form: `ids` removes several items in one write. Doing it one request
  // per item would interleave with the manager's other edits and could lose
  // changes, since every write rewrites the whole array.
  if (Array.isArray(ids) && ids.length) {
    const drop = new Set(ids.map(String));
    const removed = existing.filter(i => drop.has(String(i.id)));
    // Free the storage behind anything that was uploaded rather than linked.
    for (const it of removed) {
      for (const u of [it.url, it.before, it.after]) {
        if (u && it.source === 'upload') { try { await del(u); } catch {} }
      }
    }
    await kv.set(key, existing.filter(i => !drop.has(String(i.id))));
    revalidateContent(type);
    return Response.json({ ok: true, deleted: removed.length });
  }

  await kv.set(key, existing.filter(i => i.id !== id));
  revalidateContent(type);
  return Response.json({ ok: true });
}

/* PATCH — reorder a collection, or move several items between albums.
   The public site renders these arrays in stored order, so this is the only
   way for the manager to decide what a visitor sees first. */
export async function PATCH(req) {
  if (!authorized(req)) return Response.json({ error: 'unauthorized' }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'bad_json' }, { status: 400 }); }
  const { type, order, ids, album } = body;
  if (!CONTENT_TYPES.has(type)) return Response.json({ error: 'invalid_type' }, { status: 400 });

  const key = `content:${type}`;
  const existing = await kv.get(key) || [];

  if (Array.isArray(order)) {
    // Rebuild from the given id order, then append anything the client did not
    // mention — a stale tab must never silently drop items it hadn't loaded.
    const byId = new Map(existing.map(i => [String(i.id), i]));
    const next = [];
    for (const id of order) {
      const it = byId.get(String(id));
      if (it) { next.push(it); byId.delete(String(id)); }
    }
    for (const it of existing) if (byId.has(String(it.id))) next.push(it);
    await kv.set(key, next);
    revalidateContent(type);
    return Response.json({ ok: true, count: next.length });
  }

  if (Array.isArray(ids) && typeof album === 'string') {
    const move = new Set(ids.map(String));
    const cleaned = album.trim().slice(0, 60);
    await kv.set(key, existing.map(i => move.has(String(i.id)) ? { ...i, album: cleaned } : i));
    revalidateContent(type);
    return Response.json({ ok: true, moved: move.size });
  }

  return Response.json({ error: 'invalid_request' }, { status: 400 });
}

/* Media URLs are stored verbatim and later rendered as <img src> / embeds, so
   they must be real http(s) links. Nothing validated them before: a typo'd or
   pasted "javascript:", "data:" or "file:" value went straight into KV and out
   to every visitor. Returns the trimmed URL, or null if it is not usable. */
function safeMediaUrl(raw) {
  const v = String(raw ?? '').trim();
  if (!v || v.length > 2048) return null;
  let u;
  try { u = new URL(v); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  return u.toString();
}

/* Host check by parsed hostname, not a substring match. The old test was
   /youtube\.com|youtu\.be/ against the whole URL, so
   "https://evil.example/?ref=youtube.com" was accepted as a YouTube video. */
const VIDEO_HOSTS = new Set([
  'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be',
  'vimeo.com', 'www.vimeo.com', 'player.vimeo.com',
]);
function videoHost(url) {
  try { return VIDEO_HOSTS.has(new URL(url).hostname.toLowerCase()); } catch { return false; }
}

function getEmbedUrl(url) {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vmMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}`;
  return url;
}

function getThumbnail(url) {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  return null;
}
