// Shopify product CSV:  node scripts/shopify-csv.mjs   (SITE_URL=https://… to point the images at the live site)
//
// Writes shopify-products.csv (Shopify's product import format): the six flavour six-packs and the mixed six-pack
// (scripts/products.mjs), MAD prices, descriptions from the flavour pages, images from the live site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL } from "./content.mjs";
import { products, VENDOR } from "./products.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HEAD = ["Handle", "Title", "Body (HTML)", "Vendor", "Product Category", "Type", "Tags", "Published",
  "Option1 Name", "Option1 Value", "Variant SKU", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty",
  "Variant Inventory Policy", "Variant Fulfillment Service", "Variant Price", "Variant Compare At Price",
  "Variant Requires Shipping", "Variant Taxable", "Variant Barcode", "Image Src", "Image Position", "Image Alt Text",
  "Gift Card", "SEO Title", "SEO Description", "Variant Image", "Variant Weight Unit", "Cost per item", "Status"];
const rows = [];
for (const p of products()) {
  p.images.forEach((img, i) => {
    const r = Object.fromEntries(HEAD.map((h) => [h, ""]));
    r.Handle = p.handle;
    if (i === 0) Object.assign(r, {
      Title: p.title, "Body (HTML)": p.body, Vendor: VENDOR, Type: p.type, Tags: p.tags.join(", "), Published: "TRUE",
      "Option1 Name": "Title", "Option1 Value": "Default Title", "Variant SKU": p.sku, "Variant Grams": p.grams,
      "Variant Inventory Tracker": "shopify", "Variant Inventory Qty": "100", "Variant Inventory Policy": "deny",
      "Variant Fulfillment Service": "manual", "Variant Price": p.price, "Variant Requires Shipping": "TRUE", "Variant Taxable": "TRUE",
      "Gift Card": "FALSE", "SEO Title": `${p.title} | ${VENDOR}`, "SEO Description": p.seoDescription, "Variant Image": img.url,
      "Variant Weight Unit": "g", Status: "active",
    });
    Object.assign(r, { "Image Src": img.url, "Image Position": String(i + 1), "Image Alt Text": img.alt });
    rows.push(r);
  });
  console.log(`${p.handle.padEnd(26)} ${p.title.padEnd(24)} ${p.price} MAD  ${p.images.length} photos`);
}
const cell = (s) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
fs.writeFileSync(path.join(ROOT, "shopify-products.csv"), [HEAD, ...rows.map((r) => HEAD.map((h) => r[h]))].map((r) => r.map(cell).join(",")).join("\n") + "\n");
console.log(`\nshopify-products.csv: ${rows.filter((r) => r.Title).length} products, ${rows.length} rows · images on ${SITE_URL}`);
