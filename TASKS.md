# Portfolio tasks and ownership

Two agents work on this repo in parallel: Claude (content and engineering) and ChatGPT/Codex (UI/UX design).
Neither merges to `main` or deploys to production; Angela merges every PR herself.
Each agent works only on its own branch and doesn't edit files the other agent owns without agreeing it here first.

## Handoff to Codex (Dec 16, 10:23 AM Sydney)

- **Handoff commit:** `a4cd183ef44503edfd33ba20471520c67db58f40` (short `a4cd183`) on `claude/content-engineering`. Codex starts the UI/UX redesign from here.
- The commit that adds this section is documentation only. Everything after it from Claude is QA and engineering only and doesn't touch `site.css`, `content-components.css` or page markup. The QA work started on `claude/qa-engineering` and was fast-forwarded into `claude/content-engineering` on Dec 16, so both branches share it.
- To see exactly what Codex changed since the handoff: `git diff a4cd183 -- .`

## Owners

| Area | Owner | Branch |
|---|---|---|
| Positioning and content, case study structure, technical accuracy and metrics, diagrams and artifacts, application logic, content data, navigation and routing, functional tests | Claude | `claude/content-engineering` (same commit as `recruiter-upgrade`, which is kept) |
| Global visual design system, typography, spacing, grids, alignment, visual presentation of components, recruiter UX, information hierarchy, visual density, responsive styling, accessibility and visual QA | ChatGPT/Codex | its own branch (add the name here) |

## Files

| File | Owner | Notes |
|---|---|---|
| `index.html`, `about.html` markup and copy | Claude | Codex: change class names or wrapper markup only by agreeing it here, so the content and the script don't break. |
| Inline `<script>` in both pages | Claude | Case panel, deep links (`/#govforge`, `/#hakeacare`, `/#evident`), back bar, previous/next, Escape to close. |
| `scripts/check-site.mjs` | Claude | Static checks; run before every PR. |
| `scripts/behavior-test.mjs` | Claude | jsdom behavior and history tests; run before every PR. |
| `QA.md` | Claude | How to test, JS hooks, browser acceptance steps, open issues. |
| `METRICS.md` | Claude | Authoritative GovForge numbers, evidence and method. |
| `site.css` | Codex | Not changed on Claude's branches. |
| `content-components.css` | Codex (visual presentation) | Claude wrote a first pass so the new content renders. Codex can restyle or fold it into `site.css`; keep the class names below, or update this file with the new ones. |
| `TASKS.md` | Shared | Edit only your own rows; append, don't rewrite. |
| `docs/*.pdf`, images, `Angela_Du_Resume.pdf` | Angela | Not changed by either agent. |

## Content component classes (markup contract)

`.badge` status badge · `.stats` / `.stat` summary cards (Measured, Projected, Target) · `.pts` bold-lead bullets · `.evq` evidence-quality note · `.gwt` user story card with Given/When/Then · `.qa` release gate table with `.st.pass/.fail/.open` · `.flow` SVG system diagram with legend · `.funnel` · `.trace` stepper · `.casebar` sticky back bar · `.casenav` previous/next · `.hdiff`, `.hfacts` hero facts · `.pillars` · `.sk5` / `.lvl` skills with a "familiar" marker.

## Hand-offs to Codex

- **Status colors:** `--ok`, `--flag`, `--hold` (and tints) are provisional, defined at the top of `content-components.css`. When Codex sets status colors, move them into `site.css` and delete them from the component file.
- **Type scale, spacing, radius, accent, fonts:** reused from `site.css` tokens. No new sizes were added.
- **Hero grid:** the `.avail` row was removed from the markup, so `content-components.css` overrides `.hero .wrap` grid areas. Fold this into `site.css` if Codex reworks the hero.
- **Case panel:** `.panel.open.settled>div{overflow:visible}` makes the sticky case bar work. Keep it if the panel's animation changes.
- **Old classes no longer in the markup:** `.avail`, `.close`, `.nextcase`, `.story .top`, `.depth`. Safe to delete from `site.css`.

## Engineering after the handoff (Dec 16)

All on `claude/content-engineering`, after handoff commit `a4cd183`. None of them touch `site.css` or `content-components.css`.

| Commit | What | Files |
|---|---|---|
| `9c7e059` | Records the handoff SHA | `TASKS.md` |
| `df8ad11`, `e0be64d` | QA: stronger static checks, jsdom behavior tests, browser acceptance tests | `scripts/check-site.mjs`, `scripts/behavior-test.mjs`, `QA.md` |
| `c9a0e61` | Case studies use real browser history (Back, Forward, refresh, direct entry, capitalized deep links, header links while a case is open) | `index.html` (inline case-navigation script only), `scripts/behavior-test.mjs` |
| `be392cd` | Verified GovForge numbers; QA updated for history | `METRICS.md`, `QA.md`, `scripts/behavior-test.mjs` |
| this commit | Records the above | `TASKS.md` |

