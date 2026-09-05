// Shared Shopify settings for the scripts and the build.
// SHOPIFY_STORE_DOMAIN + SHOPIFY_STOREFRONT_TOKEN come from the environment (Cloudflare build variables) or from .env (local).
// The Storefront token is a public token (it is meant to be used in the browser), .env just keeps it out of git.
import fs from "node:fs";
import path from "node:path";

/** Latest stable Storefront API version (Shopify ships one per quarter; the next one answers early as a release candidate). */
export const API_VERSION = "2026-10";
/** The store's market: carts are created for this country (another country can make items "sold out"). */
export const COUNTRY = "MA";

/** The shop sells six-packs: six cans of one flavour, or any mix of six (the bag can spell a word with the cans' letters).
 *  Shopify products: one six-pack per flavour (key = the flavour id in the page data) + one mixed six-pack. */
export const FLAVOURS = ["watermelon", "apple", "lemon", "lychee", "orange", "passion-fruit"];
export const MIXED = "mixed";
export const handleOf = (key) => `${key}-six-pack`;
export const skuOf = (key) => `WALLOP-6-${key.toUpperCase()}`;

export function shopifyEnv(root) {
  const file = path.join(root, ".env");
  const vars = { ...process.env };
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (m && !vars[m[1]]) vars[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  const domain = (vars.SHOPIFY_STORE_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const token = vars.SHOPIFY_STOREFRONT_TOKEN || "";
  return domain && token ? { domain, token } : null;
}

export async function storefront({ domain, token }, query, variables = {}) {
  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.errors) throw new Error(`Storefront API ${res.status}: ${JSON.stringify(json?.errors || json)}`);
  return json.data;
}

/** The page data (<script type="application/json" id="data">): flavours, pack price/postage, … */
export const pageData = (html) => JSON.parse(/<script type="application\/json" id="data">([^<]*)<\/script>/.exec(html)[1]);
