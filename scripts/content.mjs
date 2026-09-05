// Site content: brand name, contact details, links, prices and the header wordmark. Applied by scripts/build.mjs
// to every HTML, JS, CSS and manifest file of site/ (the template site, left as is) on the way to dist/.
// Edit ME below, then rebuild (npm run build).
import { LOGO_SVG, LOGO_WIDTH } from "./logo.mjs";

export const ME = {
  brand: "Wallop by El Mehdi",
  email: "elmehdisekrare@gmail.com",
  phone: "07 00 21 42 82",
  tel: "tel:+212700214282",
  linkedin: "https://www.linkedin.com/in/el-mehdi-sekrare-77000629b",
  github: "https://github.com/elmehdi-sekrare",
  portfolio: "https://portfolio.elmehdii.workers.dev/",
  fullName: "El Mehdi Sekrare",
  city: "Mohammedia, Morocco",
  map: "https://maps.google.com/?q=Mohammedia,+Morocco",
};
/** The live site (Cloudflare). Used for canonical/og URLs and the CSV images. */
export const SITE_URL = (process.env.SITE_URL || "https://wallop-by-elmehdi.elmehdii.workers.dev").replace(/\/$/, "");
/** Prices are shown in Moroccan dirhams: the template's pound prices × RATE (the Shopify store sells in MAD too). */
export const RATE = 10;
export const CURRENCY = "MAD";
const mad = (gbp) => `${Math.round(Number(gbp) * RATE)} ${CURRENCY}`;

// "Built by El Mehdi" badge (spec: D:\elmehdi-30-days\BRAND.md), replaces the template's "Built by Visuvate" badge
const M_LOGO = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 21V6.4L5.4 3h1.4L12 9.9 17.2 3H22v18h-4.6v-9.8L12 18.3l-5.4-7.1V21z"/></svg>`;
const BADGE = `<a class="ebm-badge" href="${ME.linkedin}" target="_blank" rel="noopener" aria-label="Built by El Mehdi (opens in a new tab)">${M_LOGO}<span>Built by El Mehdi</span></a>`;
// Credit line at the very bottom, after the site's footer
const CREDIT = `<div class="ebm-credit">Designed &amp; developed by <a href="${ME.portfolio}" target="_blank" rel="noopener" aria-label="El Mehdi Sekrare, portfolio (opens in a new tab)">${ME.fullName}</a></div>`;
const CSS = `<style data-ebm>
.ebm-badge{position:fixed;left:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px 0 10px;box-sizing:border-box;border-radius:12px;background:#fff;color:#0b0b0c;text-decoration:none;font:500 13px/1 "Instrument Sans","Inter",system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 1px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.08);transition:transform .2s ease,box-shadow .2s ease;-webkit-font-smoothing:antialiased}
.ebm-badge svg{width:14px;height:14px;flex:none;display:block}
.ebm-badge:hover{transform:translateY(-1px);box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.16),0 6px 16px rgba(0,0,0,.10)}
.ebm-badge:focus-visible{outline:2px solid #0b0b0c;outline-offset:2px}
@media (max-width:809.98px){.ebm-badge{width:38px;height:38px;padding:8px;justify-content:center}.ebm-badge span{display:none}.ebm-badge svg{width:18px;height:18px}}
.ebm-credit{position:relative;z-index:25;box-sizing:border-box;width:100%;padding:18px 24px calc(18px + env(safe-area-inset-bottom,0px));text-align:center;background:#2A1458;color:rgba(255,255,255,.62);font:500 13px/1.5 Gabarito,system-ui,sans-serif;letter-spacing:.01em;border-top:1px solid rgba(255,255,255,.1);-webkit-font-smoothing:antialiased}
.ebm-credit a{color:#fff;font-weight:600;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(255,255,255,.4);transition:text-decoration-color .2s ease}
.ebm-credit a:hover{text-decoration-color:currentColor}
.ebm-credit a:focus-visible{outline:2px solid #fff;outline-offset:3px;border-radius:2px}
@media (max-width:809.98px){.ebm-credit{padding-bottom:calc(66px + env(safe-area-inset-bottom,0px))}}
/* header wordmark "Wallop by El Mehdi": same lettering, wider than the template's 118px / 96px "Wallop" */
.hd .logo svg.ebm-logo{width:${LOGO_WIDTH.desktop}px}
@media (max-width:809.98px){.hd .logo svg.ebm-logo{width:${LOGO_WIDTH.phone}px}}
@media print{.ebm-badge{display:none}}
</style>`;

