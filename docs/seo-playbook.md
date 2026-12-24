# SEO playbook — Elite Vask (Mak-metoden)

The owner's SEO method (the "mak" skill: one page per search intent, pillar
cluster, title/description/URL/H1 per row, internal links, knowledge graph,
Search Console) applied to elite-vask.dk. Only Elite Vask's own facts are
used here; nothing from the course's sample businesses.

## Limits (rule 5)

| | Binding | Target |
| --- | --- | --- |
| Title | ≤ 580 px (20px Arial) | 50–60 chars, keyword first, `\| Elite Vask` last, brand once |
| Description | ≤ 920 px (14px Arial) | 140–158 chars, answer first, true call to action |
| H1 | exactly one | carries the primary keyword in natural form |

Facts a title or description may use: mobile steam wash at the customer's
address in all of Sjælland, from 500 kr., free driving, pay after the wash /
no prepayment, 1–3 litres of water, online booking. Never a time, guarantee
or number the site does not state.

## Pillars (rule 7)

| Job people come for | Where it lives |
| --- | --- |
| Get the car washed where it stands | `/`, `/priser`, `/bilvask/<by>` |
| Learn before deciding | `/guide`, `/guide/*`, `/faq` |
| Trust the business | `/galleri`, `/om-os`, `/kontakt` |

Full sheet: `docs/seo-pillar-cluster.csv`.

## URLs (rule 8)

URLs never move. A new page follows `/<type>/<name>` in Danish ASCII
(æ→ae, ø→oe, å→aa), lowercase, hyphens, no year, ≤ 5 words. A city page is
`/bilvask/<by>`; a guide is `/guide/<emne>`. Add it to `src/lib/pageDates.js`
(sitemap) in the same change.

## Internal links (rule 9)

- `RelatedLinks` on a city page: core pages + that city's geographic
  neighbours only (was: 16 identical chips on every page).
- Anchors name the target in its own words, varied ("Mobil bilvask i Køge",
  "Priser på mobil bilvask", "Spørgsmål om dampvask").
- Hubs (`/priser`, `/kontakt`) list every city — there the list is the
  structure.

## Keyword seeds (rule 6) — volumes unknown until the owner exports them

Run each through Google Keyword Planner (Danish, Danmark) and store the
export as `docs/keyword-pool/<seed>.csv` with `keyword, volume, difficulty,
source, date`. No volume is estimated.

Short seeds first: `bilvask` · `mobil bilvask` · `dampvask bil` ·
`bilpleje` · `indvendig rengøring bil` · `bilrengøring` · `vask bil hjemme`

Checks: `mobil bilvask <by>` for each city page · `bilvask pris` ·
`indvendig bilrens pris` · `dampvask elbil` · `rens af bilsæder` ·
`lugtfjernelse bil` · `hvor ofte vaske bil` · `vejsalt lak` ·
`motorvask` · `lakforsegling`

Candidates that need a page-one check (google.dk, logged out) before they
get a page: one page per package (indvendig rens, lakforsegling, motorrens)
and one per car type (elbil, varebil). Until then: "to check".

## Search Console (rule 14)

- Domain property for `elite-vask.dk`, verified by a DNS TXT record.
- Submit `https://www.elite-vask.dk/sitemap.xml`; also Bing Webmaster Tools.
- Read it daily at first. Many impressions + low CTR → rewrite that title
  and description. One query on two URLs → decide by intent (rule 1).
- Access: the owner only; anyone else gets restricted (view-only).

## Log

- 2026-10-21 — Rule 11/12 pass: shared "Sådan foregår" section on every city page, guide "Læs også" links, docs/seo-knowledge-graph.json (city pages now cover 29–31 of 31 nodes).
- 2026-10-21 — First Mak pass: every title/description measured and inside
  580/920 px; titles keyword-first with the brand last; H1s on home, FAQ,
  guide and gallery carry the primary keyword; city `RelatedLinks` cut to
  neighbours with varied anchors.
