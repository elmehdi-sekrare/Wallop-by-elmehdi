// Static build:  node scripts/build.mjs  →  dist/  (used by Cloudflare, see wrangler.toml)
//
// site/ is the template site (left as is). Every HTML / JS / CSS / manifest file goes through scripts/content.mjs
// (his details, prices in MAD, the "Wallop by El Mehdi" header wordmark, his badge + footer credit); everything else
// is copied as is. Shopify (once site/shopify/variants.json exists, see scripts/shopify-variants.mjs): the bag's
// "Pay" button calls window.wallopCheckout (scripts/shopify-browser.js → dist/_shopify.js) = cartCreate → checkoutUrl.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { personalize } from "./content.mjs";
import { shopifyEnv, API_VERSION, COUNTRY } from "./shopify.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "dist");
const KIND = { ".html": "html", ".js": "js", ".css": "css", ".webmanifest": "manifest" };

// ---------- Shopify ----------
const VARIANTS = path.join(SRC, "shopify", "variants.json");
let SHOP = null;
if (fs.existsSync(VARIANTS)) {
  const env = shopifyEnv(ROOT);
  if (!env) throw new Error("Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN (.env locally, Cloudflare → Settings → Build → Variables and secrets)");
  const data = JSON.parse(fs.readFileSync(VARIANTS, "utf8"));
  if (data.store !== env.domain) throw new Error(`SHOPIFY_STORE_DOMAIN is ${env.domain} but site/shopify/variants.json is for ${data.store}: update the variables, or run node scripts/shopify-variants.mjs`);
  SHOP = { domain: env.domain, token: env.token, version: API_VERSION, country: COUNTRY, variants: data.variants };
}
// the template's demo "Pay" button → window.wallopCheckout(note). The patch must match exactly once.
const PATCHES = [
  { file: "js/preload-helper.BdGIZI1L.js", from: "n(`#pay`).onclick=()=>u.textContent=e.note||`Taking you to the till.`", to: "n(`#pay`).onclick=()=>window.wallopCheckout(u)" },
];

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
let pages = 0, texts = 0, files = 0, patched = 0;
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const src = path.join(dir, f.name);
    const rel = path.relative(SRC, src).split(path.sep).join("/");
    if (f.isDirectory()) { if (rel !== "shopify") walk(src); continue; }
    const dest = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const kind = KIND[path.extname(f.name)];
    if (!kind) { fs.copyFileSync(src, dest); files++; continue; }
    let text = personalize(fs.readFileSync(src, "utf8"), kind, rel);
    if (SHOP && kind === "js") for (const p of PATCHES) if (rel === p.file) {
      if (text.split(p.from).length !== 2) throw new Error(`Checkout code not found exactly once in ${rel}`);
      text = text.replace(p.from, p.to);
      patched++;
    }
    if (SHOP && kind === "html") text = text.replace("</head>", '<script src="/_shopify.js" defer></script></head>');
    const left = /visuvate|wallopdrinks|01632|Addington|Wallop Drinks|£\d/i.exec(text);
    if (left) throw new Error(`Original detail "${left[0]}" left in ${rel}: add a rule to scripts/content.mjs`);
    if (kind === "html" && !text.includes('class="ebm-logo"') && text.includes('class="logo"')) throw new Error(`Header wordmark not replaced in ${rel}`);
    fs.writeFileSync(dest, text);
    kind === "html" ? pages++ : texts++;
  }
};
walk(SRC);
if (SHOP) {
  if (patched !== PATCHES.length) throw new Error(`Checkout patched in ${patched}/${PATCHES.length} files`);
  const browser = fs.readFileSync(path.join(ROOT, "scripts", "shopify-browser.js"), "utf8");
  fs.writeFileSync(path.join(OUT, "_shopify.js"), browser.replace("__WALLOP_SHOPIFY__", JSON.stringify(SHOP)));
}
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
fs.writeFileSync(path.join(OUT, "_headers"), [
  "/*", "  X-Robots-Tag: noindex, nofollow", "",
  "/_shopify.js", "  Cache-Control: no-cache", "",
  "/js/*", "  Cache-Control: public, max-age=31536000, immutable", "",
  "/assets/*", "  Cache-Control: public, max-age=604800", "",
].join("\n"));
console.log(`dist/: ${pages} pages, ${texts} scripts/styles, ${files} other files · checkout: ${SHOP ? `Shopify (${SHOP.domain})` : "demo (no site/shopify/variants.json yet)"}`);
