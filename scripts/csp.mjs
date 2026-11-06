// Runs after `astro build`: swaps 'unsafe-inline' in dist/_headers' script-src for the sha256 of every inline script,
// so only the site's own inline scripts and speculation rules can run. JSON-LD blocks never run, so they are skipped.
// Chrome ignores 'inline-speculation-rules' once hashes are listed, so the rules are hashed too.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const hashes = new Set();
for (const file of readdirSync(dist, { recursive: true }).filter((name) => name.endsWith(".html"))) {
  for (const [, body] of readFileSync(new URL(file, dist), "utf8").matchAll(/<script(?: type="speculationrules")?>([\s\S]*?)<\/script>/g)) {
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
}
const headers = readFileSync(new URL("_headers", dist), "utf8");
const updated = headers.replace(/(script-src [^;]*)'unsafe-inline'/, `$1${[...hashes].sort().join(" ")}`);
if (updated === headers) throw new Error("csp.mjs: no 'unsafe-inline' in script-src of dist/_headers");
writeFileSync(new URL("_headers", dist), updated);
console.log(`csp.mjs: ${hashes.size} inline script hashes in dist/_headers`);
