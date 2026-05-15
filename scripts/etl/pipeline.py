"""ETL pipeline orchestrator. Full impl in week 4.

Reads state/county source URLs, runs scrapers, LLM extractors, validators,
and emits a proposal PR to /data/proposals/<date>/.

Owned by the Data Engineer Agent. Never writes to the production dataset.
"""

from __future__ import annotations


def main() -> int:
    raise NotImplementedError("ETL pipeline is implemented in week 4 (see SPEC.md §5).")


if __name__ == "__main__":
    raise SystemExit(main())