- 2026-10-21 — First Search Console read (last 3 months: 76 clicks, 3.54k impressions, CTR 2.1 %, avg. position 17.2). People type **"bilvask <by>"**, not "mobil bilvask <by>": bilvask køge 197 impr. @20, ringsted 152 @27, københavn 147 @28, hillerød 109 @11, roskilde 79 @21, helsingør 56 @10. Also "vaskehal <by>" (køge 56, hillerød 48, sjælland 76) and "elitevask" 52 @12. Changes: city titles now lead with "Bilvask i <by>" + bilpleje; city pages name the vaskehal alternative; "Viby Sjælland" on Roskilde; `alternateName: Elitevask` in schema. Re-read in 2–4 weeks: did position/CTR move for these rows? Open question for the owner: "klargøring af bil køge" (69 impr.) — only a page if Elite Vask really offers klargøring.
- 2026-10-28 — Search Console, 22–26 Oct (first days after the 21 Oct pass; data lags ~2 days, so read again mid-November): 9 clicks / 295 impr. (1.8 clicks/day vs 1.1/day on 1–21 Oct). Positions moved up for most "bilvask <by>" queries: køge 20.3 → 17.3, ringsted 26.5 → 18.0, københavn 27.7 → 24.2, hillerød 10.6 → 9.9 (page one); helsingør ~10.8, roskilde ~22 unchanged. `/klargoering-af-bil` not yet indexed ("klargøring af bil køge" still lands on /bilvask/koege @95) → request indexing in Search Console. New queries answered truthfully in the shared city section: "udekørende bilvask" (mobile car wash) and "håndvask bil københavn" (we wash by hand). Mak audit: 24/24 pages inside 580/920 px, one H1, self canonical, no duplicate titles/descriptions.
- 2026-11-05 — Search Console, last 28 days: 34 clicks / ~1.6k impr. (home 16 clicks @18.9, Hillerød 5 @10.2, København 4 @19, Køge 3 @23.8, Faxe 2 @6.7). `/klargoering-af-bil` is now indexed (2 impr. @12.5), though "klargøring af bil køge" (20 impr.) still ranks ~60. Low CTR on page one: Helsingør 142 impr. @9.9 with 0 clicks, and "bilvask helsingør" 50 impr. @9.4. Changes: the Helsingør and Hillerød descriptions now lead with "Bilvask i <by> fra 500 kr." plus a "Book online" CTA (Hillerød also names the vaskehal alternative, since "vaskehal hillerød" has 27 impr.). The klargøring page now links Ringsted ("klargøring af bil ringsted", 6 impr.). Re-read about 20 Nov.
- 2026-11-08 — Same CTR pattern ("Bilvask i <by> fra 500 kr." + benefit + "Book online") applied to København, Køge, Ringsted, Roskilde and Næstved. These cities rank 17–25 with almost no clicks. Køge also names the vaskehal alternative, and Roskilde names Viby Sjælland. The Helsingør description was shortened to fit 920 px. Mak audit: every title and description fits within 580/920 px. Re-read about 20 Nov.
- 2026-11-12 — Search Console, 1–12 Nov:
  - Page-one rows still get no clicks: "bilvask hillerød" 60 impr. @9.3, "vaskehal hillerød" 23 @11, "bilvask helsingør" 21 @9.5. The new descriptions were published 5–8 Nov and are not visible yet, so read again around 20 Nov.
  - "bilvask køge" is down to @32 (23 impr.; it was @17 on 22–26 Oct). Watch it; nothing on the Køge page changed except its description.
  - Næstved queries ("bilvask i næstved" @10, "vaskehal næstved" @25) land on the home page, not on /bilvask/naestved.
  - "bilpleje nordsjælland"/"bilpleje hillerød" rank @18, so a Hillerød H2 now names "Bilpleje i Nordsjælland".
  - New: `?rwg_token=` URLs show that Reserve with Google / Google Business Profile booking links point to the site. The canonical covers them.
  - Fix: sitemap `lastmod` (src/lib/pageDates.js) had not been bumped for the 5–11 Nov edits. Now bumped, so Google recrawls the changed pages.
- 2026-11-15 — Mid-November read (22 Oct–15 Nov vs the 28 Oct log): 24 clicks, ~1.4k impr. (about 1 click/day, flat). "bilvask <by>": hillerød 9.9 → 9.5, helsingør 10.8 → 9.9, roskilde 22 → 19.0, ringsted 18.0 → 20.8, københavn 24.2 → 26.2, køge 17.3 → 22.8 (watch). Indexed: `/klargoering-af-bil` (10 impr. @30) and `/om-os` (19 @16). Hillerød has 272 impr. @9.8 but only 1 click. The 5 Nov description is probably not shown yet, so re-read late November. One query on two URLs: "mobil bilvask pris" ranks on the home page @5.3 and on /priser @14.7. The intent is price, so /priser now opens with an answer-first price sentence ("Mobil bilvask koster fra 500 kr. … fra 800 kr. for hele bilen"), computed from the PRICES table so it cannot drift. Checks: build OK, lint 0 errors, EN scan clean, wizard renders. regress.sh/perday.sh/site.mjs were not run: the fresh container lost the scratch harness.
- 2026-11-20 — Bug check and Mak audit:
  - Audit coverage: all 24 sitemap pages, desktop and mobile, sitemap-driven.
  - Result now: 0 issues. Every page returns 200 and has one H1 and a self-canonical. No JS errors, no broken images or internal links, no horizontal overflow, no duplicate titles or descriptions. Titles fit 580 px and descriptions 920 px.
  - Fixed: the descriptions for /handelsbetingelser, /privatpolitik and /cookies were too short (71–86 chars) and are now 140–155 chars. /api/content/gallery and /api/content/beforeafter now return an empty list instead of a 500 when KV fails.
  - EN scan: only proper names remain in Danish. The booking wizard renders.
  - Search Console was not read: Windsor.ai paused reads because the free plan allows 1 account and 5 Search Console accounts are connected. Disconnect 4, or read GSC directly, then re-read the city CTR rows from 5–8 Nov.
