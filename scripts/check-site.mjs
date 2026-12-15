// Static checks for the portfolio. No dependencies: run with `node scripts/check-site.mjs`.
// Checks: unique ids, every #anchor and data-open target exists, every local file link exists,
// case deep links match the script, and the counts reconciled against the GovForge repo stay consistent.
import { readFileSync, existsSync } from 'node:fs';
const pages = ['index.html', 'about.html'];
const CASES = ['govforge', 'hakeacare', 'evident'];
let fails = 0;
const fail = (m) => { fails++; console.log('FAIL ' + m); };
const html = Object.fromEntries(pages.map((p) => [p, readFileSync(p, 'utf8')]));

for (const [p, s] of Object.entries(html)) {
  const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) fail(`${p}: duplicate ids ${[...new Set(dup)].join(', ')}`);
  for (const [, a] of s.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(a) && !CASES.includes(a)) fail(`${p}: #${a} has no target`);
  for (const [, t] of s.matchAll(/data-open="([^"]+)"/g)) if (!s.includes(`id="s-${t}"`)) fail(`${p}: data-open="${t}" has no story`);
  for (const [, f] of s.matchAll(/(?:href|src)="([^"#:?$]+\.(?:pdf|png|jpg|svg|css))"/g)) if (!existsSync(f.replace(/^\//, ''))) fail(`${p}: missing file ${f}`);
  for (const [, u] of s.matchAll(/href="\/(?:about)?#([^"]+)"/g)) {
    const target = html[s === html['index.html'] ? 'about.html' : 'index.html'];
    if (!CASES.includes(u) && !target.includes(`id="${u}"`) && !s.includes(`id="${u}"`)) fail(`${p}: cross-page #${u} has no target`);
  }
}
const idx = html['index.html'];
if (!/const CASES=\['govforge','hakeacare','evident'\]/.test(idx)) fail('index.html: CASES list in the script changed; update deep links');
for (const c of CASES) if (!idx.includes(`id="s-${c}"`)) fail(`index.html: story s-${c} missing`);

// counts that must not drift (source: GovForge-Official- repo, Dec 15)
const stale = [/\b122\b/, /\b18 decision/, /\b23 merged/, /\b25 (?:merged|pull)/, /\b17 decisions/];
for (const [p, s] of Object.entries(html)) for (const r of stale) if (r.test(s)) fail(`${p}: stale count ${r}`);

console.log(fails ? `\n${fails} problem(s)` : 'All checks passed');
process.exit(fails ? 1 : 0);
