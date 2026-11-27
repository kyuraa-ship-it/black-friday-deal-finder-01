// Search, filters and sorting. One job: take the deal list and a filter
// state and return the deals to show, in the order the shopper asked for.

import { discountPct, saving } from "./format.js";

export const SORTS = {
  discount: "Biggest discount",
  saving: "Biggest saving ($)",
  price: "Lowest price",
  name: "Name A–Z",
};

export function emptyState() {
  return { q: "", cat: "All", store: "All", minOff: 0, sort: "discount" };
}

export function applyFilters(all, state) {
  const q = state.q.trim().toLowerCase();
  let out = all.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a) || discountPct(b) - discountPct(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return [...out].sort(by[state.sort] || by.discount);
}

// Read the filter state back out of the location hash, so a filtered view
// (and a screenshot of one) is a real address: #/?q=airpods, #/?cat=Audio.
export function stateFromHash(hash) {
  const state = emptyState();
  const query = (hash.split("?")[1] || "").split("&");
  for (const part of query) {
    const [k, v] = part.split("=");
    if (!v) continue;
    const val = decodeURIComponent(v.replace(/\+/g, " "));
    if (k === "q") state.q = val;
    if (k === "cat") state.cat = val;
    if (k === "store") state.store = val;
    if (k === "min") state.minOff = Number(val) || 0;
    if (k === "sort" && SORTS[val]) state.sort = val;
  }
  return state;
}

export function hashFromState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat !== "All") p.set("cat", state.cat);
  if (state.store !== "All") p.set("store", state.store);
  if (state.minOff) p.set("min", String(state.minOff));
  if (state.sort !== "discount") p.set("sort", state.sort);
  const s = p.toString();
  return s ? "#/?" + s : "#/";
}