- 2026-11-20 — GSC screenshot from the owner (last 3 months, web):
  - Totals: 90 clicks, 4.7k impressions, CTR 1.9 %, average position 16.7. Daily impressions are rising: about 40/day in Aug–Sep, with peaks of 80–110/day in mid-Nov.
  - Top queries (clicks/impr.): elite vask 13/24, bilvask hillerød 4/287, elitevask 4/62, mobil bilvask københavn 3/99, dampvask bil 2/22, bilvask næstved 1/46, bilpleje hillerød 1/30, dampvask 1/27, mobil vask 1/24.
  - The biggest lever is still "bilvask hillerød": 287 impr. at a 1.4 % CTR, around position 9–10. Moving to top 5 needs links and reviews (GBP), not more on-page text.
  - Next: request the Pages tab filtered on /bilvask/hilleroed and /bilvask/naestved, and the 28-day vs previous comparison.
- 2026-11-20 (pass 2) — Deep technical review of all 24 pages: JSON-LD parses on every page, no images without alt text, and robots.txt and the sitemap are OK. Changes:
  - (1) Hillerød, our biggest query at 287 impr. @~9.5, went from 475 to 613 words. New H2 "Bilvask i Hillerød uden vaskehal" targets "vaskehal hillerød", using the Miljøstyrelsen 140 L figure already cited on the site. Two FAQs added: price (from 500/800 kr.) and duration (1–3 hours). Both are site facts, translated to EN.
  - (2) The shared city section now links /guide/hvor-ofte, so its inbound links rise from 3 to 13.
  - (3) BreadcrumbList added to /galleri and /guide; every indexable page except the legal ones now has breadcrumbs.
  - sitemap lastmod is bumped for these pages. The Mak audit still finds 0 issues and the EN scan is clean.
  - Off-site levers left for the owner: Google reviews, especially from Hillerød and Næstved customers, and local citations (Krak, De Gule Sider).
- 2026-11-25 — Full bug check:
  - Results: build OK, lint 0 errors. Booking API: double-booking, area, past-date, invalid-slot and cross-site guards all hold. Admin API: create, move, cancel, delete, FAQ, hours, settings and customers all pass. Admin UI: 12 tabs, desktop and mobile, no errors. Mak audit: 24 pages, 0 issues. EN scan clean.
  - SEO: the Næstved page went from 577 to 676 words with two FAQs ("Hvad koster bilvask i Næstved?" and "Er der et alternativ til vaskehallen i Næstved?"), using site facts only. The aim is for /bilvask/naestved, not the home page, to own "bilvask næstved" (46 impr.).
  - Windsor.ai is still paused (free plan allows 1 Search Console account, 5 connected).
- 2026-11-25 (pass 2) — Every city page now answers "Hvad koster bilvask i <by>?" (from 500 kr. exterior / 800 kr. whole car, small car, free travel, link to /priser). Pages that did not mention the vaskehal alternative got "Hvorfor ikke bare en vaskehal i <by>?": 1–3 L of water vs ~140 L (Miljøstyrelsen). EN versions were added too. City pages are now 531–758 words. Mak audit: 0 issues; EN scan clean; sitemap lastmod bumped.
  - Owner-only levers that remain: Google reviews (Hillerød and Næstved first), Krak and De Gule Sider listings, Request indexing for the city pages, and the Windsor fix so Search Console can be read.
- 2026-12-07 — Bug and security pass:
  - Upgraded next 16.3.8 → 16.4.6 (fixes critical advisories incl. RCE in image optimisation and `use cache`), nodemailer → 10.6.4 (address-parser fixes), undici/cross-spawn via audit fix, and zod pinned to 4.6.7 via overrides. `npm audit`: 0 vulnerabilities.
  - Admin uploads now accept only JPG/PNG/WebP/GIF/AVIF ≤ 15 MB with a sanitised file name. The multipart `type` is restricted to gallery/beforeafter, and caption/album are length-bounded.
  - The health endpoint no longer reveals secret lengths.
  - All suites pass on the new version (booking, cancel link, admin API, 24-page Mak audit, EN scan, admin UI).
  - SEO: no on-page change. The 25 Nov edits need time and GSC is unreadable (Windsor paused: 5 GSC accounts on the free plan).
