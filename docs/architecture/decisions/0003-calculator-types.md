# ADR-0003: Calculator type contracts

- **Status:** Accepted
- **Date:** 2026-05-15
- **Authors:** Architect

## Context

The calculator engine, UI, PDF generator, and API surface all consume the same shapes. Locking the type contracts in week 1 lets BUILD-001 (engine), BUILD-003 (UI shell), and BUILD-007 (PDF) proceed in parallel without coordination on shape changes.

## Decision

Implement SPEC.md §2.4 verbatim in [`lib/calculator/types.ts`](../../../lib/calculator/types.ts). Re-export the public surface from [`lib/calculator/index.ts`](../../../lib/calculator/index.ts).

- `CalculatorInput` covers both modes; mode-specific fields are optional and validated by the engine.
- `LineItem.amount` is a number in **dollars** (not cents). Engine internals use `decimal.js-light` for summation; the public type stays numeric for UI ergonomics.
- `FeeCategory` is a closed union, not an open string. Adding a category requires an ADR + downstream UI changes.
- `CalculatorOutput.metadata` carries `dataVersion` + per-record `lastUpdated` so the QA Agent and the methodology page can attribute results.

Three reference-shape tests live at [`tests/unit/calculator/types.test.ts`](../../../tests/unit/calculator/types.test.ts) — these exercise the type signatures from BUILD-001/002's perspective and will be replaced by real math tests in week 2.

## Alternatives considered

- **Cents as integers** — rejected. The domain (closing costs) talks in dollars; readers and reviewers will copy values to/from line items in their head. Convert at the precision boundary, not the API.
- **Discriminated union on mode** — considered. Cleaner but forces awkward narrowing at every callsite. Optional fields + engine-side validation is simpler for MVP.

## Consequences

- Builder Agent codes against `import type { ... } from '@/lib/calculator'`.
- Any new field flows through this file first.

## References

- [SPEC.md §2.4](../../../SPEC.md)
- [`lib/calculator/types.ts`](../../../lib/calculator/types.ts)
- Related: [[0001-stack-additions-and-version-bump]]
