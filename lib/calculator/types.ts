/**
 * Calculator type contracts. The dataset and engine both pivot around these
 * shapes — change them only via ADR (see /docs/architecture/decisions/0003-calculator-types.md).
 *
 * All monetary values are dollars (number). Precision is preserved in summation
 * via decimal.js-light at the engine boundary; types stay numeric for ergonomics.
 */

export type LoanType = 'conventional' | 'fha' | 'va' | 'cash';

export type CalculatorMode = 'buyer' | 'seller';

export type FeeCategory =
  | 'loan'
  | 'title_escrow'
  | 'government'
  | 'prepaid'
  | 'commission'
  | 'payoff'
  | 'other';

export type PaidBy = 'buyer' | 'seller' | 'split';

export type Confidence = 'high' | 'medium' | 'low';

export interface CalculatorInput {
  mode: CalculatorMode;
  /** Two-letter state code, e.g. 'TX'. */
  stateCode: string;
  /** 5-digit county FIPS code as string. */
  countyFips: string;
  /** Sale price in dollars. */
  salePrice: number;

  // Buyer-specific
  downPaymentPercent?: number;
  loanType?: LoanType;

  // Seller-specific
  mortgagePayoff?: number;
  /** Listing-side commission as a percentage (e.g. 3 means 3%). */
  listingAgentCommission?: number;
  /** Buyer-side commission as a percentage. */
  buyerAgentCommission?: number;

  // Optional adjustments
  customCommission?: number;
  homeWarranty?: number;
  repairCredits?: number;
}

export interface LineItem {
  id: string;
  label: string;
  amount: number;
  category: FeeCategory;
  paidBy: PaidBy;
  explanation: string;
  source?: string;
  isEstimate: boolean;
  confidence: Confidence;
}

export interface CategoryBreakdown {
  label: string;
  total: number;
  items: LineItem[];
}

export type CategoryMap = {
  [K in FeeCategory]?: CategoryBreakdown;
};

export interface CalculatorOutput {
  input: CalculatorInput;
  total: number;
  /** Populated only in seller mode. */
  netProceeds?: number;
  categories: CategoryMap;
  warnings: string[];
  metadata: {
    calculatedAt: string;
    dataVersion: string;
    stateDataLastUpdated: string;
    countyDataLastUpdated: string;
  };
}
