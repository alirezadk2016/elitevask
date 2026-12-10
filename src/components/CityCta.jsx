// Booking + call row shown right under the intro on the service-area pages.
// On a phone the old layout had no way to book or call until the very bottom
// of the page — and these are the pages Google sends local searchers to.
// The phone number is the original one; SettingsSync swaps it site-wide when
// the manager changes it in admin.
import Link from "next/link";

export default function CityCta({ lang = "da" }) {
  const en = lang === "en";
  return (
    <div className="city-cta" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, margin: "4px 0 28px" }}>
      <Link href="/#vaelg" className="btn btn-green" style={{ minHeight: 44, padding: "12px 22px", fontSize: 15 }}>
        {en ? "See prices & book" : "Se priser og book"}
      </Link>
      <a href="tel:+4524440321" className="city-cta-tel" style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 6px", color: "var(--green)", fontWeight: 600, fontSize: 15, textDecoration: "none" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>
        {en ? "Call +45 24 44 03 21" : "Ring +45 24 44 03 21"}
      </a>
    </div>
  );
}
