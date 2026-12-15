# Portfolio QA

Owner: Claude (engineering QA). Branch: `claude/qa-engineering`, based on handoff commit `a4cd183` plus the TASKS.md note (`9c7e059`).
This branch adds only `QA.md` and `scripts/`. It doesn't touch `site.css`, `content-components.css` or page markup.

## Run before every PR

```bash
node scripts/check-site.mjs
npm i --no-save jsdom@24 && node scripts/behavior-test.mjs
```

Optional recount from a local GovForge clone:

```bash
GOVFORGE_DIR=../GovForge-Official- node scripts/check-site.mjs
```

No `package.json` is added on purpose: Vercel would treat the site as a Node project and try to build it.

| Script | What it checks | Result at `a4cd183` |
|---|---|---|
| `check-site.mjs` | Unique ids; every `#anchor`, `data-open` and cross-page link has a target; every local PDF, image and CSS file exists; images have alt text; new-tab links have `rel=noopener`; JS hooks below are present; required counts appear and stale ones (122, 18, 23, 25, 17) don't | All pass |
| `behavior-test.mjs` (jsdom) | 44 tests: open, re-click, next/previous wraparound, back bar, Escape, Enter, focus, `aria-expanded`, hash updates, fresh-load deep links, unknown hashes, reduced motion, screenshot viewers, copy email, About deep links, no script errors | 44 / 44 pass |

Both scripts were checked against a broken copy (renamed `#panel`, a stale `122`, a mistyped deep link) and caught all three.

## JS hooks the redesign must keep

Renaming any of these breaks navigation. Restyle freely; change the names only with a matching script change.

| Hook | Used for |
|---|---|
| `#panel` and its `.open` / `.settled` classes | Case panel; `.settled` lets the sticky back bar work after the open animation |
| `.story#s-govforge`, `#s-hakeacare`, `#s-evident`, class `.on` | Which case shows |
| `.piece[data-p]`, `.piece .frame`, `.more[data-open]` | Work cards and their open buttons |
| `[data-open]`, `[data-close]` (in `.casebar`, `.casenav`) | Open a case, back to all work |
| `.story h3[tabindex="-1"]` | Focus moves here when a case opens |
| `.viewer[data-v]` with `.frame`, `.ct`, `.vd` | Screenshot viewers |
| `[data-copy]`, `#mailnote` | Copy email |
| `#converge` | Hero canvas |
| `.rv`, `.story mark` | Scroll reveal and highlight animations |
| Deep link names `govforge`, `hakeacare`, `evident` | URLs `/#govforge` etc., linked from About |

## Browser acceptance tests (run on the Vercel preview)

Run in Chrome and Safari, at 375, 768 and 1280 px wide. Mark each pass or fail.

**Navigation**
1. Load `/`. No case is open.
2. Click the GovForge card. The page lands on the GovForge heading with the "← Back to all work" bar under the site header. The URL ends in `#govforge`.
3. Scroll down inside GovForge. The back bar stays stuck under the header the whole way.
4. Click → in the bar, then → again. HakeaCare, then Evident R&D, opens at its own top. Click → once more: GovForge.
5. Click ← from GovForge: Evident R&D.
6. Click "Back to all work". The case closes, the page returns to the Evident card, and `#evident` is gone from the URL.
7. Press Tab to a card, then Enter. It opens. Press Escape. It closes.
8. At the bottom of each case, Previous / All work / Next do the same as the bar.

**Deep links (fresh tab each)**
9. `/#govforge`, `/#hakeacare`, `/#evident` each open that case at its top, with no blank flash.
10. `/#contact` scrolls to Contact with no case open.
11. From `/about`, click "Case study →" under GovForge, and the HakeaCare and Evident links under KOTAI. Each opens the right case.

**Content and assets**
12. Every screenshot shows, and clicking one opens the full-size image in a new tab.
13. Every "↗" document card opens its PDF or GitHub page.
14. The three diagrams fit or scroll sideways on a phone. No text is cut off.
15. The test tables scroll sideways on a phone with no text overlapping.
16. Click the email address. "Copied to clipboard ✓" shows.
17. "Download resume" downloads the PDF; the header "Resume" opens it in a new tab.

**Accessibility smoke test**
18. With macOS VoiceOver or Chrome's screen reader, open a case. Focus lands on the case title.
19. Turn on Reduce Motion in system settings and repeat step 2. The case opens without animation and the back bar still sticks.

