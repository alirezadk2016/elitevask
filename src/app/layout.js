import { Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import CookieConsent from "./components/CookieConsent";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { getHours, openingHoursSpec } from "@/lib/getHours";
import { jsonLdString } from "@/lib/jsonLd";
import TrustpilotInvite from "@/components/TrustpilotInvite";
import Bi from "@/components/Bi";
import SettingsSync from "@/components/SettingsSync";
import HolidaySeason from "@/components/HolidaySeason";
import { getSettings } from "@/lib/getSettings";
import { applySettings } from "@/lib/settings";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400","500","600","700","800"],
  display: "swap",
  variable: "--font-manrope",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // Paints the mobile browser bar in the site's own dark green-black instead
  // of a white strip above a dark page.
  themeColor: "#0b1310",
  colorScheme: "dark",
};

export const metadata = {
  metadataBase: new URL("https://www.elite-vask.dk"),
  title: "Mobil bilvask på Sjælland – dampvask hos dig | Elite Vask",
  description: "Mobil bilvask med damp på hele Sjælland: vi kommer til din adresse og vasker bilen ind og ud. Fra 500 kr., gratis kørsel og betaling efter vask.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Mobil bilvask på Sjælland – dampvask hos dig | Elite Vask",
    description: "Vi kører til dig og vasker din bil. Rent, effektivt og miljøvenligt.",
    type: "website",
    locale: "da_DK",
    url: "https://www.elite-vask.dk",
    siteName: "Elite Vask",
    images: [{ url: "/og-cover.jpg", width: 1200, height: 630, alt: "Elite Vask – mobil bil dampvask" }],
  },
  twitter: {
    card: "summary_large_image",
    // No title/description here: set in the layout they were inherited by
    // every page, so a shared city or guide page showed the home page's text.
    // Without them, X/Twitter falls back to each page's own og:title.
    images: ["/og-cover.jpg"],
  },
  // Search Console / Bing Webmaster verification by meta tag: set the value
  // from the verification screen as an env var in Vercel and redeploy. No tag
  // is rendered while the variable is unset.
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } }),
  },
};

const JSONLD = [
{
  "@context":"https://schema.org",
  "@type":"AutoWash",
  "@id":"https://www.elite-vask.dk/#business",
  "name":"Elite Vask",
  "alternateName":"Elitevask",
  "url":"https://www.elite-vask.dk",
  "image":"https://www.elite-vask.dk/og-cover.jpg",
  "logo":"https://www.elite-vask.dk/logo-192.png",
  "description":"Mobil bil dampvask på Sjælland. Rent, effektivt og miljøvenligt – vi kører til dig.",
  "telephone":"+4524440321",
  "email":"info@elite-vask.dk",
  "currenciesAccepted":"DKK",
  "paymentAccepted":"MobilePay, Bankoverførsel, Kontant",
  "areaServed":["Næstved","Roskilde","Køge","Ringsted","København","Stevns Kommune","Faxe Kommune","Helsingør","Hillerød","Frederikssund","Sjælland"],
  "priceRange":"500–2350 kr","vatID":"DK46392264",
  "address":{"@type":"PostalAddress","addressLocality":"København","addressRegion":"Sjælland","addressCountry":"DK"},
  "openingHoursSpecification":[],
  // The Google Business Profile (Maps cid), Trustpilot, Instagram and Facebook
  // profiles the site itself links to: they tie this site to the same entity
  // Google shows on Maps. The Facebook/Instagram values follow admin settings
  // via applySettings below.
  "hasMap":"https://www.google.com/maps?cid=14890071893602568107",
  "sameAs":["https://www.google.com/maps?cid=14890071893602568107","https://dk.trustpilot.com/review/elite-vask.dk","https://instagram.com/elitevasksjaelland","https://www.facebook.com/share/14ciFraNT4M/"]
},
{
  "@context":"https://schema.org",
  "@type":"WebSite",
  "@id":"https://www.elite-vask.dk/#website",
  "url":"https://www.elite-vask.dk",
  "name":"Elite Vask",
  "alternateName":"Elitevask",
  "inLanguage":"da-DK",
  "publisher":{"@id":"https://www.elite-vask.dk/#business"}
}
];

// If a stylesheet did not arrive (a network hiccup, a tab restored from an
// old cached page, or a request held back by the CDN), the browser shows the
// page unstyled and never retries. After the page has loaded this re-fetches
// any /_next/static stylesheet that came back empty (Chrome keeps an empty
// sheet for a 404, so `sheet` alone is not enough) once, and if the page is still
// unstyled reloads it once per tab session (no reload loop).
const CSS_SELF_HEAL = "(function(){var K='ev-css-reload';function styled(){try{return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()!==''}catch(e){return true}}function heal(){var ls=document.querySelectorAll('link[rel=\\'stylesheet\\']'),bad=[];for(var i=0;i<ls.length;i++){var l=ls[i];if(!/\\/_next\\/static\\//.test(l.href))continue;var n=-1;try{n=l.sheet?l.sheet.cssRules.length:0}catch(e){}if(n===0)bad.push(l)}if(!bad.length&&styled())return;bad.forEach(function(l){var n=document.createElement('link');n.rel='stylesheet';n.href=l.href.split('#')[0]+(l.href.indexOf('?')<0?'?':'&')+'r='+Date.now();l.parentNode.insertBefore(n,l.nextSibling)});setTimeout(function(){if(styled())return;try{if(sessionStorage.getItem(K))return;sessionStorage.setItem(K,'1')}catch(e){return}location.reload()},2500)}if(document.readyState==='complete')setTimeout(heal,0);else window.addEventListener('load',function(){setTimeout(heal,0)})})();";

export default async function RootLayout({ children }) {
  // Reflect the manager-configured opening hours in the business JSON-LD so
  // Google never advertises stale hours after an admin change.
  const [hours, settings] = await Promise.all([getHours(), getSettings()]);
  // Contact details in the structured data follow admin → Indstillinger too.
  const jsonLd = JSON.parse(applySettings(JSON.stringify(JSONLD.map((obj) =>
    obj["@id"] === "https://www.elite-vask.dk/#business"
      ? { ...obj, openingHoursSpecification: openingHoursSpec(hours) }
      : obj,
  )), settings));
  return (
    <html lang="da" className={manrope.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CSS_SELF_HEAL }} />
        <link rel="privacy-policy" href="https://www.elite-vask.dk/privatpolitik" />
        <link rel="terms-of-service" href="https://www.elite-vask.dk/handelsbetingelser" />
        <meta name="trustpilot-one-time-domain-verification-id" content="3c40dbdd-ba69-4e5f-94e9-55aa98bd97b7" />
        {jsonLd.map((obj, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(obj) }}
          />
        ))}
      </head>
      <body>
        <a href="#indhold" className="skip-link"><Bi da="Spring til indhold" en="Skip to content" /></a>
        {/* Screen-reader users navigate by landmark. Without a <main> there was
            no way to jump past the nav to the content on any page. Nothing in
            the CSS or in siteInit.js selects body's direct children, so the
            wrapper is inert for layout. */}
        <main id="indhold" tabIndex={-1}>{children}</main>
        <CookieConsent />
        <SettingsSync settings={settings} />
        <HolidaySeason />
        <Analytics />
        <GoogleAnalytics />
        <TrustpilotInvite />
        {/* Trustpilot widget bootstrap intentionally NOT loaded — no TrustBox
            widget exists on the site (we use plain links), so it was dead
            weight on every page. Re-add it if a TrustBox is ever embedded. */}
      </body>
    </html>
  );
}