Outside this repo:
- **GovForge repo:** branch `claude/readme-metrics`, commit `1c0ccfd`, changes the README's "Decision log (17 decisions)" to 19. Not merged; no PR opened.
- **Resume:** the editable Word file Claude can reach (`portfolio-drafts/Angela_Du_Resume.docx`, saved Dec 14) is older than the site's `Angela_Du_Resume.pdf` (Dec 15, which adds the staging-testing bullet). A copy with only the three numbers changed is saved as `portfolio-drafts/Angela_Du_Resume_metrics-Dec16.docx`; the original is untouched. The site PDF was not regenerated, because doing it from the older Word file would drop the Dec 15 bullet. Replacement text for the current resume:
  - "merged 25 pull requests and documented 18 decision records" → "merged 26 pull requests and documented 19 decision records"
  - "release gates of 122 automated tests run on every pull request plus 21 tenant-isolation checks" → "release gates of 133 automated tests run on every pull request plus 21 tenant-isolation checks"

### What changed in the case-navigation script (for Codex)

Only the inline script block that starts `// case studies: open in place` in `index.html`. Every class, id and data attribute it uses is the same as at the handoff. New behavior: `history.pushState` when a case opens from the overview, `replaceState` between cases, the back bar and Escape call `history.back()` when they can, a `popstate` / `hashchange` handler syncs the panel to the URL, and `history.scrollRestoration` is `manual` so the overview's saved scroll position is restored. If Codex's branch edits that script, keep Codex's markup changes and take this block from `c9a0e61`.

## Progress (Claude)

- [x] Scan for metric and count mismatches; GovForge counts checked against its repo (133 unit tests, 21 isolation checks, 19 decisions, 26 merged PRs, 6 production issues)
- [x] Hero: new headline, differentiator, facts list, CTAs
- [x] 3-step framework descriptions span the lifecycle
- [x] Case studies rebuilt on the 8-part structure with stat cards, diagrams, story cards and QA tables (GovForge, HakeaCare, Evident R&D)
- [x] Case navigation: sticky back bar, deep links (`/#govforge`, `/#hakeacare`, `/#evident`), previous/next, Escape to close
- [x] About: 4 pillars, KOTAI bullets rewritten from verified facts, GovForge counts, Split and Settle, skills in 5 categories
- [x] Contact block on both pages: name, school, role, what she's seeking
- [x] `scripts/check-site.mjs`: ids, anchors, deep links, local files and stale counts all pass
- [x] Browser history for case studies, with 69 jsdom tests passing
- [x] METRICS.md: verified counts with evidence and method
- [x] GovForge README count fixed on its own branch (waiting for Angela to merge)
- [ ] Resume PDF: Angela updates the three numbers in her current resume file and exports the PDF (Claude's Word copy is an older version)
- [ ] Click-through test in a real browser (no browser in Claude's environment; Angela or Codex on the Vercel preview)
- [ ] Open PR from `claude/content-engineering` for Angela's review (draft, waiting on her go-ahead)

## Integration requirements

1. Codex started from `claude/content-engineering` at `a4cd183`. To bring Claude's later work in: `git fetch origin && git merge origin/claude/content-engineering` on Codex's branch. Expected overlap is only `TASKS.md` (keep both sides' rows) and, if Codex edited it, the case-navigation script in `index.html` (take Claude's block from `c9a0e61`, keep Codex's markup).
2. Whoever merges second rebases on `main` and re-checks the case pages at 375 / 768 / 1280 px.
3. Release acceptance (Codex) should include: every number on the site matches METRICS.md; a case opens to its own top with the back bar visible; deep links work on a fresh load; QA.md browser steps 1 to 29 pass in Chrome and Safari.
4. Before any PR: `node scripts/check-site.mjs` and `node scripts/behavior-test.mjs` both pass.

## Codex UI/UX review

- [x] Created codex/ui-ux-redesign from claude/content-engineering at a4cd183ef44503edfd33ba20471520c67db58f40 per Angela's updated branch instruction.
- [x] CSS, visual audit, design system and local Chrome checks completed. See DESIGN_SYSTEM.md and QA_CHECKLIST.md.
- [ ] Coordinate proposed semantics and motion controls with Claude before editing HTML. Independent preview review pending.