- 2026-12-10 — Web-designer skill quality pass (375 px, focus ring, reduced motion, labels, tap targets, CTA above the fold):
  - The city pages and /klargoering-af-bil had no booking or call action on the first mobile screen (the first button sat at the very bottom). Added a CityCta row under the lead on all 11 pages, DA and EN: "Se priser og book" and "Ring +45 24 44 03 21", ≥44 px tall.
  - Raised the font size of unreadably small text: logo tagline 8.5 → 10 px, before/after labels 8.5/9.5 → 10/10.5 px, package badge 9.5 → 10.5 px.
  - No action needed on "images without width/height": the CSS fixes their size or aspect ratio, so there is no layout shift.
  - All suites pass.
- 2026-12-23 — Local and technical SEO pass with the seo-local and seo-technical skills (details in docs/seo-local-review.md):
  - Added the GBP (Maps cid) and Trustpilot to the AutoWash `sameAs`, plus `hasMap`.
  - llms.txt now passes the format validator and lists the 10 city pages, /om-os, /guide and /cookies.
  - Bumped sitemap lastmod for the 10 Dec CTA pages.
  - Removed the inherited home-page `twitter:title`/`description`.
  - Lighthouse SEO 100 / accessibility 100; real-throttled home LCP 2.2–2.3 s.
  - Vercel Analytics, last 31 days: about 150 visitors, 51 from Google.
  - GSC is not readable: Windsor selects only kestro.dk.
- 2026-12-23 (pass 2) — Traffic drop investigation (Vercel Web Analytics):
  - Google-referred visitors per week: 14, 17, 9, 8, then 2 in the partial week.
  - The home page from Google held steady (12 → 13 for 23 Nov–6 Dec vs 7–22 Dec), but the city pages fell: Hillerød 6 → 1, Helsingør 4 → 0, all city pages about 17 → 6. Brand searches are unaffected; the non-brand "bilvask <by>" landings dropped.
  - Technical checks were clean: Googlebot UA gets 200, no noindex, full HTML; robots and sitemap are fine; the proxy does not block or rate-limit bots on pages.
  - Measured cause candidate: 44–69 % of each city page's text was shared with other city pages, mostly the 200-word CityProcess block plus the templated price and vaskehal FAQs added 20–25 Nov, which also duplicated each page's own price list.
  - Changes: removed the 32 templated FAQ paragraphs (DA and EN) and cut CityProcess to two short paragraphs with the same facts and links. Shared text is now 24–51 % (pairwise Jaccard 0.31 → 0.18). Sitemap lastmod is bumped.
  - Also migrated `revalidateTag(tag)` to `revalidateTag(tag, { expire: 0 })`. The single-argument form is deprecated in Next 16.4; the behaviour is unchanged.
  - Caveat: the numbers are small and December demand is seasonal. Confirm with Search Console impressions and position per city query once GSC is readable.
- 2026-12-24 — SEO pass (data: Vercel Web Analytics; GSC still unreadable, Windsor only selects kestro.dk):
  - Google-referred visitors recovering: 10 on 23–24 Dec vs 1–2/day 15–22 Dec. Landings 22–24 Dec: home 7, /kontakt 2, /bilvask/helsingoer 1, /bilvask/ringsted 1.
  - Fixed an hours mismatch: the home contact card's HTML said the old default "Alle dage 15:30 – 22:00" while the AutoWash JSON-LD (from KV) said the real hours (weekend 09:30–20:00 etc.). Crawlers that read HTML only, and AI search, saw both. `Contact.jsx` now renders the hours from KV on the server in the same form as siteInit's applyHoursDisplay (checked equal for three schedules, DA and EN).
  - City pages: the glued "i <by>kommer vi" (JSX newline, all 10 pages) was fixed earlier today; home + city lastmod bumped to 2026-12-24.
  - Owner action: the KV FAQ (22 items, admin → FAQ) has 4 near-duplicate pairs: "Hvor lang tid tager det?"/"…vasken?", "Vasker I elbiler?"/"Kan I vaske elbiler og hybridbiler?", the two rain questions, and "Kan dampvask skade lakken?"/"Bruger I kemikalier, der kan skade lakken?". Merge each pair into one answer.
