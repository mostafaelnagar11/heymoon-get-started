/* After a PAGES=1 export, point the public assets at the Pages base path.
 *
 * Next adds the base path to its own routes, scripts and fonts, but not to plain strings like "/creators/x.jpg" or
 * url('/Ad Details.png') that the components and mock data use for files in public/. This rewrites those strings in
 * the exported HTML, JS and CSS, for the top-level entries of public/ only. */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "/heymoon-get-started";
const OUT = "out";
const roots = readdirSync("public").map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const re = new RegExp(`(["'\`(=]|&#x27;|&quot;|\\\\")/(${roots.join("|")})(?=[/"'\`)?&\\\\]|$)`, "g");

let files = 0, hits = 0;
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|js|css|txt)$/.test(n)) continue;
    const s = readFileSync(p, "utf8");
    let c = 0;
    const t = s.replace(re, (_, pre, root) => { c++; return `${pre}${BASE}/${root}`; });
    if (c) { writeFileSync(p, t); files++; hits += c; }
  }
};
walk(OUT);
console.log(`pages-prefix: ${hits} asset paths in ${files} files`);
