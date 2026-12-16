# GovForge metrics: authoritative values

Verified on **December 16, 2026** (Sydney) against the public GovForge repo, `angeladu0102-boop/GovForge-Official-`, `main` at commit `6d3c18a` (merge of PR #27). Every number on the portfolio, the resume and the GovForge README should match this table. If the repo changes, re-run the commands below and update this file first.

| Metric | Value | Included in the automated test total? |
|---|---|---|
| Automated unit tests | **133** (10 test files) | This *is* the total |
| Tenant-isolation checks (database) | **21** (12 + 9) | **No**, separate suite |
| Tenant-isolation checks (API, manual) | **6** | No, manual |
| Decision records | **19** (Decisions 001 to 019) | n/a |
| Merged pull requests | **26** (#1 to #14, #16 to #27) | n/a |
| AI eval labeled cases | **8** (E1 to E8) | 1 of 8 (E7) is inside the 133 |

Wording that is accurate: "133 automated tests run on every pull request, plus 21 tenant-isolation checks when database, authentication or API changes require validation." Do not add them together (154): they are different suites run in different ways.

## Evidence and counting method

**Automated unit tests: 133.**
- `npm test` runs `vitest run` with the default config (`src/**/*.test.ts`).
- Result at `6d3c18a`: `Test Files 10 passed (10)`, `Tests 133 passed (133)`.
- CI runs exactly this. `.github/workflows/tests.yml` has two run steps, `npm ci` and `npm test`, so "run on every pull request" is accurate for these 133 only.

**Tenant-isolation checks: 21, not part of the 133.**
- Run by `npm run check:orgs`, which uses its own config (`vitest.orgs.config.mts`). It needs a live Supabase database with two test organizations, so CI does not run it.
- Counted as test cases in the two files that config includes, with the pattern `^\s*(it|test)(\.each)?\(`:
  - `scripts/two-org-check.ts`: 12
  - `scripts/demo-isolation-check.ts`: 9
- This matches `docs/test-results.md`: "21/21: the original 12 unchanged + 9 demo checks". A naive `grep -c "it("` gives 24 because it also matches words inside strings and comments, so it should not be used.
- The 6 API isolation checks are a separate manual pass (`docs/test-results.md`, section 4b, "6/6 pass").

**Decision records: 19.**
- Files `001` to `019` in `docs/decisions/`. The folder has 20 entries because it also holds `README.md`, the index, which is not a decision.

**Merged pull requests: 26.**
- Counted from merge commits on `main` (`git log --merges`, unique "Merge pull request #N"): #1 to #14 and #16 to #27.
- #15 was closed without merging, which is why the numbers skip it. (The GitHub API was not reachable from this session, so the count comes from git history, which is the same record GitHub uses for merged PRs.)

**AI eval: 8 labeled cases.**
- `scripts/eval-assessment.ts` (run by `npm run eval`, separate config, real paid API calls) holds 7 cases: E1 to E6 and E8. E6 is the thin-input case that expects "insufficient info".
- E7 is the stubbed floor case in `src/lib/assessment-ai.test.ts`, which is part of the 133 unit tests.
- So "8 labeled cases" is accurate; "7 live-AI cases" is not (6 call the live AI).

## Re-run

```bash
git clone https://github.com/angeladu0102-boop/GovForge-Official-.git && cd GovForge-Official-
npm ci && npm test                                   # unit tests (expect 133)
grep -cE "^\s*(it|test)(\.each)?\(" scripts/two-org-check.ts scripts/demo-isolation-check.ts   # 12 and 9
ls docs/decisions | grep -cE '^[0-9]{3}'             # 19
git log --merges --oneline | grep -oE "pull request #[0-9]+" | sort -u | wc -l             # 26
```

The portfolio's own check can recount the decisions and isolation checks from a local clone:

```bash
GOVFORGE_DIR=../GovForge-Official- node scripts/check-site.mjs
```

## Where these numbers appear

| Place | Status on Dec 16, 2026 |
|---|---|
| Portfolio `index.html` and `about.html` | Match (26 PRs, 19 decisions, 133 tests, 21 checks) |
| GovForge `README.md` | Said "Decision log (17 decisions)". Fixed to 19 on branch `claude/readme-metrics` in the GovForge repo, not merged |
| Site résumé PDF | Angela’s replacement matches 133 automated tests, 21 separate isolation checks, 19 decisions and 26 merged PRs. The older Word copy was not used. |
