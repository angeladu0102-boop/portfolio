# Portfolio tasks and ownership

Two agents work on this repo in parallel. Neither merges to `main`; Angela merges every PR herself.
Each agent works only on its own branch and doesn't edit files the other agent owns without agreeing it here first.

## Owners

| Area | Owner | Branch |
|---|---|---|
| Positioning and narrative, case study content and structure, technical artifacts and diagrams, metric reconciliation, About / Experience / Skills content, content components | Content agent | `recruiter-upgrade` |
| Global design system (type, spacing, layout, color tokens), recruiter journey, information hierarchy, responsive and accessibility rules, QA and release acceptance criteria | Design agent | its own branch (name it here) |

## Files

| File | Owner | Notes |
|---|---|---|
| `index.html` | Content agent | Markup and case-study JS (case bar, deep links, previous/next). Design agent: propose markup changes here, not in a parallel rewrite. |
| `about.html` | Content agent | Copy, pillars, experience, skills. |
| `content-components.css` | Content agent | New file. Only the content components listed below. Loads after `site.css` and uses its tokens. |
| `site.css` | Design agent | Not changed on `recruiter-upgrade`. |
| `TASKS.md` | Shared | Edit only your own rows; append, don't rewrite. |
| `docs/*.pdf`, images, `Angela_Du_Resume.pdf` | Angela | Not changed by either agent. |

## Content components (in `content-components.css`)

`.badge` status badge · `.stats` / `.stat` summary cards (Measured, Projected, Target) · `.pts` bold-lead bullets · `.evq` evidence-quality note · `.gwt` user story card with Given/When/Then · `.qa` release gate table with `.st.pass/.fail/.open` · `.flow` SVG system diagram with legend · `.funnel` · `.trace` stepper · `.casebar` sticky back bar · `.casenav` previous/next · `.hdiff`, `.hfacts` hero facts · `.pillars` · `.sk5` / `.lvl` skills with a "familiar" marker.

## Dependencies on the design agent

- **Status colors:** `--ok`, `--flag`, `--hold` (and tints) are provisional, defined at the top of `content-components.css`. When the design spec sets status colors, move them into `site.css` and delete them from the component file.
- **Type scale, spacing, radius, accent, fonts:** reused from `site.css` tokens. No new sizes were added.
- **Hero grid:** the `.avail` row was removed from the markup, so `content-components.css` overrides `.hero .wrap` grid areas. Fold this into `site.css` if the design agent reworks the hero.
- **Case panel:** `.panel.open.settled>div{overflow:visible}` makes the sticky case bar work. Keep it if the panel's animation changes.
- **Old classes no longer in the markup:** `.avail`, `.close`, `.nextcase`, `.story .top`, `.depth`. Safe to delete from `site.css`.

## Progress (content agent)

- [x] Scan for metric and count mismatches; GovForge counts checked against its repo (133 unit tests, 21 isolation checks, 19 decisions, 26 merged PRs, 6 production issues)
- [x] Hero: new headline, differentiator, facts list, CTAs
- [x] 3-step framework descriptions span the lifecycle
- [x] Case studies rebuilt on the 8-part structure with stat cards, diagrams, story cards and QA tables (GovForge, HakeaCare, Evident R&D)
- [x] Case navigation: sticky back bar, deep links (`/#govforge`, `/#hakeacare`, `/#evident`), previous/next, Escape to close
- [x] About: 4 pillars, KOTAI bullets rewritten from verified facts, GovForge counts, Split and Settle, skills in 5 categories
- [x] Contact block on both pages: name, school, role, what she's seeking
- [ ] Browser check at 375 / 768 / 1280 px
- [ ] Open PR from `recruiter-upgrade` for Angela's review (draft until the design spec lands, if she prefers)

## Integration requirements

1. Design agent branches from `main` or from `recruiter-upgrade`, not both; say which here.
2. Whoever merges second rebases on `main` and re-checks the case pages at 375 / 768 / 1280 px.
3. Release acceptance (design agent) should include: every number on the site matches the source list in the PR description; a case opens to its own top with the back bar visible; deep links work on a fresh load.
