# Local SEO review — Elite Vask (23 Dec 2026)

Status: completed for the site-side scope. Profile-side items are open and owned by the business owner.
Method: the seo-local and seo-technical skills (seo-aeo-geo-ultimate). There is no visibility score by design.

## Location facts (source of truth: the live site and admin settings, 23 Dec 2026)

| Field | Value | Where it appears |
|---|---|---|
| Name | Elite Vask (alt. "Elitevask") | site, schema, llms.txt |
| Business model | Service-area business; mobile steam car wash; no customer-facing premises | site |
| Area | København · Sjælland · Danmark; postcodes 1000–4799 (some islands excluded) | /kontakt, terms, schema `areaServed`, llms.txt |
| Phone | +45 24 44 03 21 | everywhere, admin-configurable |
| E-mail | info@elite-vask.dk | everywhere, admin-configurable |
| CVR / VAT | 46392264 / DK46392264 | terms, schema |
| Hours (live KV) | Mon–Fri 15:00–20:00, Sat–Sun 09:30–20:00 | schema, city pages, llms.txt; set in admin → Åbningstider |
| Google Business Profile | https://www.google.com/maps?cid=14890071893602568107 | hero badge, reviews, now schema `hasMap`/`sameAs` |
| Trustpilot | https://dk.trustpilot.com/review/elite-vask.dk | announcement bar, now `sameAs` |
| Instagram / Facebook | instagram.com/elitevasksjaelland; facebook.com/share/14ciFraNT4M/ (a share link, not the page URL) | footer, `sameAs` |

Parity: the site, JSON-LD and llms.txt agree on every field above.
Not verified: the Google Business Profile itself (name, primary category, hours, service areas, phone), because there is no access. The owner should compare it with this table.

## Traffic evidence (Vercel Web Analytics, 22 Nov – 22 Dec 2026)

- About 150 visitors in total: 94 direct/unknown, 51 from Google, and 1–2 each from Instagram, Facebook, Bing, Yahoo and Trustpilot.
- Google landing pages: / 26, /bilvask/hilleroed 7, /koege 5, /faxe 4, /helsingoer 4, and the rest 1 each.
- Weekly visitors: 29, 42, 25, 28. December is low season for car washing.
- Search Console is not readable through Windsor (the only selected account is `sc-domain:kestro.dk`). The last owner screenshot (20 Nov, 3 months) showed 90 clicks, 4.7k impressions, CTR 1.9 % and average position 16.7.

## Findings and changes

1. **Fixed: the GBP was not linked from structured data.** The site already linked the Maps listing (cid) in the hero and reviews, but the AutoWash entity's `sameAs` listed only Instagram. It now lists the GBP, Trustpilot, Instagram and Facebook, and adds `hasMap` = GBP.
2. **Fixed: llms.txt was malformed and incomplete.** Facts and prices sat under H2 sections, where the format allows only link lists, and the 10 service-area pages plus /om-os, /guide and /cookies were missing. The file now passes `validate_llms_txt.py` with 24 public links. It is a publisher guide, not a ranking or citation control.
3. **Fixed: stale sitemap `lastmod`.** The 11 pages edited on 10 Dec (booking/call row) still carried older dates. The home page is bumped for the sitewide schema change.
4. **Fixed: wrong share titles.** The layout's `twitter:title`/`description` were inherited by every page, so shared links showed the home page's text. Each page now falls back to its own og:title.
5. **Checked, no change needed:**
   - The apex domain redirects with 308 to www.
   - Vercel deployment URLs send `x-robots-tag: noindex`.
   - All 24 sitemap URLs return 200, have one H1, a self-canonical and valid JSON-LD.
   - The favicon (48 px .ico and 256 px png) serves correctly.
   - Lighthouse (lab, mobile): SEO 100, accessibility 100. Home LCP is 2.2–2.3 s with devtools throttling, inside "good"; the 3.7 s figure from the simulated model is not reproduced in a real 4× CPU trace, which gives 0.68 s.
   - No fabricated address, rating or review markup exists.

## Why traffic is low: what the evidence supports

- Demand is small and local: tens of searches a month per "bilvask <by>" query, and it is seasonal.
- Rankings sit at positions 10–25 for most city queries. Moving into the top 3, or into the Local Pack on Maps, depends mainly on profile signals (reviews, categories, completeness) and on mentions and links from other sites. On-page work is already done.
- Many local customers act directly in Maps (call, route, Reserve with Google `?rwg_token=` visits) and never show up as website visits.

## Owner actions, in priority order (profile and policy work)

1. **Google reviews.** Ask every satisfied customer, without incentives or review gating (Google policy). Start with Hillerød, Næstved and Køge customers. The review link is already on the site: `…?cid=14890071893602568107&action=write_review`.
2. **GBP completeness.**
   - Primary category: car wash, or "mobile car wash" if offered.
   - Service areas: the 10 cities.
   - Hours identical to the site.
   - Services with prices, matching /priser.
   - Booking link to https://www.elite-vask.dk/#vaelg.
   - Real photos and a monthly post.
3. **Free listings with the same name, phone and website:**
   - Apple Business Connect (Apple Maps / Siri on iPhones).
   - Bing Places.
   - Krak / De Gule Sider.
   - Proff.dk (CVR data).
4. **Facebook.** Give us the real Page URL (not the share link) so `sameAs` points at the canonical profile. It can be set in admin → Indstillinger.
5. **Search Console access.** In Windsor, select `https://www.elite-vask.dk/` (or send a Performance screenshot), so the next pass can measure the effect of these changes.

Rollback: every site change is in git. Revert the commit to undo.

## Addendum 23 Dec (pass 2): city-page drop and duplication

- **Evidence:** Google landings on city pages fell from about 17 to 6 (23 Nov–6 Dec vs 7–22 Dec), while home-page landings held steady at 12 → 13.
- **Finding:** 44–69 % of each city page's text was shared with the other city pages.
- **Fixed:**
  - Removed the templated price and vaskehal FAQs (they repeated each page's own price list and process text).
  - Shortened the shared CityProcess block.
  - Shared text is now 24–51 %.
- **Next site-side step, if GSC confirms a ranking drop:** give Helsingør and Frederikssund (about 50 % shared, about 360 words) more page-specific content from real jobs there (photos, typical problems seen, which areas were served). Do not add generic filler.
