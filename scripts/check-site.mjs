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

// images need alt text; new-tab links need rel="noopener"
for (const [p, s] of Object.entries(html)) {
  for (const [tag] of s.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]*"/.test(tag)) fail(`${p}: image without alt: ${tag.slice(0, 80)}`);
  for (const [tag] of s.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(tag)) fail(`${p}: target=_blank without rel=noopener: ${tag.slice(0, 80)}`);
}

// JS hooks the redesign must keep (see QA.md): renaming any of these breaks navigation
const hooks = ['id="panel"', 'id="converge"', 'id="mailnote"', 'data-copy=', 'class="casebar"', 'class="casenav"', 'data-close', 'class="vd"', 'class="ct"'];
for (const h of hooks) if (!idx.includes(h)) fail(`index.html: JS hook ${h} missing`);
for (const c of CASES) {
  if (!new RegExp(`class="piece[^"]*"[^>]*data-p="${c}"`).test(idx)) fail(`index.html: card .piece[data-p="${c}"] missing`);
  if (!new RegExp(`id="s-${c}"[\\s\\S]*?<h3 tabindex="-1"`).test(idx)) fail(`index.html: s-${c} needs an h3 with tabindex="-1" for focus`);
}

// counts that must appear, with their source (GovForge-Official- repo at 6d3c18a, Dec 15)
const must = { 'index.html': ['133', '21', '19 decision records', 'Merged pull requests</span><span>26'], 'about.html': ['26 merged pull requests', '19 decision records', '133 unit tests', '21 automated checks'] };
for (const [p, list] of Object.entries(must)) for (const m of list) if (!html[p].includes(m)) fail(`${p}: expected "${m}"`);

// optional: recount from a local GovForge clone. GOVFORGE_DIR=../GovForge-Official- node scripts/check-site.mjs
if (process.env.GOVFORGE_DIR) {
  const { readdirSync } = await import('node:fs');
  const g = process.env.GOVFORGE_DIR;
  const dec = readdirSync(`${g}/docs/decisions`).filter((f) => /^\d{3}-.*\.md$/.test(f)).length;
  const its = (f) => (readFileSync(`${g}/${f}`, 'utf8').match(/^\s*(it|test)(\.each)?\(/gm) || []).length;
  const iso = its('scripts/two-org-check.ts') + its('scripts/demo-isolation-check.ts');
  console.log(`GovForge repo: ${dec} decision records, ${iso} isolation checks`);
  if (!idx.includes(`<b>${dec}</b><span>decision records`)) fail(`index.html: decision count on the GovForge card isn't ${dec}`);
  if (!idx.includes(`<b>${iso}</b><span>automated checks`)) fail(`index.html: isolation count on the GovForge card isn't ${iso}`);
  console.log('Unit tests are counted by running `npx vitest run` in the GovForge repo; compare with 133.');
}

console.log(fails ? `\n${fails} problem(s)` : 'All checks passed');
process.exit(fails ? 1 : 0);
