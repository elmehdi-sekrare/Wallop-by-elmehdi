// Variant IDs from the Shopify store:  node scripts/shopify-variants.mjs   (after the products exist in Shopify)
//
// Needs SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN (.env or environment). Fetches each six-pack by handle
// through the Storefront API and writes site/shopify/variants.json: { store, apiVersion, variants: { <flavour id | mixed>: gid } }.
// The build then turns the bag's demo "Pay" button into a real Shopify checkout (scripts/build.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shopifyEnv, storefront, API_VERSION, COUNTRY, FLAVOURS, MIXED, handleOf, skuOf } from "./shopify.mjs";
import { PRICE } from "./products.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = shopifyEnv(ROOT);
if (!env) throw new Error("Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN (in .env)");

const QUERY = `query ProductByHandle($handle: String!, $country: CountryCode) @inContext(country: $country) {
  product(handle: $handle) { id title variants(first: 5) { nodes { id sku availableForSale price { amount currencyCode } } } }
}`;
const out = { store: env.domain, apiVersion: API_VERSION, variants: {} };
const problems = [], notes = [];
for (const key of [...FLAVOURS, MIXED]) {
  const handle = handleOf(key);
  const { product } = await storefront(env, QUERY, { handle, country: COUNTRY });
  if (!product) { problems.push(`${handle}: not found (created? active and published to this token's sales channel?)`); continue; }
  const v = product.variants.nodes.find((n) => n.sku === skuOf(key)) || product.variants.nodes[0];
  out.variants[key] = v.id;
  if (Number(v.price.amount) !== Number(PRICE)) notes.push(`${handle}: Shopify ${v.price.amount} ${v.price.currencyCode}, site ${PRICE} MAD`);
  if (!v.availableForSale) notes.push(`${handle}: not available for sale in ${COUNTRY}`);
  console.log(`${handle.padEnd(26)} ${v.price.amount} ${v.price.currencyCode}  ${v.id}`);
}
if (problems.length) { console.error("Problems:\n" + problems.join("\n")); process.exit(1); }
fs.mkdirSync(path.join(ROOT, "site", "shopify"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "site", "shopify", "variants.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`\nsite/shopify/variants.json: ${Object.keys(out.variants).length} variants (Storefront API ${API_VERSION})`);
if (notes.length) console.warn("\nCheck:\n" + notes.join("\n"));
