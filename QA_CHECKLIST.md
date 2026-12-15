# Portfolio review

Base commit a4cd183ef44503edfd33ba20471520c67db58f40 on claude/content-engineering. Local headless Chrome with reduced motion, 16 December 2026.

## Completed

- [x] Run node scripts/check-site.mjs before and after. All checks passed.
- [x] Check Home, About and all three fresh case hashes at 320, 375, 390, 768, 1024, 1440 and 1920 px. All 35 states passed the element overflow scan with 2 px tolerance excluding intentional table and SVG scrolling. All 21 case IDs matched. Sticky bars landed approximately 68 or 76 px from the top.
- [x] Capture Home, Work, About, each case opening and GovForge diagram at 375 and 1440 before and after. Animated canvas positions can vary. Final captures include the closed-panel visibility safeguard.
- [x] At 375 click each preview and at 1440 press Enter on each card. Exercise both directions in both navigation bars, return to card focus, open via View case and close with Escape. Closed state is determined by panel.open, as the last story retains its on class.
- [x] Local HTTP test at both widths. Downloaded résumé matched repository bytes. Contact anchor and copy confirmation passed on both pages. Inspected Gmail and LinkedIn targets without sending anything or verifying external services.
- [x] Foreground contrast on #FAFAF8 by relative luminance. Ink 18.07, muted 6.43, accent 7.73, success 6.24, failure 5.73 and pending 6.11 to one. Spot checks only.
- [x] Compare About and work evidence with TASKS.md. GovForge reports 133 tests, 21 isolation checks, 19 decision records and 26 merged pull requests. No independent GovForge source audit. HTML, scripts, assets and claims unchanged.

## Claude handoff and remaining review

- [ ] In index.html give each .more button a unique accessible name including the project and aria-controls="panel". Initialize aria-expanded="false". Coordinate removal of redundant article tab stops with the card focus-return code first.
- [ ] Preserve the single h1 and h2/h3 sequence. Convert case section labels that introduce distinct topics to h4 elements retaining .label. Add a skip link and main target on both pages. Make each .flow .scroll and .qa keyboard focusable with a region name tied to its caption. Add a pause control for the looping canvas. No markup changes made.
- [ ] Test VoiceOver, Safari, physical touch scrolling, ordinary motion, zoom, tinted status backgrounds and full keyboard order on preview. Check small inline links individually. No WCAG conformance claim.
- [ ] Verify external destinations, compare every figure with Angela's source list and rerun at 375, 768 and 1280 after integration. Preview only. Angela owns merge and production.

## Integration pass

- [x] Repeat the five-state scan with an additional 960 px breakpoint. All 40 states passed. Check the first Tab stop from each state at 375, 768 and 1440 px. All 15 had solid outlines.
- [x] Inspect component boundaries at those three widths for hero, method, work, case summaries, ownership, viewers, decisions, flow, funnel, trace, stories, QA, results, documents, navigation, biography, pillars, experience, skills, contact and footer.
- [x] Repeat navigation, download and copy checks at 375 and 1440 px. Review mobile table captions separately from horizontal data scrolling.
- [ ] Repeat after Claude's integration, particularly the case landing offset, closed-panel visibility, focus return, variable-length status labels and metric wrapping. Source counts above describe the starting snapshot only.
