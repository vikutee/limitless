// Checks the static site in ./site before it goes live. No dependencies.
// Run it with: node scripts/check-site.mjs
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname, normalize } from "node:path";
import vm from "node:vm";

const SITE = "site";
const DOMAIN = "https://ourlimitlessmindset.com";
const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// A local link such as "terms", "/terms", "terms.html" or "assets/x.png" must point at a real file.
function resolveLocal(fromFile, ref) {
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean) return true;
  const base = clean.startsWith("/") ? SITE : dirname(fromFile);
  const p = normalize(join(base, clean.replace(/^\//, "")));
  const candidates = [p, p + ".html", join(p, "index.html")];
  return candidates.some((c) => existsSync(c) && statSync(c).isFile());
}

const pages = readdirSync(SITE).filter((f) => f.endsWith(".html"));
for (const page of pages) {
  const file = join(SITE, page);
  const html = readFileSync(file, "utf8");
  const meta = (attr, name) => {
    const re = new RegExp(`<meta[^>]+${attr}=["']${name}["'][^>]*>`, "i");
    const tag = html.match(re)?.[0];
    return tag?.match(/content=["']([^"']*)["']/i)?.[1];
  };

  if (!/<title>[^<]{5,}<\/title>/i.test(html)) fail(`${page}: missing <title>`);
  if (!meta("name", "description")) fail(`${page}: missing meta description`);
  if (!/<html[^>]+lang=/i.test(html)) fail(`${page}: <html> has no lang`);

  if (page !== "404.html") {
    const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1];
    if (!canonical) fail(`${page}: missing canonical link`);
    else if (!canonical.startsWith(DOMAIN)) fail(`${page}: canonical should start with ${DOMAIN}`);
  }

  const image = meta("property", "og:image");
  if (page === "index.html" && !image) fail(`${page}: missing og:image`);
  if (image) {
    if (!image.startsWith(DOMAIN + "/")) fail(`${page}: og:image must be an absolute ${DOMAIN} URL`);
    else {
      const local = join(SITE, image.slice(DOMAIN.length + 1));
      if (!existsSync(local)) fail(`${page}: og:image file ${local} does not exist`);
      else {
        const kb = statSync(local).size / 1024;
        if (kb > 600) fail(`${page}: share image is ${kb.toFixed(0)} KB; keep it under 300 KB for WhatsApp`);
        else if (kb > 300) warn(`${page}: share image is ${kb.toFixed(0)} KB; WhatsApp previews work best under 300 KB`);
      }
    }
  }

  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (e) { fail(`${page}: structured data (JSON-LD) does not parse: ${e.message}`); }
  }

  for (const m of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/gi)) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(ref)) continue;
    if (!resolveLocal(file, ref)) fail(`${page}: broken local link "${ref}"`);
  }
}

// settings.js must run and define the values the pages read.
try {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(join(SITE, "settings.js"), "utf8"), sandbox);
  const LM = sandbox.window.LM;
  if (!LM) fail("settings.js: window.LM is not defined");
  else {
    for (const key of ["store", "products", "login", "apply", "email", "owner", "address", "prices"]) {
      if (!(key in LM)) fail(`settings.js: missing "${key}"`);
    }
    for (const [k, v] of Object.entries(LM.prices || {})) if (!v) fail(`settings.js: price "${k}" is empty`);
    if (!LM.address) warn("settings.js: business address is still empty (UK law requires it before selling)");
  }
} catch (e) {
  fail(`settings.js: ${e.message}`);
}

for (const f of ["vercel.json", "site.webmanifest"]) {
  const p = join(SITE, f);
  if (existsSync(p)) {
    try { JSON.parse(readFileSync(p, "utf8")); } catch (e) { fail(`${f}: not valid JSON: ${e.message}`); }
  }
}

for (const w of warnings) console.log("warning: " + w);
for (const e of errors) console.log("error:   " + e);
console.log(errors.length ? `\n${errors.length} problem(s) found.` : `\nSite check passed (${pages.length} pages).`);
process.exit(errors.length ? 1 : 0);
