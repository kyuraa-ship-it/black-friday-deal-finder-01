// Formatting and the deal signal. One job: turn raw deal numbers into the
// strings the site shows, and grade each deal honestly from its own discount.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

// The signal is graded from the discount alone, and the label says so: a
// "Hot deal" means a deep cut off the usual price, not a claim about price
// history the maker did not check. "Lowest ever" is only shown when the
// deal's source says so (see data.js, lowestEver).
export function verdict(deal) {
  const pct = discountPct(deal);
  if (deal.lowestEver) return { label: "Lowest ever", cls: "v-lowest" };
  if (pct >= 50) return { label: "Hot deal", cls: "v-hot" };
  if (pct >= 40) return { label: "Hot deal", cls: "v-hot" };
  if (pct >= 25) return { label: "Good deal", cls: "v-good" };
  if (pct >= 15) return { label: "Fair deal", cls: "v-fair" };
  return { label: "Small cut", cls: "v-small" };
}

export function checkedShort(iso) {
  // "2026-11-27T16:30:00Z" -> "27 Nov 2026, 16:30 UTC"
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
