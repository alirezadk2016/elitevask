// Dates in customer e-mails, written the way each language writes them:
// Danish "31. dec" / "31. dec 2026", English "31 Dec" / "31 Dec 2026".
// (English e-mails used to get the Danish form — "31. dec", "maj", "okt" —
// or the raw "2026-12-31".) Input is the stored "YYYY-MM-DD".
const DA = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function emailDate(iso, lang = 'da', { year = false } = {}) {
  const [y, m, d] = String(iso || '').split('-');
  const mi = parseInt(m, 10) - 1;
  const di = parseInt(d, 10);
  if (!y || !(mi >= 0 && mi < 12) || !di) return String(iso || '');
  const en = lang === 'en';
  const s = en ? `${di} ${EN[mi]}` : `${di}. ${DA[mi]}`;
  return year ? `${s} ${y}` : s;
}
