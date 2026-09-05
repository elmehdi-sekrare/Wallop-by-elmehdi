// The shop's products for Shopify, read from the site itself: one six-pack per flavour (from its flavour page:
// line, about, ingredients, nutrition, taster's quote) + the mixed six-pack. Price = the page data's pack price × RATE.
// Used by scripts/shopify-csv.mjs (CSV import) and scripts/shopify-create.mjs (Admin API).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, RATE, ME, personalize } from "./content.mjs";
import { FLAVOURS, MIXED, handleOf, skuOf, pageData } from "./shopify.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");
const read = (rel) => personalize(fs.readFileSync(path.join(SITE, rel), "utf8"), "html", rel);
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lines = (html) => html.slice(html.indexOf("<main"), html.indexOf("</main>"))
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "\n")
  .split("\n").map((s) => decode(s.trim())).filter(Boolean);
const meta = (html) => decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] || "");

export const VENDOR = ME.brand;
const data = pageData(read("index.html"));
export const PRICE = (data.pack.price * 1).toFixed(2); // personalize() already turned the page data into MAD
if (Number(PRICE) !== Math.round((pageData(fs.readFileSync(path.join(SITE, "index.html"), "utf8")).pack.price) * RATE)) throw new Error("pack price is not in MAD");
const GRAMS = String(6 * 350); // six 330 ml cans
const flavours = Object.values(data.flavours);

export function products() {
  const out = [];
  for (const id of FLAVOURS) {
    const f = flavours.find((x) => x.id === id);
    if (!f) throw new Error(`flavour ${id} not in the page data`);
    const html = read(`flavours/${id}/index.html`);
    const t = lines(html);
    const ni = t.indexOf("Nothing but this"), ki = t.findIndex((s) => /kcal/.test(s));
    const ingredients = [];
    for (let i = ni + 1; i + 1 < ki; i += 2) ingredients.push(`${t[i]} (${t[i + 1]})`);
    const nutrition = t[ki] || "";
    const body = `<p><strong>${esc(f.line)}</strong> ${esc(f.about)}</p>`
      + `<ul><li>Six 330 ml cans of ${esc(f.name)}</li><li>${esc(nutrition)}</li></ul>`
      + (ingredients.length ? `<h3>Ingredients</h3><p>${esc(ingredients.join(", "))}</p>` : "")
      + `<p><em>“${esc(f.quote)}”</em> ${esc(f.tasterName)}, first sip</p>`;
    out.push({
      key: id, handle: handleOf(id), title: `${f.name} six-pack`, body, seoDescription: meta(html), type: "Fizzy fruit drink",
      tags: ["six-pack", f.name.toLowerCase(), "fizzy", "real juice", "no added sugar"], sku: skuOf(id), grams: GRAMS, price: PRICE,
      images: [
        { src: `img/can-${f.code}.webp`, alt: `${f.name} can by ${VENDOR}` },
        { src: `img/pile-${f.art}.webp`, alt: `${f.name}: the fruit inside` },
        { src: `assets/whole-${f.art}.webp`, alt: `Whole ${f.name.toLowerCase()}` },
      ],
    });
  }
  const names = flavours.sort((a, b) => a.order - b.order).map((f) => f.name);
  out.push({
    key: MIXED, handle: handleOf(MIXED), title: "Mixed six-pack", type: "Fizzy fruit drink",
    body: `<p><strong>Any six cans.</strong> One of each flavour, a favourite twice over, or a word spelled in cans: every six-pack is the same price.</p>`
      + `<ul><li>Six 330 ml cans, picked by you on the site</li><li>Flavours: ${esc(names.join(", "))}</li><li>Real fruit juice, no added sugar, no sweeteners</li></ul>`
      + `<p>The cans you picked are written on the order (Cans, Mix).</p>`,
    seoDescription: `A mixed six-pack of ${VENDOR} fizzy fruit drinks: any six cans of ${names.join(", ")}. ${PRICE.replace(/\.00$/, "")} MAD.`,
    tags: ["six-pack", "mixed", "fizzy", "real juice", "no added sugar"], sku: skuOf(MIXED), grams: GRAMS, price: PRICE,
    images: [{ src: "img/lineup.webp", alt: `The six ${VENDOR} flavours` }, ...flavours.map((f) => ({ src: `img/can-${f.code}.webp`, alt: `${f.name} can` }))],
  });
  for (const p of out) for (const i of p.images) {
    if (!fs.existsSync(path.join(SITE, i.src))) throw new Error(`${p.handle}: image missing in site/: ${i.src}`);
    i.url = `${SITE_URL}/${i.src}`;
  }
  return out;
}
