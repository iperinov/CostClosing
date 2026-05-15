import { describe, expect, it } from 'vitest';
import { calculateBuyerClosingCosts, calculateSellerClosingCosts } from '@/lib/calculator';
import type { CalculatorInput, CalculatorOutput } from '@/lib/calculator';

const baseBuyerInput: CalculatorInput = {
  mode: 'buyer',
  stateCode: 'TX',
  countyFips: '48201',
  salePrice: 500_000,
  downPaymentPercent: 20,
  loanType: 'conventional',
};

const baseSellerInput: CalculatorInput = {
  mode: 'seller',
  stateCode: 'CA',
  countyFips: '06037',
  salePrice: 1_200_000,
  mortgagePayoff: 600_000,
  listingAgentCommission: 2.5,
  buyerAgentCommission: 2.5,
};

describe('CalculatorInput type contract', () => {
  it('accepts a fully populated buyer input', () => {
    const out: CalculatorOutput = calculateBuyerClosingCosts(baseBuyerInput);
    expect(out.input).toEqual(baseBuyerInput);
    expect(out.metadata.calculatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('accepts a cash buyer (no loan fields required)', () => {
    const cashInput: CalculatorInput = {
      mode: 'buyer',
      stateCode: 'FL',
      countyFips: '12086',
      salePrice: 750_000,
      loanType: 'cash',
    };
    const out = calculateBuyerClosingCosts(cashInput);
    expect(out.input.loanType).toBe('cash');
  });

  it('accepts a seller input and exposes a netProceeds field', () => {
    const out: CalculatorOutput = calculateSellerClosingCosts(baseSellerInput);
    expect(out.input.mode).toBe('seller');
    expect(typeof out.netProceeds).toBe('number');
  });
});
