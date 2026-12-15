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

## Integration pass

- [x] Repeat the five-state scan with an additional 960 px breakpoint. All 40 states passed. Check the first Tab stop from each state at 375, 768 and 1440 px. All 15 had solid outlines.
- [x] Inspect component boundaries at those three widths for hero, method, work, case summaries, ownership, viewers, decisions, flow, funnel, trace, stories, QA, results, documents, navigation, biography, pillars, experience, skills, contact and footer.
- [x] Repeat navigation, download and copy checks at 375 and 1440 px. Review mobile table captions separately from horizontal data scrolling.

## Final integration · 16 December 2026

The QA branch e0be64d is contained in 9731952. Merged the latter once into a5ba599. TASKS.md was the only conflict. Both progress records and the newer acceptance criteria were retained.

- [x] Static validator passed. All 69 jsdom tests passed. No runtime dependencies added.
- [x] Headless Chrome at 375, 768 and 1280 px exercised Back with saved scroll and focus, Forward, active-case refresh, repeated opening without duplicate entries, case replacement, capitalized hashes, direct entry from About, Work and Back, skip link and sticky placement.
- [x] At 375 px all About case links opened, Back from About restored each case, both scroll regions responded to arrow keys, double Escape stayed on the overview. Reload after scrolling settled restored 600 px. Chrome had snapshotted the page before pagehide, so the overview also saves after 120 ms of scroll inactivity.
- [x] Removed the panel opening height transition that left a 48 px gap in ordinary motion. At 1280 px the bar now lands at y=76. Tested canvas pause and resume by comparing frames. Reduced motion suppresses autoplay.
- [x] One native View case tab stop per preview, named buttons, programmatic card return focus, main landmarks, skip links, 24 h4 sections and six labelled scroll regions. Chrome axe-core WCAG A/AA scan of Home, About and all three cases found no violations. Status text on tints over the warm surface measured 4.78 to 6.49 to one. Automated coverage does not establish conformance.
- [x] Angela's exact single-page PDF was visually reviewed. SHA-256 251523a31f43fbac0cb4126c6e1bb6f8372544b635745a13a334e61c82c4f384. The staging bullet covers 14 requirements, two blockers and the proposed incident review. The date itself is not printed in the bullet. METRICS.md matches 133 automated tests, 21 separate tenant checks, 19 decision records, 26 merged PRs and eight evaluation cases. Both new-tab links and all three downloads returned matching bytes.
- [x] Checked contact copy on both pages, viewer assets and HTTP destinations. Eleven unique external base URLs returned 200 including GovForge, GitHub, Gmail and NIST. No email sent.
- [ ] LinkedIn returned 999 and EUR-Lex returned 202. Verify both manually, including regulation fragments. HTTP checks did not establish anchor accuracy, authenticated Gmail behavior or every new-tab interaction.
- [ ] Safari, iPhone gestures, VoiceOver, physical touch, zoom and independent preview review remain outstanding. Confirm carried-over claims listed in QA.md. No production approval implied.
