// Header wordmark "WALLOP by El Mehdi" in the template's own lettering.
//
// The template's wordmark (the "Wallop" that appears in the header when you scroll) is six hand-drawn SVG letters:
// W A L L O P, each in a 616 × 1000 cell. The site has no font file for it and no other letters, so the letters of
// "BY EL MEHDI" are built from pieces of those same paths (same strokes, same curves):
//   I = W's left stem, mirrored top/bottom  E = L + two copies of its foot   H = two I + the L's foot as the bar
//   D = the L's stem (mirrored) + the right half of O        B = two half-height D           M = W upside down
//   Y = W's arm tops + the lower half of O + an L-stem tail
// "WALLOP" keeps its exact paths and size; "BY EL MEHDI" follows at half height on the same baseline.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(ROOT, "site", "index.html"), "utf8");
const at = html.indexOf('<a class="logo"');
const original = html.slice(html.indexOf("<svg", at), html.indexOf("</svg>", at) + 6);
const letters = [...original.matchAll(/<path transform="translate\((\d+) 0\)" d="([^"]+)"[^>]*>/g)];
if (letters.length !== 6) throw new Error(`logo.mjs: expected the 6 letters of the template wordmark, found ${letters.length}`);
const D = { W: letters[0][2], A: letters[1][2], L: letters[2][2], O: letters[4][2], P: letters[5][2] };

const id = (n) => `ebm-${n}`;
const use = (n, clip) => `<use href="#${id(n)}"${clip ? ` clip-path="url(#${id(clip)})"` : ""}/>`;
const rect = (n, x, y, w, h) => `<clipPath id="${id(n)}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;

const DEFS = [
  ...["W", "L", "O"].map((k) => `<path id="${id(k)}" d="${D[k]}" fill="currentColor" fill-rule="evenodd"/>`),
  rect("top", -40, -10, 700, 516), // y < 506 (top half of the L's stem, no foot)
  rect("wstem", -40, -10, 240, 516), // W's left stem, top half (x < 200, before its middle spike)
  rect("foot", 200, 660, 460, 350), // the L's foot
  rect("left", -40, -10, 290, 1020), // x < 250
  rect("right", 232, -10, 428, 1020), // x > 232
  rect("arms", -40, -10, 700, 262), // W above its middle spike (overlaps the bowl, which starts at 245)
  rect("bowl", -40, 495, 700, 515), // lower half of O
  rect("tail", -40, 600, 700, 410), // bottom of I
  `<g id="${id("S")}">${use("L", "top")}<g transform="matrix(1 0 0 -1 0 1000)">${use("L", "top")}</g></g>`, // wide stem
  `<g id="${id("I")}">${use("W", "wstem")}<g transform="matrix(1 0 0 -1 0 1000)">${use("W", "wstem")}</g></g>`, // straight stem
  `<g id="${id("E")}">${use("L")}<g transform="translate(0 -475.2) scale(1 .72)">${use("L", "foot")}</g><g transform="translate(30 -90.6) scale(.85 .66)">${use("L", "foot")}</g></g>`,
  `<g id="${id("H")}">${use("I")}<g transform="matrix(-1 0 0 1 616 0)">${use("I")}</g><g transform="translate(-5.4 -49.2) scale(.777 .62)">${use("L", "foot")}</g></g>`,
  `<g id="${id("D")}">${use("S", "left")}${use("O", "right")}</g>`,
  `<g id="${id("B")}"><g transform="scale(.92 .52)">${use("D")}</g><g transform="translate(0 470) scale(1 .53)">${use("D")}</g></g>`,
  `<g id="${id("M")}" transform="matrix(1 0 0 -1 0 1000)">${use("W")}</g>`,
  `<g id="${id("Y")}">${use("W", "arms")}<g transform="translate(0 -250)">${use("O", "bowl")}</g><g transform="translate(184 0) scale(.75 1)">${use("S", "tail")}</g></g>`,
];
// ink extent (x) of each letter in local units, measured by rendering them. WALLOP's letters touch (gap ≈ −9), which
// works for its round shapes; the straight stems of E, H, D, I need air, so these get a small positive gap.
const EXTENT = { B: [-11, 607], Y: [-11, 607], E: [-11, 614], L: [-11, 614], M: [-15, 611], H: [-15, 630], D: [-11, 607], I: [-15, 175] };
const SMALL = 0.5, GAP = 150, SPACE = 320, KERN = 50;

let pen = 0; // left ink edge of the next letter
const small = [];
for (const ch of "BY EL MEHDI") {
  if (ch === " ") { pen += SPACE; continue; }
  const [l, r] = EXTENT[ch];
  small.push(`<g transform="translate(${pen - l} 0)">${use(ch)}</g>`);
  pen += r - l + KERN;
}
const X0 = 3666 + GAP; // after the P of WALLOP
const width = Math.ceil(X0 + 16 + (pen - KERN) * SMALL + 12);

const body = original.slice(original.indexOf(">") + 1, original.lastIndexOf("</svg>")); // the six original letters, untouched
export const LOGO_SVG = `<svg class="ebm-logo" viewBox="-16 0 ${width} 1000" aria-hidden="true"><defs>${DEFS.join("")}</defs>${body}<g transform="translate(${X0} ${1000 * (1 - SMALL)}) scale(${SMALL})">${small.join("")}</g></svg>`;
/** CSS widths that keep "WALLOP" at the template's size (118px desktop, 96px phone for its 3712 units). */
export const LOGO_WIDTH = { desktop: Math.round((width * 118) / 3712), phone: Math.round((width * 96) / 3712) };
