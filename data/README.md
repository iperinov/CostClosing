# `data/` — Source-of-truth dataset (the product)

- `data/states/[code].json` — State-level fee rules (one per launch state).
- `data/counties/[state]/[county].json` — County-level fee overrides.
- `data/proposals/[YYYY-MM-DD]/` — Data Engineer Agent proposal PRs. Reviewed by the Data Reviewer Agent before merge.
- `data/reference-benchmarks.json` — Ground truth used by QA Agent to validate calculator output.

**Write rules.** Production values reach `data/states/` and `data/counties/` only via reviewed proposals. The ETL pipeline never writes directly — see SPEC.md §5.

Owner: Data Engineer + Data Reviewer Agents.
