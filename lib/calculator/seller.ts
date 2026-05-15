import type { CalculatorInput, CalculatorOutput } from './types';

/**
 * Placeholder. Real implementation lands in BUILD-002.
 */
export function calculateSellerClosingCosts(input: CalculatorInput): CalculatorOutput {
  return {
    input,
    total: 0,
    netProceeds: 0,
    categories: {},
    warnings: ['Seller calculator engine not yet implemented (BUILD-002).'],
    metadata: {
      calculatedAt: new Date().toISOString(),
      dataVersion: '0.0.0',
      stateDataLastUpdated: new Date(0).toISOString(),
      countyDataLastUpdated: new Date(0).toISOString(),
    },
  };
}
