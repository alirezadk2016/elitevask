// Seasonal campaign: snow theme + New Year discount.
//
// One place for the dates and the percentage, shared by the site (snow,
// badge, booking-wizard summary) and the booking API (the price that goes into
// the confirmation e-mails and the admin). Dates are inclusive and read in
// Europe/Copenhagen time, so the campaign switches on and off at Danish
// midnight on its own — no deploy needed to end it.
//
// To run it again next year, change the dates (and the id, so a visitor who
// closed the badge sees the new one).
export const CAMPAIGN = {
  id: "nytaar-2026",
  start: "2026-12-23",
  end: "2026-12-31",
  discountPct: 10,
};

// Today's date (YYYY-MM-DD) in Copenhagen.
export function cphToday(now = new Date()) {
  return now.toLocaleString("sv-SE", { timeZone: "Europe/Copenhagen" }).slice(0, 10);
}

export function campaignActive(today = cphToday()) {
  return today >= CAMPAIGN.start && today <= CAMPAIGN.end;
}

// Discount in whole kroner for a total, or 0 when the campaign is not running.
// The discounted price is total - campaignDiscount(total).
export function campaignDiscount(total, today = cphToday()) {
  const n = Number(total) || 0;
  if (n <= 0 || !campaignActive(today)) return 0;
  return n - Math.round((n * (100 - CAMPAIGN.discountPct)) / 100);
}
