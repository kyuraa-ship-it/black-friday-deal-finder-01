// The app shell: hash routing, the search/filter controls, the stats bar
// and the list. One job: wire the controls to the views and keep the address
// bar honest, so every view is a link.

import { deals, stores, categories, CHECKED_LABEL } from "./data.js";
import { money, discountPct, saving } from "./format.js";
import { emptyState, applyFilters, stateFromHash, hashFromState, SORTS } from "./filters.js";
import { dealCard, detailView } from "./views.js";

const app = document.getElementById("app");
const state = emptyState();

const totalSaving = deals.reduce((s, d) => s + saving(d), 0);
const bestPct = Math.max(...deals.map(discountPct));

function statsBar(count) {
  return `<section class="stats">
    <div><strong>${deals.length}</strong> deals</div>
    <div><strong>${stores.length}</strong> stores</div>
    <div><strong>${money(totalSaving)}</strong> total savings</div>
    <div><strong>−${bestPct}%</strong> deepest cut</div>
    <div class="checked">All prices checked ${CHECKED_LABEL}</div>
  </section>`;
}

function controls() {
  const catOpts = ["All", ...categories].map((c) => `<option${c === state.cat ? " selected" : ""}>${c}</option>`).join("");
  const storeOpts = ["All", ...stores].map((s) => `<option${s === state.store ? " selected" : ""}>${s}</option>`).join("");
  const sortOpts = Object.entries(SORTS).map(([k, label]) => `<option value="${k}"${k === state.sort ? " selected" : ""}>${label}</option>`).join("");
  const minOpts = [0, 25, 40, 50].map((m) => `<option value="${m}"${m === state.minOff ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`).join("");
  return `<section class="controls">
    <label>Search <input id="q" type="search" placeholder="Search deals, stores…" value="${state.q.replace(/"/g, "&quot;")}"></label>
    <label>Category <select id="cat">${catOpts}</select></label>
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Discount <select id="min">${minOpts}</select></label>
    <label>Sort <select id="sort">${sortOpts}</select></label>
  </section>`;
}

function listView() {
  const shown = applyFilters(deals, state);
  const cards = shown.map(dealCard).join("\n");
  app.innerHTML = statsBar(shown.length) + controls() +
    `<p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals</p>` +
    (shown.length ? `<div class="grid">${cards}</div>` : `<p class="empty">No deals match those filters. <a href="#/">Clear the filters</a></p>`);
  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  document.getElementById("cat").addEventListener("change", (e) => { state.cat = e.target.value; render(); });
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; render(); });
  document.getElementById("min").addEventListener("change", (e) => { state.minOff = Number(e.target.value); render(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  const q = document.getElementById("q");
  if (document.activeElement !== q) { /* keep focus where the shopper left it */ }
  history.replaceState(null, "", hashFromState(state));
}

function render() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([\w-]+)/);
  if (dealMatch) {
    const d = deals.find((x) => x.id === dealMatch[1]);
    app.innerHTML = d ? detailView(d, deals) : `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a></p>`;
    window.scrollTo(0, 0);
    return;
  }
  Object.assign(state, stateFromHash(hash));
  listView();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
