import { getSiteContent, siteContentJson } from "@/lib/siteContent";

// Embeds the home page's content (prices, FAQ, add-ons, hours, settings) as
// JSON for SiteScripts.jsx, so it needs no extra request after the page loads.
export default async function SiteContentData() {
  const data = await getSiteContent();
  if (!data) return null; // KV unavailable: SiteScripts falls back to fetching
  return (
    <script id="ev-site-content" type="application/json"
      dangerouslySetInnerHTML={{ __html: siteContentJson(data) }} />
  );
}
