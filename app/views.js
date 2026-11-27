// The views: one deal card, and the detail page for one deal. One job:
// turn a deal into the HTML a shopper reads. Nothing here fetches anything.

import { money, discountPct, saving, verdict, checkedShort, esc } from "./format.js";

export function dealCard(d) {
  const v = verdict(d);
  const pct = discountPct(d);
  return `<article class="card">
  <div class="card-top">
    <span class="store">${esc(d.store)}</span>
    <span class="cat">${esc(d.category)}</span>
    <span class="verdict ${v.cls}">${esc(v.label)}</span>
  </div>
  <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
  <p class="prices"><span class="now">${money(d.price)}</span>
  <span class="was">${money(d.was)}</span>
  <span class="off">−${pct}%</span></p>
  <p class="save">You save ${money(saving(d))}</p>
  <p class="check">Checked ${checkedShort(d.checked)} · ${esc(d.source)}</p>
  <p class="actions"><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  <a class="whylink" href="#/deal/${d.id}">Why it's a deal →</a></p>
</article>`;
}

export function detailView(d, all) {
  const v = verdict(d);
  const pct = discountPct(d);
  const other = d.alsoAt ? all.find((x) => x.id === d.alsoAt.dealId) : null;
  const compare = other
    ? `<section class="compare"><h2>Same product, another store</h2>
      <p><strong>${esc(other.store)}: ${money(other.price)}</strong> (usual ${money(other.was)}, −${discountPct(other)}%) —
      ${other.price < d.price ? `${money(d.price - other.price)} cheaper than here` : `${money(other.price - d.price)} more than here`}.
      <a href="#/deal/${other.id}">See the ${esc(other.store)} listing →</a></p></section>`
    : "";
  return `<article class="detail">
  <p class="crumbs"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
  <h2>${esc(d.title)}</h2>
  <p class="prices big"><span class="now">${money(d.price)}</span>
  <span class="was">${money(d.was)}</span>
  <span class="off">−${pct}%</span></p>
  <p class="save big">You save ${money(saving(d))} off the usual price.</p>
  <p><span class="verdict ${v.cls}">${esc(v.label)}</span></p>
  <section class="why"><h2>Why it's a deal</h2><p>${esc(d.note)}</p>
  <p class="check">Price checked ${checkedShort(d.checked)}.<br>Source: ${esc(d.source)}.<br>
  Prices can change after checking — confirm at the store before you buy.</p></section>
  ${compare}
  <p class="actions"><a class="buy big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a></p>
</article>`;
}
