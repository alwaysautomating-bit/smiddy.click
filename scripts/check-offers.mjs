// Checks that published pages agree with site/js/offers.js.
// Run: node scripts/check-offers.mjs   (no dependencies)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const site = new URL('../site/', import.meta.url).pathname;
const ctx = { window: {}, document: { querySelectorAll: () => [] }, location: { search: '' } };
vm.runInNewContext(readFileSync(join(site, 'js/offers.js'), 'utf8'), ctx);
const cfg = ctx.window.BLUEDOT;
const errors = [];
const fmt = (n) => '$' + n.toLocaleString('en-US');

const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && pages.push(p); } })(site);

for (const p of pages) {
  const s = readFileSync(p, 'utf8');
  const rel = p.slice(site.length);
  for (const [, id, text] of s.matchAll(/data-offer-price="([^"]+)">([^<]+)</g)) {
    const o = cfg.offers[id];
    if (!o) errors.push(`${rel}: unknown offer "${id}"`);
    else if (text.trim() !== fmt(o.price)) errors.push(`${rel}: ${id} shows ${text.trim()}, config says ${fmt(o.price)}`);
  }
  for (const [tag] of s.matchAll(/<a[^>]*data-buy="[^"]*"[^>]*>/g)) {
    if (/\shref=/.test(tag)) errors.push(`${rel}: purchase button ships with an href: ${tag}`);
    if (!/aria-disabled="true"/.test(tag)) errors.push(`${rel}: purchase button not disabled by default: ${tag}`);
    const [id, kind] = tag.match(/data-buy="([^"]+)"/)[1].split(':');
    if (!cfg.offers[id]) errors.push(`${rel}: data-buy names unknown offer "${id}"`);
    else if (kind !== 'book' && !(kind in (cfg.offers[id].pay || {}))) errors.push(`${rel}: ${id} has no "${kind}" payment option`);
  }
  for (const [tag] of s.matchAll(/<[a-z]+[^>]*data-season="[^"]*"[^>]*>/g)) {
    if (!/\shidden[\s>]/.test(tag)) errors.push(`${rel}: seasonal element is not hidden by default`);
    const id = tag.match(/data-season="([^"]+)"/)[1];
    if (!cfg.seasons[id]) errors.push(`${rel}: unknown season "${id}"`);
  }
  // Structured data prices for Learn offers must match the config.
  for (const [, json] of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data; try { data = JSON.parse(json); } catch (e) { errors.push(`${rel}: invalid JSON-LD (${e.message})`); continue; }
    const nodes = data['@graph'] || [data];
    for (const n of nodes) {
      const m = /#([a-z-]+)$/.exec(n.url || '');
      if (m && cfg.offers[m[1]] && n.offers && Number(n.offers.price) !== cfg.offers[m[1]].price)
        errors.push(`${rel}: JSON-LD price for ${m[1]} is ${n.offers.price}, config says ${cfg.offers[m[1]].price}`);
    }
  }
}
for (const [id, o] of Object.entries(cfg.offers)) {
  for (const url of [...Object.values(o.pay || {}), o.book]) {
    if (url && !/^https:\/\//.test(url)) errors.push(`offers.js: ${id} has a non-https link: ${url}`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`offers check passed: ${pages.length} pages, ${Object.keys(cfg.offers).length} offers`);
