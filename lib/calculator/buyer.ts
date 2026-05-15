import type { CalculatorInput, CalculatorOutput } from './types';

/**
 * Placeholder. Real implementation lands in BUILD-001.
 * Exists so the public API surface compiles end-to-end during ARCH phase.
 */
export function calculateBuyerClosingCosts(input: CalculatorInput): CalculatorOutput {
  return {
    input,
    total: 0,
    categories: {},
    warnings: ['Calculator engine not yet implemented (BUILD-001).'],
    metadata: {
      calculatedAt: new Date().toISOString(),
      dataVersion: '0.0.0',
      stateDataLastUpdated: new Date(0).toISOString(),
      countyDataLastUpdated: new Date(0).toISOString(),
    },
  };
}