## Facts verified against sources (Dec 16)

| Claim on the site | Source | Status |
|---|---|---|
| 133 unit tests | `npx vitest run` in GovForge at `6d3c18a` | Confirmed |
| 21 isolation checks (12 + 9), 6 API checks | `scripts/two-org-check.ts`, `scripts/demo-isolation-check.ts`, `docs/test-results.md` | Confirmed |
| 19 decision records | `docs/decisions/001` to `019` | Confirmed |
| 26 merged pull requests | GovForge merge commits #1–14, #16–27 (#15 closed) | Confirmed |
| 6 production issues | `docs/operations.md` | Confirmed |
| 8 verified criteria (criteria-v1) | `src/lib/frameworks/criteria-v1.ts` | Confirmed |
| 504 / 502 error codes | `src/app/api/tools/[id]/assess/route.test.ts` | Confirmed |
| Under 10 minutes is a target | `docs/PRD.md` line 25 | Confirmed |
| Top PRD risk quote | `docs/PRD.md` line 82 | Confirmed |
| H1–H3 hypotheses | `docs/PRD.md` lines 77–79 | Confirmed |
| Review due 90 / 180 / 365 days | `docs/PRD.md`, `docs/BUILD_LOG.md` | Confirmed |
| ~$0.0005 per assessment | `docs/tech-spec-ai-assessment.md` | Confirmed |
| HakeaCare: 1 built, 3 partly, 3 not yet, 4 blocked, 3 not checked; 2 release blockers; Chrome and Safari | `docs/HakeaCare-staging-review.pdf` | Confirmed |
| HakeaCare: 5 release gates, 4 charge-once scenarios | `docs/HakeaCare-release-gates.pdf`, `docs/HakeaCare-charge-once-tests.pdf` | Confirmed |
| Evident: 8 promises, 4 before next prototype + 1 later, 3 gates, 11 × 6 = 66 checks, 24 hours, $20m / 43.5% | `docs/Evident-RD-prototype-review.pdf` | Confirmed |
| "Seven yes/no questions", 16-question gap analysis, 12-item checklist, review rounds Nov 27 / Nov 30 | Existing site copy on `main`, not in the sanitized PDFs | Carried over; Angela to confirm |

## Known behavior and open issues

| # | Finding | Severity | Owner |
|---|---|---|---|
| 1 | Opening a case replaces the URL instead of adding a history entry, so the browser Back button leaves the page rather than closing the case. | Product decision | Angela |
| 2 | Deep links are lowercase only: `/#GovForge` opens nothing. | Low | Claude, after the redesign merges |
| 3 | Clicking the header "Work" link while a case is open changes the URL to `#work` but leaves the case open; a reload then shows no case. | Low | Claude, after the redesign merges |
| 4 | Case content is hidden until JavaScript runs; with JS off, recruiters see the cards only. | Low | Codex / Angela |
| 5 | Each work card is focusable and also contains a "View case" button, so keyboard users meet two stops per card. Pre-existing. | Accessibility | Codex |
| 6 | The back bar sticks at `top: var(--header-h)`. If the header height changes in the redesign, check step 3 at every width. | Integration | Codex |
| 7 | Status colors (`--ok`, `--flag`, `--hold`) are provisional; check contrast on tinted badges and table cells. | Accessibility | Codex |
| 8 | The GovForge repo README still says "Decision log (17 decisions)"; the repo has 19. | Content, other repo | Angela |
| 9 | `Angela_Du_Resume.pdf` still says 122 tests, 18 decision records and 25 pull requests. | Content | Angela |
| 10 | Live links to LinkedIn, the GovForge app, EUR-Lex and NIST couldn't be checked from Claude's network; GitHub doc paths were checked against a local clone instead. Check them in steps 12–13. | Coverage gap | Angela / Codex |

## Integration

1. Codex's branch starts from `a4cd183` (or `9c7e059`).
2. This QA branch changes only `QA.md` and `scripts/`, so it merges cleanly in either order.
3. After Codex's work is ready, run both scripts on Codex's branch. A failure names the hook or count that changed.
4. Fixes for issues 2 and 3 change the inline script in `index.html`; Claude makes them only after the redesign merges, to avoid conflicts.