const VV = `href="https://visuvate.com/" target="_blank" rel="noopener"`;
// exact replacements: [from, to, kinds] (kinds: html, js, css, manifest)
const EXACT = [
  // footer contact list, "Say hello" in the header menu, the email link on the delivery page
  [`<a ${VV}>hello@wallopdrinks.co.uk</a>`, `<a href="mailto:${ME.email}">${ME.email}</a>`, "html"],
  [`<a class="txt" ${VV}>hello@wallopdrinks.co.uk</a>`, `<a class="txt" href="mailto:${ME.email}">${ME.email}</a>`, "html"],
  [`<a ${VV}>01632 960 418</a>`, `<a href="${ME.tel}">${ME.phone}</a>`, "html"],
  [`<a ${VV}>Instagram</a>`, `<a href="${ME.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`, "html"],
  [`<a ${VV}>TikTok</a>`, `<a href="${ME.github}" target="_blank" rel="noopener">GitHub</a>`, "html"],
  [`<a ${VV}>Say hello</a>`, `<a href="mailto:${ME.email}">Say hello</a>`, "html"],
  [`<a ${VV}>14 Addington Laundry, Margate CT9</a>`, `<a href="${ME.map}" target="_blank" rel="noopener">${ME.city}</a>`, "html"],
  // words in pages
  ["at 14 Addington Laundry, Margate CT9", `in ${ME.city}`, "html"],
  ["14 Addington Laundry, Margate CT9", ME.city, "html"],
  ["hello@wallopdrinks.co.uk", ME.email, "html"],
  ["01632 960 418", ME.phone, "html"],
  ["Wallop Drinks Ltd", ME.brand, "html"],
  ["Wallop Drinks", ME.brand, "html"],
  ["https://wallop.visuvate.com", SITE_URL, "html"],
  [`<meta property="og:site_name" content="Wallop">`, `<meta property="og:site_name" content="${ME.brand}">`, "html"],
  ['aria-label="Wallop, home"', `aria-label="${ME.brand}, home"`, "html"],
  // bag code (pack price and postage × RATE in the page data, then the formatting)
  ["`£`+p()*e.pack.price", "p()*e.pack.price+` " + CURRENCY + "`", "js"],
  ["Postage is £${e.pack.postage.toFixed(2)}.", "Postage is ${e.pack.postage} " + CURRENCY + ".", "js"],
  ['<span class="cost">£${t.n*e.pack.price}</span>', '<span class="cost">${t.n*e.pack.price} ' + CURRENCY + "</span>", "js"],
  ['"name": "Wallop"', `"name": "${ME.brand}"`, "manifest"],
];

export function personalize(text, kind, file = "") {
  for (const [from, to, kinds] of EXACT) if (kinds.split(",").includes(kind)) text = text.split(from).join(to);
  if (kind === "html") {
    // page data: "pack":{"price":12,"cans":6,"postage":3.5,"freeFrom":3} → MAD
    text = text.replace(/"pack":\{"price":([\d.]+),"cans":(\d+),"postage":([\d.]+)/, (m, p, c, s) => `"pack":{"price":${Math.round(p * RATE)},"cans":${c},"postage":${Math.round(s * RATE)}`);
    // remaining "£12", "£3.50" in text
    text = text.replace(/£(\d+(?:\.\d{2})?)/g, (m, n) => mad(n));
    // titles: "Apple | Wallop" → "Apple | Wallop by El Mehdi", "Wallop: fizzy…" → "Wallop by El Mehdi: fizzy…"
    text = text.replace(/(<title>[^<]*\| )Wallop(<\/title>)/g, `$1${ME.brand}$2`).replace(/((?:og:title|twitter:title)" content="[^"]*\| )Wallop"/g, `$1${ME.brand}"`)
      .replace(/(<title>)Wallop:/g, `$1${ME.brand}:`).replace(/((?:og:title|twitter:title)" content=")Wallop:/g, `$1${ME.brand}:`);
    // header wordmark (appears when you scroll): "Wallop" → "Wallop by El Mehdi" in the same lettering (scripts/logo.mjs)
    text = text.replace(/(<a class="logo" href="\/" aria-label="[^"]*">)<svg viewBox="-16 0 3712 1000" aria-hidden="true">[\s\S]*?<\/svg>/, `$1${LOGO_SVG}`);
    // the template badge (+ its inline script) → his badge (bottom-left)
    text = text.replace(/<a class="vv-badge"[\s\S]*?<\/a>/, BADGE).replace(/<script>\/\* Built by Visuvate badge[\s\S]*?<\/script>/, "");
    text = text.replace("</head>", CSS + "</head>");
    // after the site footer
    text = text.replace(/(<footer data-bg[\s\S]*?<\/footer>)/, "$1" + CREDIT);
  }
  return text;
}
