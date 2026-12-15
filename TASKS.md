# Portfolio tasks and ownership

Two agents work on this repo in parallel: Claude (content and engineering) and ChatGPT/Codex (UI/UX design).
Neither merges to `main` or deploys to production; Angela merges every PR herself.
Each agent works only on its own branch and doesn't edit files the other agent owns without agreeing it here first.

## Handoff to Codex (Dec 16, 10:23 AM Sydney)

- **Handoff commit:** `a4cd183ef44503edfd33ba20471520c67db58f40` (short `a4cd183`) on `claude/content-engineering`. Codex starts the UI/UX redesign from here.
- The commit that adds this section is documentation only. Everything after it from Claude is QA and engineering only, on a separate branch `claude/qa-engineering`, and doesn't touch `site.css`, `content-components.css` or page markup.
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

## Progress (Claude)

- [x] Scan for metric and count mismatches; GovForge counts checked against its repo (133 unit tests, 21 isolation checks, 19 decisions, 26 merged PRs, 6 production issues)
- [x] Hero: new headline, differentiator, facts list, CTAs
- [x] 3-step framework descriptions span the lifecycle
- [x] Case studies rebuilt on the 8-part structure with stat cards, diagrams, story cards and QA tables (GovForge, HakeaCare, Evident R&D)
- [x] Case navigation: sticky back bar, deep links (`/#govforge`, `/#hakeacare`, `/#evident`), previous/next, Escape to close
- [x] About: 4 pillars, KOTAI bullets rewritten from verified facts, GovForge counts, Split and Settle, skills in 5 categories
- [x] Contact block on both pages: name, school, role, what she's seeking
- [x] `scripts/check-site.mjs`: ids, anchors, deep links, local files and stale counts all pass
- [ ] Click-through test in a real browser (no browser in Claude's environment; Angela or Codex on the Vercel preview)
- [ ] Open PR from `claude/content-engineering` for Angela's review (draft, waiting on her go-ahead)

## Integration requirements

1. Codex branches from `main` or from `recruiter-upgrade`, not both; say which here.
2. Whoever merges second rebases on `main` and re-checks the case pages at 375 / 768 / 1280 px.
3. Release acceptance (Codex) should include: every number on the site matches the source list in the PR description; a case opens to its own top with the back bar visible; deep links work on a fresh load.
