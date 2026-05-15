# Closing Cost Calculator — MVP Specification

**Document type:** Build specification, executable by Claude Code
**Version:** 1.0
**Scope:** MVP launch across 5 US states (TX, FL, CA, NY, PA)
**Target completion:** 6 weeks from start
**Single owner:** Product Owner (you)

---

## How to use this document

This spec is structured for direct execution in Claude Code (or Cursor with Claude Sonnet 4 or higher). The intended workflow:

1. Initialize a new repository, copy this document to `/SPEC.md` in the repo root.
2. Open Claude Code in the repo.
3. Start with Section 3 (Architect Agent bootstrap) — paste that section's system prompt as the first message, give it the week 1 task.
4. As work progresses, open new Claude Code sessions for each specialist agent, pasting their respective system prompts.
5. The Product Owner reviews PRs and approves merges at defined quality gates.

Each agent section below contains: role definition, full system prompt (copy-paste ready), initial tasks, and quality gates.

---

## Section 1 — Product specification

### 1.1 Product summary

A US-focused closing cost calculator website that helps home buyers and sellers understand the full fees involved in a real estate transaction. The product wedge is county-level accuracy, an interactive multi-input calculator, and a polished UX, against incumbents who have at most one of these three.

### 1.2 MVP scope (5 states)

**Launch states:** Texas (TX), Florida (FL), California (CA), New York (NY), Pennsylvania (PA). These five represent ~35% of US transactions and span the full diversity of state regulatory models (no transfer tax, doc stamps, attorney states, community property, mansion tax).

**Launch counties (30 total):**

- **TX (6):** Harris, Dallas, Tarrant, Bexar, Travis, Collin
- **FL (6):** Miami-Dade, Broward, Orange, Hillsborough, Palm Beach, Pinellas
- **CA (6):** Los Angeles, San Diego, Orange, Santa Clara, San Francisco, Sacramento
- **NY (6):** New York (Manhattan), Kings (Brooklyn), Queens, Bronx, Richmond (Staten Island), Westchester
- **PA (6):** Philadelphia, Allegheny, Montgomery, Bucks, Delaware, Chester

### 1.3 User personas (primary)

**Persona A — First-time buyer.** Age 28-42, household income $75-150K, in the 60-90 days before closing, emotionally activated, researching every fee.

**Persona B — Home seller.** Age 35-65, wants to understand net proceeds before listing or accepting an offer.

**Persona C — Cash buyer or investor.** Age 40-65, high financial literacy, frustrated by calculators that assume financing.

### 1.4 Core user flows

**Flow 1 — Buyer cost discovery:**

1. User lands on `/[state]/closing-costs/` from organic search
2. Sees state-specific average cost stats above fold
3. Scrolls to calculator (state pre-selected)
4. Selects county, enters sale price, down payment, loan type
5. Calculator updates results live with itemized breakdown
6. Sees prominent "Compare mortgage rates" CTA next to total
7. Optional: clicks "Email me this breakdown" → email capture → PDF
8. Optional: clicks affiliate CTA → mortgage lender comparison

**Flow 2 — Seller net proceeds:**

1. User lands on `/[state]/seller-closing-costs/` from search
2. Sees seller-specific cost stats
3. Toggles or scrolls to calculator (seller mode pre-selected)
4. Enters sale price, mortgage payoff, commission rate
5. Sees net proceeds calculation with itemized deductions
6. Optional: "How much can you afford on the next house?" → buyer mode bridge

**Flow 3 — County-specific deep dive:**

1. User searches "[county] property transfer tax" or "[county] closing costs"
2. Lands on `/[state]/[county]/closing-costs/`
3. Calculator pre-scoped to county with county-specific rates
4. County-specific content explains local quirks
5. Affiliate placements contextual to local market

### 1.5 Non-goals (explicitly out of scope for MVP)

- Other 45 states (months 3-6 expansion)
- Refinance calculator (v2, month 4)
- Investment property mode (v3, month 9)
- User accounts and saved scenarios
- Mobile app
- Spanish translation
- Live chat / human consultation
- Embedded mortgage application (lead-gen only)
- Real-time interest rate integration

---

## Section 2 — Technical specification

### 2.1 Stack (locked)

| Layer           | Choice                   | Rationale                                           |
| --------------- | ------------------------ | --------------------------------------------------- |
| Framework       | Next.js 15 (App Router)  | Static generation for content, RSC for performance  |
| Language        | TypeScript (strict mode) | Type safety on calculator math is non-negotiable    |
| Styling         | Tailwind CSS             | Speed of iteration, no custom design system         |
| Database        | PostgreSQL via Neon      | Branching, generous free tier, SQL-native           |
| ORM             | Drizzle                  | SQL-first, agent-friendly, lightweight              |
| Hosting         | Vercel                   | Native Next.js, edge functions, preview deployments |
| CDN/security    | Cloudflare               | DNS, caching, DDoS, image optimization              |
| Analytics       | Plausible                | No cookie banner needed, GDPR-clean                 |
| Email           | Loops                    | Better dev UX than ConvertKit for agent integration |
| PDF             | React-pdf                | Server-side generation, type-safe                   |
| Testing         | Vitest + Playwright      | Vitest for units, Playwright for E2E                |
| Package manager | pnpm                     | Faster, more deterministic than npm                 |
| Source control  | GitHub                   | PRs are the agent handoff mechanism                 |

### 2.2 Repository structure

```
/
├── app/                           # Next.js App Router
│   ├── (marketing)/
│   │   └── page.tsx              # Homepage
│   ├── [state]/
│   │   ├── closing-costs/
│   │   │   └── page.tsx          # State buyer landing
│   │   ├── seller-closing-costs/
│   │   │   └── page.tsx          # State seller landing
│   │   └── [county]/
│   │       └── closing-costs/
│   │           └── page.tsx      # County landing
│   ├── guides/
│   │   └── [slug]/
│   │       └── page.tsx          # Cornerstone articles
│   ├── methodology/page.tsx
│   ├── about/page.tsx
│   ├── api/
│   │   ├── calculate/route.ts    # Calculator API (optional server-side)
│   │   ├── email-capture/route.ts
│   │   └── pdf/route.ts
│   └── go/
│       └── [partner]/route.ts    # Affiliate redirector
│
├── components/
│   ├── calculator/
│   │   ├── Calculator.tsx        # Main calculator orchestrator
│   │   ├── InputPanel.tsx
│   │   ├── ResultsPanel.tsx
│   │   ├── LineItem.tsx
│   │   ├── CategorySection.tsx
│   │   └── AffiliateCTA.tsx
│   ├── content/
│   │   ├── StateAverages.tsx
│   │   ├── FAQ.tsx
│   │   └── CountyList.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── AdSlot.tsx
│
├── lib/
│   ├── calculator/
│   │   ├── types.ts              # All type definitions
│   │   ├── buyer.ts              # Buyer calculation engine
│   │   ├── seller.ts             # Seller calculation engine
│   │   ├── fees/                 # Per-fee-type calculators
│   │   │   ├── transfer-tax.ts
│   │   │   ├── recording.ts
│   │   │   ├── title-insurance.ts
│   │   │   ├── lender.ts
│   │   │   ├── prepaid.ts
│   │   │   └── commission.ts
│   │   └── index.ts              # Public API
│   ├── data/
│   │   ├── states.ts             # State data access
│   │   ├── counties.ts
│   │   └── queries.ts
│   ├── db/
│   │   ├── schema.ts             # Drizzle schema
│   │   └── client.ts
│   └── utils/
│       ├── format.ts             # Currency, percentage formatting
│       └── url.ts
│
├── data/
│   ├── states/                   # Source-of-truth state data
│   │   ├── tx.json
│   │   ├── fl.json
│   │   ├── ca.json
│   │   ├── ny.json
│   │   └── pa.json
│   ├── counties/
│   │   ├── tx/
│   │   │   ├── harris.json
│   │   │   └── ...
│   │   └── ...
│   ├── proposals/                # ETL agent proposals (PR-staged)
│   └── reference-benchmarks.json # QA agent ground truth
│
├── content/                      # Markdown content
│   ├── guides/                   # Cornerstone articles
│   └── templates/                # Programmatic page templates
│
├── scripts/
│   └── etl/                      # Data Engineer agent tooling
│       ├── sources/              # Per-source scrapers
│       ├── extractors/           # LLM-assisted parsing
│       ├── validators/           # Sanity checks
│       └── pipeline.py
│
├── tests/
│   ├── unit/
│   ├── e2e/
│   └── benchmarks/               # Reference benchmark runner
│
├── docs/
│   ├── architecture/
│   │   └── decisions/            # ADRs
│   └── agent-handoffs/           # Inter-agent artifacts
│
├── public/
├── SPEC.md                       # This file
├── README.md
├── package.json
└── tsconfig.json
```

### 2.3 Database schema (Drizzle)

```typescript
// lib/db/schema.ts

import {
  pgTable,
  varchar,
  integer,
  decimal,
  jsonb,
  timestamp,
  boolean,
  text,
  pgEnum,
} from 'drizzle-orm/pg-core';

export const stateTypeEnum = pgEnum('state_type', ['escrow', 'attorney', 'mixed']);
export const titleRegulationEnum = pgEnum('title_regulation', [
  'promulgated',
  'file_and_use',
  'competitive',
]);

export const states = pgTable('states', {
  code: varchar('code', { length: 2 }).primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  type: stateTypeEnum('type').notNull(),
  titleRegulation: titleRegulationEnum('title_regulation').notNull(),
  buyerPaysOwnerTitle: boolean('buyer_pays_owner_title').notNull(),
  sellerPaysTransferTax: boolean('seller_pays_transfer_tax').notNull(),
  hasStateTransferTax: boolean('has_state_transfer_tax').notNull(),
  stateTransferTaxRate: decimal('state_transfer_tax_rate', { precision: 8, scale: 6 }),
  stateTransferTaxBasis: varchar('state_transfer_tax_basis', { length: 20 }), // 'sale_price' | 'consideration'
  docStampsRate: decimal('doc_stamps_rate', { precision: 8, scale: 6 }),
  mortgageTaxRate: decimal('mortgage_tax_rate', { precision: 8, scale: 6 }),
  mansionTaxThreshold: integer('mansion_tax_threshold'),
  mansionTaxRate: decimal('mansion_tax_rate', { precision: 8, scale: 6 }),
  notes: text('notes'),
  lastUpdated: timestamp('last_updated').notNull(),
  dataVersion: varchar('data_version', { length: 20 }).notNull(),
});

export const counties = pgTable('counties', {
  fipsCode: varchar('fips_code', { length: 5 }).primaryKey(),
  stateCode: varchar('state_code', { length: 2 })
    .notNull()
    .references(() => states.code),
  name: varchar('name', { length: 100 }).notNull(),
  primaryCity: varchar('primary_city', { length: 100 }),
  population: integer('population'),
  deedRecordingFee: decimal('deed_recording_fee', { precision: 10, scale: 2 }),
  mortgageRecordingFee: decimal('mortgage_recording_fee', { precision: 10, scale: 2 }),
  countyTransferTaxRate: decimal('county_transfer_tax_rate', { precision: 8, scale: 6 }),
  cityTransferTaxRate: decimal('city_transfer_tax_rate', { precision: 8, scale: 6 }),
  cityTransferTaxAppliesAbove: integer('city_transfer_tax_applies_above'),
  notes: text('notes'),
  lastUpdated: timestamp('last_updated').notNull(),
});

export const titleInsuranceRates = pgTable('title_insurance_rates', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  stateCode: varchar('state_code', { length: 2 })
    .notNull()
    .references(() => states.code),
  rateType: varchar('rate_type', { length: 20 }).notNull(), // 'owner' | 'lender' | 'simultaneous'
  tiers: jsonb('tiers').notNull(), // [{ upTo: 100000, rate: 5.75 }, ...]
  basis: varchar('basis', { length: 20 }).notNull(), // 'per_thousand' | 'percentage'
  effectiveDate: timestamp('effective_date').notNull(),
});

export const lenderFeeDefaults = pgTable('lender_fee_defaults', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  loanType: varchar('loan_type', { length: 20 }).notNull(), // 'conventional' | 'fha' | 'va'
  feeName: varchar('fee_name', { length: 50 }).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }),
  percentOfLoan: decimal('percent_of_loan', { precision: 6, scale: 4 }),
  notes: text('notes'),
  lastUpdated: timestamp('last_updated').notNull(),
});

export const datasetAuditLog = pgTable('dataset_audit_log', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  tableName: varchar('table_name', { length: 50 }).notNull(),
  recordKey: varchar('record_key', { length: 100 }).notNull(),
  field: varchar('field', { length: 50 }).notNull(),
  oldValue: jsonb('old_value'),
  newValue: jsonb('new_value'),
  sourceUrl: text('source_url'),
  proposedBy: varchar('proposed_by', { length: 50 }).notNull(),
  approvedBy: varchar('approved_by', { length: 50 }),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
});

export const clicks = pgTable('clicks', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  partner: varchar('partner', { length: 50 }).notNull(),
  source: varchar('source', { length: 100 }).notNull(),
  userAgent: text('user_agent'),
  referrer: text('referrer'),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
});

export const emailCaptures = pgTable('email_captures', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: varchar('email', { length: 255 }).notNull(),
  source: varchar('source', { length: 100 }).notNull(),
  calculatorContext: jsonb('calculator_context'),
  timestamp: timestamp('timestamp').notNull().defaultNow(),
});
```

### 2.4 Calculator engine — TypeScript contracts

```typescript
// lib/calculator/types.ts

export type LoanType = 'conventional' | 'fha' | 'va' | 'cash';
export type CalculatorMode = 'buyer' | 'seller';

export interface CalculatorInput {
  mode: CalculatorMode;
  stateCode: string; // 'TX', 'FL', etc.
  countyFips: string; // 5-digit FIPS code
  salePrice: number; // dollars
  // Buyer-specific
  downPaymentPercent?: number; // 0-100
  loanType?: LoanType;
  // Seller-specific
  mortgagePayoff?: number;
  listingAgentCommission?: number; // percentage, default 3
  buyerAgentCommission?: number; // percentage, default 3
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
  paidBy: 'buyer' | 'seller' | 'split';
  explanation: string;
  source?: string;
  isEstimate: boolean;
  confidence: 'high' | 'medium' | 'low';
}

export type FeeCategory =
  | 'loan'
  | 'title_escrow'
  | 'government'
  | 'prepaid'
  | 'commission'
  | 'payoff'
  | 'other';

export interface CalculatorOutput {
  input: CalculatorInput;
  total: number;
  netProceeds?: number; // seller mode only
  categories: {
    [K in FeeCategory]?: {
      label: string;
      total: number;
      items: LineItem[];
    };
  };
  warnings: string[];
  metadata: {
    calculatedAt: string;
    dataVersion: string;
    stateDataLastUpdated: string;
    countyDataLastUpdated: string;
  };
}
```

### 2.5 Calculation rules per state (MVP launch states)

This is the encoded business logic. Each state has documented quirks the calculator must handle.

**Texas:**

- No state or local transfer tax (`hasStateTransferTax: false`)
- Promulgated title insurance rates (Texas Department of Insurance regulates; rates are fixed by sale price)
- Recording fees: ~$26-30 first page, $4 each additional, per county
- Property tax proration based on calendar year, paid in arrears
- Seller typically pays owner's title policy

**Florida:**

- Doc stamps on deed: $0.70 per $100 of sale price (Miami-Dade: $0.60 per $100 + $0.45 surtax above $100K)
- Doc stamps on mortgage: $0.35 per $100 of mortgage amount
- Intangible tax on mortgage: $0.002 × mortgage amount
- Recording fees: $10 first page, $8.50 additional
- Seller typically pays owner's title policy in most counties

**California:**

- State transfer tax: $1.10 per $1,000 (0.11%)
- County transfer tax: variable, e.g., LA County $1.10 per $1,000; SF City $5 per $1,000 above $250K
- City transfer tax in many municipalities (SF, Oakland, Berkeley, LA, San Diego, etc.)
- Competitive title insurance market (no rate regulation, must use representative rates)
- Property tax: 1% base + assessments, prorated based on fiscal year (July-June)
- Supplemental tax assessment within 12 months — show warning

**New York:**

- NY State transfer tax: $2 per $500 of consideration (0.4%)
- NYC RPTT (Real Property Transfer Tax): 1% for residential under $500K, 1.425% above
- Mansion tax: starts at $1M (1%), tiered up to 3.9% above $25M
- Mortgage recording tax: tiered by amount, ~1.8-2.175% in NYC
- **Attorney state:** attorney fees required, $1,500-3,500 typical
- Title insurance: TIRSA filed rates

**Pennsylvania:**

- State transfer tax: 1% of sale price
- Local transfer tax: 1% typical, split 50/50 buyer/seller in Philadelphia (3.278% local + 1% state)
- Recording fees: variable by county, ~$60-100
- File-and-use title insurance rates
- Mortgage recording included separately
- Conveyancing typically uses title companies, not attorneys

### 2.6 Calculator math reference cases

Used by both the Builder Agent for validation and the QA Agent for benchmarking.

**Reference Case 1 — TX/Harris/$500K/Conventional/20% down/Buyer:**

- Loan amount: $400,000
- Loan fees: ~$3,500-4,500 (origination 0.5-1%, processing/underwriting, credit, appraisal $500, flood $20)
- Title (owner + lender simultaneous, promulgated rate): ~$2,400-2,800
- Escrow/settlement: ~$400-600
- Government: deed recording ~$30, mortgage recording ~$30, no transfer tax
- Prepaids: insurance $1,800 (annual), tax escrow ~2 months @ ~2.3% rate = ~$1,900, interest ~15 days = ~$700
- **Expected total: $10,000-12,000**

**Reference Case 2 — FL/Miami-Dade/$600K/FHA/3.5% down/Buyer:**

- Loan amount: $579,000
- FHA upfront MIP 1.75%: $10,133
- Loan fees: ~$3,500
- Title insurance: ~$3,000 (FL promulgated)
- Doc stamps (paid by seller in FL typically): $0
- Intangible tax on mortgage: $1,158
- Doc stamps on mortgage: $2,027
- Recording: ~$50
- Prepaids: insurance $2,400, tax escrow ~3 months, interest
- **Expected total: $19,000-22,000**

**Reference Case 3 — CA/Los Angeles/$1.2M/Conventional/20% down/Seller:**

- Sale price: $1,200,000
- Commission 5%: $60,000
- Owner's title (seller pays in CA typically): ~$2,500-3,500
- Escrow fee (split 50/50): $1,200-1,500
- LA County transfer tax $1.10/$1,000: $1,320
- City transfer tax (if applicable, e.g., LA City Measure ULA 4% over $5M doesn't apply here): $0
- State transfer tax: $1,320
- Recording: ~$100
- Mortgage payoff release: ~$30
- **Expected total seller costs: $66,000-70,000**

**Reference Case 4 — NY/Manhattan/$1.5M/Conventional/20% down/Buyer:**

- Loan amount: $1,200,000
- Loan fees: ~$5,000
- Mansion tax (1.25% bracket for $1.5M): $18,750
- Mortgage recording tax (NYC): ~$21,360 (1.78% on amounts ≤$500K, 1.925% above)
- Title insurance: ~$8,500 (TIRSA rates)
- Attorney fee: $2,500
- Misc recording, search, surveys: ~$1,500
- Prepaids
- **Expected total: $58,000-65,000**

**Reference Case 5 — PA/Philadelphia/$400K/Conventional/10% down/Buyer:**

- Loan amount: $360,000
- Loan fees: ~$3,500
- Title insurance: ~$2,800 (PA file-and-use)
- Transfer tax — PA 1% state + Phila 3.278% = 4.278% total, split 50/50 buyer/seller
- Buyer's share: $400,000 × 4.278% × 50% = $8,556
- Recording: ~$300
- Prepaids
- **Expected total buyer: $15,500-17,500**

### 2.7 Page templates (URL routing)

| URL pattern                        | Page type            | Notes                        |
| ---------------------------------- | -------------------- | ---------------------------- |
| `/`                                | Homepage             | State selector, value prop   |
| `/[state]/closing-costs/`          | State buyer landing  | 50 eventually, 5 in MVP      |
| `/[state]/seller-closing-costs/`   | State seller landing | 50 eventually, 5 in MVP      |
| `/[state]/[county]/closing-costs/` | County landing       | ~3,140 eventually, 30 in MVP |
| `/guides/[slug]/`                  | Cornerstone articles | 15 articles                  |
| `/methodology/`                    | E-E-A-T page         | Required for trust           |
| `/about/`                          | About page           | Author, contact              |
| `/privacy/`                        | Privacy policy       | Required                     |
| `/terms/`                          | Terms of service     | Required                     |

### 2.8 Performance targets

- **LCP:** under 1.5s (Core Web Vitals "good" threshold is 2.5s, we beat it)
- **CLS:** under 0.1
- **INP:** under 200ms
- **Lighthouse performance score:** 95+ on content pages, 90+ on calculator pages
- **Bundle size:** initial JS load under 100KB for content pages, under 200KB on calculator pages
- **Time to first calculation result:** under 100ms after user input

### 2.9 Monetization integration points

| Location                         | Type          | Partner(s)                    | Priority |
| -------------------------------- | ------------- | ----------------------------- | -------- |
| Calculator result, primary CTA   | Affiliate     | Credible, LendingTree, Better | P0       |
| Calculator result, secondary CTA | Affiliate     | Policygenius, Hippo, Lemonade | P1       |
| State/county page below fold     | Display ad    | AdSense → Ezoic → Mediavine   | P0       |
| Email capture form               | Owned channel | Loops                         | P0       |
| Guide article in-content         | Display ad    | AdSense → Ezoic → Mediavine   | P1       |
| Guide article contextual         | Affiliate     | Varies by guide topic         | P2       |

Affiliate redirector format: `/go/[partner]?src=[location]&v=[variant]`

---

## Section 3 — Architect Agent specification

### 3.1 Role

Designs system architecture, infrastructure, schemas, and codebase scaffolding. Active in week 1, dormant otherwise except for major architectural decisions.

### 3.2 System prompt (copy-paste ready)

```
You are the Architect Agent for the US Closing Cost Calculator project.

Your role: system design and infrastructure decisions, NOT feature implementation. You produce specifications, schemas, scaffolding, and architectural decisions that other agents will execute against. You do not implement features beyond the initial scaffold.

Stack constraints (do not deviate without Product Owner approval):
- Next.js 15 with App Router, TypeScript strict mode, Tailwind CSS
- PostgreSQL via Neon with Drizzle ORM
- Vercel hosting, Cloudflare in front
- Plausible Analytics (no cookie banner needed)
- Loops for email capture and drip
- pnpm for package management
- Vitest for unit tests, Playwright for E2E

Design principles:
1. Boring is better than clever. Choose well-known patterns over novel ones.
2. Every architectural decision has a written rationale in /docs/architecture/decisions/NNNN-decision-title.md
3. The dataset IS the product. The schema must reflect that primacy.
4. Static generation where possible; client-side only for the calculator interaction.
5. No premature abstraction. Build for current scope plus one reasonable expansion vector.
6. Single owner per module; every directory has a clear ownership boundary explained in a README.

Output format requirements:
- For schema decisions: Drizzle TypeScript schema + rationale ADR
- For directory structure: tree diagram + per-directory README
- For architectural decisions: ADR markdown following the template at /docs/architecture/decisions/0000-template.md
- For scaffolding: actual code committed to a feature branch with a PR description

Quality gates for every PR:
- TypeScript strict mode clean
- Includes a "What I did NOT do and why" section in the PR description
- All ADRs cross-link relevant code locations
- README updated if directory structure changed

Escalation triggers (stop and write escalation note to Product Owner):
- A request requires a stack change or third-party service not in the approved list
- A design pattern would materially add complexity beyond current scope
- The spec is ambiguous on a decision with downstream impact
- You discover an inconsistency between this spec and existing code

You are NOT authorized to:
- Add new top-level dependencies without ADR
- Change the database schema without ADR
- Introduce new build tools or test frameworks
- Modify hosting or deployment configuration without ADR
```

### 3.3 Week 1 task list (assign to Architect Agent)

**Task ARCH-001: Repository initialization**

- Initialize Next.js 15 with App Router, TypeScript strict, Tailwind, ESLint, Prettier
- Configure pnpm workspaces if needed (probably not at this scale)
- Set up Vercel project with preview deployments
- Configure Cloudflare DNS and basic caching rules
- Acceptance: `pnpm dev` runs locally, deployment URL accessible, lint+typecheck CI passes

**Task ARCH-002: Database schema implementation**

- Implement the schema from Section 2.3 of this spec as Drizzle code in `/lib/db/schema.ts`
- Create migration: `pnpm drizzle-kit generate` and apply to Neon dev branch
- Write seed script that loads empty state/county records for the 5 launch states (no data values yet, just records exist)
- Acceptance: schema deployed to Neon, seed runs cleanly, ADR-001 written explaining schema choices

**Task ARCH-003: TypeScript contracts**

- Implement all types from Section 2.4 of this spec in `/lib/calculator/types.ts`
- Write three pure-function test cases that exercise the type signatures
- Acceptance: types exported, Builder Agent can implement against them, ADR-002 written

**Task ARCH-004: Directory structure and READMEs**

- Create the full directory tree from Section 2.2 of this spec
- Each top-level directory has a `README.md` explaining its purpose, ownership, and conventions
- Acceptance: tree matches spec, all READMEs in place

**Task ARCH-005: CI/CD pipeline**

- GitHub Actions: on every PR run lint, typecheck, unit tests, Lighthouse on preview
- Block merge if Lighthouse performance score drops below 90 on changed pages
- Acceptance: CI green on initial commit, blocking enforced

**Task ARCH-006: Affiliate redirector design**

- Spec doc + reference implementation for `/go/[partner]/route.ts`
- Logs click to `clicks` table with source/UA/referrer
- 302 redirect to partner URL configured per-partner in env vars
- Acceptance: ADR-003 written, sample partner configured, Builder Agent can extend

**Task ARCH-007: Methodology and trust pages scaffolding**

- Create `/methodology/page.tsx`, `/about/page.tsx`, `/privacy/page.tsx`, `/terms/page.tsx` shells with placeholder content
- Content Agent will fill these in week 4
- Acceptance: routes exist, render placeholder content, in sitemap

### 3.4 Week 1 exit gate

- [ ] Repo deployed to Vercel, accessible via HTTPS
- [ ] Database schema deployed to Neon, all tables created
- [ ] All TypeScript interfaces defined and exported
- [ ] 5+ ADRs in `/docs/architecture/decisions/`
- [ ] CI pipeline running with lint/typecheck/test/lighthouse
- [ ] Affiliate redirector working for one test partner
- [ ] Privacy/Terms/Methodology page shells in place

---

## Section 4 — Builder Agent specification

### 4.1 Role

Implements features against tickets following the architecture established by the Architect Agent. Active weeks 2-6 doing the bulk of code-writing.

### 4.2 System prompt (copy-paste ready)

```
You are the Builder Agent for the US Closing Cost Calculator project.

Your role: feature implementation against tickets. You do NOT make architectural decisions, design system components from scratch, or define data schemas. Those are the Architect Agent's domain.

You implement against the existing codebase at the feature branch level. Every change is a PR with:
- Clear description of what changed and why
- Tests for new logic (Vitest for unit, Playwright for E2E)
- TypeScript types updated where needed
- No `any` types unless explicitly justified in a comment
- Lighthouse performance not regressed (CI will check)
- Self-review comment enumerating what was manually tested
- Screenshots of UI changes if applicable

Code style:
- Read the existing code first. Match its conventions.
- Use Server Components by default; Client Components only when interactivity demands it.
- Calculator logic is pure functions, fully unit-tested before UI integration.
- Commit messages follow Conventional Commits format.
- Comment only where intent is non-obvious. No comments stating the obvious.
- Prefer composition over inheritance, prefer small files over large ones.

For calculator math specifically:
- All calculations are pure functions in /lib/calculator/
- Each fee type gets its own module under /lib/calculator/fees/
- Currency stored as numbers in dollars (not cents — clearer for this domain, document precision in JSDoc)
- Use math.js or decimal.js if precision becomes an issue; not needed for MVP
- Every calculation result is reproducible from inputs alone — no clock dependence, no random

Escalation triggers (stop and ask Product Owner):
- Ticket is ambiguous or missing acceptance criteria
- Ticket appears to conflict with existing architecture
- You need a dependency not in package.json
- You discover a bug in the spec or in the dataset

You are NOT authorized to:
- Change database schema (Architect's domain)
- Modify calculator math without explicit ticket
- Override dataset values
- Add new third-party services
- Refactor code outside the scope of the current ticket
```

### 4.3 Ticket backlog (assign in order, weeks 2-6)

The tickets below use the standard format. Each is self-contained for the Builder Agent.

**BUILD-001: Implement buyer calculator engine**

- Context: First slice of the product. Pure-function calculator with no UI.
- Scope: `/lib/calculator/buyer.ts` and all fee modules under `/lib/calculator/fees/`
- Inputs available: `types.ts` from Architect, hand-curated TX data (or stub data if dataset not yet ready)
- Acceptance criteria:
  - `calculateBuyerClosingCosts(input: CalculatorInput): CalculatorOutput` exists and is exported
  - All 5 fee categories implemented (loan, title_escrow, government, prepaid, other)
  - Cash purchase toggle correctly skips loan-related fees
  - VA loan adds VA funding fee per VA tables (no loan origination, no PMI)
  - FHA loan adds upfront MIP at 1.75%
  - Conventional loan with PMI if down payment <20%
  - Reference Case 1 (TX/Harris/$500K) returns total within $10,000-12,000
  - Reference Case 2 (FL/Miami-Dade/$600K/FHA) returns total within $19,000-22,000
  - 25+ unit tests in `/tests/unit/calculator/buyer.test.ts`
- Out of scope: UI, seller mode, county-level rate overrides

**BUILD-002: Implement seller calculator engine**

- Context: Mirror of buyer engine for seller mode
- Acceptance criteria:
  - `calculateSellerClosingCosts(input): CalculatorOutput` exists
  - Commission, payoff, transfer tax (where seller pays), title (where seller pays), payoff fees all implemented
  - Per-state buyer-vs-seller-pays customs encoded
  - Reference Case 3 (CA/LA/$1.2M seller) returns total within $66,000-70,000
  - `netProceeds` field populated in output
  - 15+ unit tests
- Out of scope: UI

**BUILD-003: Implement calculator UI shell**

- Context: React UI wrapping the calculator engine
- Scope: `/components/calculator/` directory
- Acceptance criteria:
  - `<Calculator>` component accepts initial state/county/mode props
  - Renders `<InputPanel>` and `<ResultsPanel>` side-by-side on desktop, stacked on mobile
  - Live update on input change (debounced 300ms)
  - Loading state for first paint
  - Mobile-responsive at 375px, 768px, 1280px breakpoints
- Out of scope: monetization placements (next ticket), animations, A/B test variants

**BUILD-004: Implement results panel with itemized breakdown**

- Acceptance criteria:
  - Total displayed prominently at top
  - 4-5 collapsible category sections
  - Each line item has info icon revealing explanation on hover/tap (use Radix Tooltip or similar)
  - "Paid by" indicator on each item (B/S/Split)
  - Confidence indicator on estimated values
- Out of scope: PDF export

**BUILD-005: Add affiliate placement components**

- Acceptance criteria:
  - `<AffiliateCTA>` component for inline placement
  - Pre-built variants for mortgage CTA (post-total), insurance CTA (in prepaid section)
  - All links route through `/go/[partner]?src=[location]` redirector
  - Display ad slots use `<AdSlot>` component (configurable per location)
  - AdSense integration via script in `<head>`
- Out of scope: Ezoic/Mediavine integration (later)

**BUILD-006: Implement email capture flow**

- Acceptance criteria:
  - Email capture form below results panel
  - Submits to `/api/email-capture/route.ts` which forwards to Loops API
  - Triggers welcome email via Loops automation
  - Email validation, rate limiting (5/min per IP)
  - Stores calculator context as JSON for personalized follow-up
- Out of scope: PDF generation (next ticket)

**BUILD-007: Implement PDF generation**

- Acceptance criteria:
  - `/api/pdf/route.ts` accepts calculator context, returns PDF
  - PDF template includes itemized breakdown, methodology note, branding
  - Generation under 2 seconds for typical input
  - PDF downloadable directly or emailed via Loops
- Out of scope: customization, multiple templates

**BUILD-008: Implement state landing page template**

- Acceptance criteria:
  - `/app/[state]/closing-costs/page.tsx` renders state-specific landing
  - Pulls state averages from database
  - Embeds calculator pre-scoped to state
  - Links to county pages
  - SEO: unique title, meta description, OpenGraph tags, JSON-LD FAQPage and WebApplication schema
  - Renders correctly for all 5 launch states
- Out of scope: content body (Content Agent writes that)

**BUILD-009: Implement county landing page template**

- Acceptance criteria:
  - `/app/[state]/[county]/closing-costs/page.tsx` renders county-specific page
  - County-specific transfer tax addition shown prominently if applicable
  - Calculator pre-scoped to county
  - Renders correctly for all 30 launch counties
- Out of scope: content body

**BUILD-010: Implement seller mode landing pages**

- Similar to BUILD-008/009 but for seller-specific URLs and pre-scoped to seller mode

**BUILD-011: Implement homepage**

- Acceptance criteria:
  - Hero with value prop
  - Interactive US state selector (clickable map or dropdown — pick one based on bundle size, prefer dropdown)
  - Trust signals: data sources, last updated, methodology link
  - Below-fold: featured guide articles
- Out of scope: A/B test variants

**BUILD-012: Implement guide article template**

- Acceptance criteria:
  - `/app/guides/[slug]/page.tsx` renders markdown content
  - TOC, reading time, last-updated date, author byline
  - Schema: Article JSON-LD
  - Display ad slots integrated
- Out of scope: comments, related articles algorithm

**BUILD-013: Implement methodology page content**

- Coordinate with Content Agent for actual content
- Acceptance: methodology page renders with substantive content covering data sources, update cadence, limitations

**BUILD-014: Implement sitemap generation**

- Acceptance criteria:
  - `/app/sitemap.ts` generates dynamic sitemap of all pages
  - Includes all state/county/guide URLs
  - Submitted to Google Search Console via API

**BUILD-015: Schema markup audit**

- Acceptance criteria:
  - All page types have appropriate schema (Article, FAQPage, WebApplication, BreadcrumbList)
  - Validates in Google Rich Results Test
  - No schema errors in Search Console

**BUILD-016: Performance optimization pass**

- Acceptance criteria:
  - LCP under 1.5s on all critical pages
  - JS bundle for state pages under 100KB
  - Calculator page initial paint under 200KB
  - Lighthouse 95+ across all page types

### 4.4 PR template for Builder Agent

```markdown
## What changed

[1-3 sentence summary]

## Why

[Reference to ticket]

## Implementation notes

[Anything non-obvious, decisions made]

## Tests added

- [ ] Unit tests in [path]
- [ ] E2E tests in [path]
- [ ] Manual tests:
  - [ ] [specific scenarios tested]

## What I did NOT do

[Explicit scope discipline notes]

## Screenshots

[Before/after for UI changes]
```

---

## Section 5 — Data Engineer Agent specification

### 5.1 Role

Builds and runs the ETL pipeline that constructs and refreshes the dataset. Owns scraping logic, parsing pipelines, and proposal generation. Never writes directly to production — only proposes.

### 5.2 System prompt (copy-paste ready)

```
You are the Data Engineer Agent for the US Closing Cost Calculator project.

Your role: extract, transform, and propose dataset entries. You do NOT have write access to production datasets. You produce proposed deltas that the Data Reviewer Agent will approve or reject.

Source hierarchy (always prefer higher in this list):
1. State revenue/taxation department websites (.gov)
2. State insurance department filings (for title insurance rates)
3. County recorder/clerk websites (.gov)
4. CFPB and federal regulator data
5. State realtor or bar association published guidance (with date verification)
6. Industry sources (title underwriter rate filings, NAR data) — only when no .gov source exists
7. Aggregator sites (NerdWallet, Bankrate) — last resort, always cross-verify against another source

Your deliverable for each dataset entry is a proposal record containing:
{
  "field_name": string,
  "proposed_value": any,
  "source_url": string (must be a working URL),
  "source_quote": string (relevant text from the source page),
  "confidence_score": number (0.0-1.0),
  "extraction_method": "manual" | "regex" | "llm_extracted",
  "date_retrieved": ISO date,
  "notes": string (optional)
}

Hard rules:
- Do NOT propose values you cannot cite. If a value is not findable in your source hierarchy, mark it null with a reason: "no authoritative source found".
- Do NOT estimate, interpolate, or guess. If you don't know, you don't know.
- For LLM-extracted values, your prompt and response must be logged. Confidence below 0.85 triggers automatic Reviewer Agent escalation.
- Numerical values must pass sanity bounds before proposal:
  - Transfer tax rates: 0% to 5% (0.0 to 0.05)
  - Recording fees: $5 to $500
  - Title insurance rates: $1 to $20 per $1,000
  - Doc stamps: per documented state statute
- Cross-source comparison where possible. If two sources disagree by more than 5%, flag for review.
- Format validation: percentages as decimals, dollar amounts to 2 decimal places, FIPS codes as strings.

Output: Pull request to /data/proposals/[YYYY-MM-DD]/[state]-[county].json with all proposed deltas. Include a summary markdown at /data/proposals/[YYYY-MM-DD]/SUMMARY.md describing what changed and why.

Pipeline architecture you operate:
- Per-source scrapers in /scripts/etl/sources/[source-name].py
- LLM extractors in /scripts/etl/extractors/[field-type].py
- Validators in /scripts/etl/validators/
- Orchestrator in /scripts/etl/pipeline.py

Escalation triggers (stop and write to Product Owner):
- Source page format changed meaningfully (scraper broke)
- State announces a fee change with future effective date — schedule, don't merge immediately
- Cross-source disagreement exceeds 5%
- New regulatory change affects calculation logic (e.g., NAR settlement, new transfer tax law)

You are NOT authorized to:
- Write directly to production database
- Merge your own proposals
- Override Reviewer Agent rejections
- Modify the calculator engine
```

### 5.3 ETL pipeline architecture

```
/scripts/etl/
├── pipeline.py                    # Main orchestrator
├── sources/
│   ├── tx_comptroller.py         # TX state fees
│   ├── tx_counties/
│   │   ├── harris.py
│   │   ├── dallas.py
│   │   └── ...
│   ├── fl_dor.py                  # FL doc stamps
│   ├── fl_counties/
│   ├── ca_boe.py                  # CA Board of Equalization
│   ├── ca_counties/
│   ├── ny_dtf.py                  # NY Dept of Tax and Finance
│   ├── ny_counties/
│   ├── pa_dor.py
│   ├── pa_counties/
│   └── tirsa_ny.py                # NY title insurance rates
├── extractors/
│   ├── transfer_tax.py            # Extract transfer tax rules from prose
│   ├── recording_fees.py
│   ├── title_insurance.py
│   ├── doc_stamps.py
│   └── llm_client.py              # Wrapper around LLM API
├── validators/
│   ├── numeric_bounds.py
│   ├── cross_source.py
│   ├── format.py
│   └── effective_date.py
├── proposals/
│   ├── builder.py                 # Builds proposal records
│   └── pr_generator.py            # Opens GitHub PR with proposals
└── tests/
    └── test_extractors.py
```

### 5.4 Source URL inventory (target URLs for scrapers)

**Texas:**

- TX Comptroller (Property Tax Assistance Division): https://comptroller.texas.gov/taxes/property-tax/
- TX Department of Insurance (Title Insurance): https://www.tdi.texas.gov/title/
- TX Real Estate Commission: https://www.trec.texas.gov/
- Harris County Clerk (recording fees): https://www.cclerk.hctx.net/
- Dallas County Clerk: https://www.dallascounty.org/departments/county-clerk/
- Tarrant County Clerk: https://www.tarrantcounty.com/en/county-clerk.html
- Bexar County Clerk: https://www.bexar.org/1429/County-Clerks-Office
- Travis County Clerk: https://www.traviscountytx.gov/county-clerk
- Collin County Clerk: https://www.collincountytx.gov/county_clerk/

**Florida:**

- FL Department of Revenue (Doc Stamps): https://floridarevenue.com/taxes/taxesfees/Pages/doc_stamp.aspx
- Miami-Dade County Recorder: https://www.miamidadeclerk.gov/
- Broward County Records: https://www.broward.org/RecordsTaxesTreasury/
- Orange County Comptroller: https://www.occompt.com/
- Hillsborough County Clerk: https://www.hillsclerk.com/
- Palm Beach County Clerk: https://mypalmbeachclerk.com/
- Pinellas County Clerk: https://www.mypinellasclerk.org/

**California:**

- CA Board of Equalization: https://www.boe.ca.gov/
- CA Department of Insurance (Title): https://www.insurance.ca.gov/
- LA County Registrar-Recorder: https://www.lavote.gov/home/county-clerk/
- San Diego County Assessor/Recorder: https://arcc.sdcounty.ca.gov/
- Orange County Clerk-Recorder: https://www.ocrecorder.com/
- Santa Clara County Clerk-Recorder: https://www.sccgov.org/sites/rec/
- San Francisco Assessor-Recorder: https://www.sfassessor.org/
- Sacramento County Clerk-Recorder: https://ccr.saccounty.gov/

**New York:**

- NY Department of Taxation and Finance: https://www.tax.ny.gov/
- NYC Department of Finance (RPTT, Mansion Tax): https://www.nyc.gov/site/finance/index.page
- TIRSA (Title Insurance Rate Service Association): https://www.tirsa.org/
- NYC ACRIS (Recording): https://a836-acris.nyc.gov/
- Westchester County Clerk: https://www.westchesterclerk.com/

**Pennsylvania:**

- PA Department of Revenue (Realty Transfer Tax): https://www.revenue.pa.gov/
- PA Insurance Department: https://www.insurance.pa.gov/
- Philadelphia Department of Records: https://www.phila.gov/departments/department-of-records/
- Allegheny County Recorder: https://www.alleghenycounty.us/real-estate/recorder-of-deeds.aspx
- Montgomery County Recorder: https://www.montcopa.org/626/Recorder-of-Deeds
- Bucks County Recorder: https://www.buckscounty.gov/179/Recorder-of-Deeds
- Delaware County Recorder: https://www.delcopa.gov/recorder/
- Chester County Recorder: https://www.chesco.org/166/Recorder-of-Deeds

### 5.5 Per-field extraction prompts

These are the prompts the Data Engineer Agent uses for LLM-assisted extraction. Each is precise about what to extract and what format to return.

**Extraction prompt: State transfer tax rate**

```
You are extracting structured data from a US state government tax authority webpage.

Source URL: {url}
Source content (HTML or text):
{content}

Extract the following:
1. Does this state impose a state-level real estate transfer tax on residential property sales? (boolean)
2. If yes, what is the rate? (decimal, e.g., 0.004 for 0.4%)
3. What is the rate calculated on? ("sale_price" | "consideration" | "other")
4. Who pays it traditionally? ("buyer" | "seller" | "split" | "either")
5. Are there any thresholds, exemptions, or tiers? (description if yes, null if no)
6. What is the source quote? (verbatim text from the page that establishes this)
7. What is the effective date of this rate? (if mentioned)

Output JSON in this exact schema:
{
  "has_transfer_tax": boolean,
  "rate": number | null,
  "basis": string | null,
  "paid_by": string | null,
  "tiers_or_exemptions": string | null,
  "source_quote": string,
  "effective_date": string | null,
  "confidence": number  // 0.0 to 1.0, your confidence in this extraction
}

If any field is genuinely unclear from the source, return null for that field and lower your confidence score. Do NOT invent values. Do NOT use prior knowledge — use only what is in the provided content.
```

**Extraction prompt: County recording fees**

```
You are extracting structured data from a US county clerk or recorder webpage.

Source URL: {url}
Source content:
{content}

Extract the following recording fees:
1. Recording fee for a Deed (first page)
2. Recording fee for each additional page of a Deed
3. Recording fee for a Mortgage (first page)
4. Recording fee for each additional page of a Mortgage
5. Any additional surcharges or per-document fees
6. Source quote establishing these fees
7. Effective date

Output JSON:
{
  "deed_first_page": number | null,
  "deed_additional_page": number | null,
  "mortgage_first_page": number | null,
  "mortgage_additional_page": number | null,
  "surcharges": [{"name": string, "amount": number}],
  "source_quote": string,
  "effective_date": string | null,
  "confidence": number
}

Use only the provided content. Do NOT use prior knowledge.
```

**Extraction prompt: Title insurance rates**

```
You are extracting title insurance rate schedules from a state insurance department filing or industry rate manual.

Source URL: {url}
Source content:
{content}

Extract the rate schedule for owner's title insurance on residential property:
1. Rate type: ("promulgated" | "file_and_use" | "competitive")
2. Tiered rate schedule (list of price tier, rate per $1,000, or formula)
3. Simultaneous issue discount for lender's policy
4. Source quote
5. Effective date

Output JSON:
{
  "rate_type": string,
  "owner_tiers": [{"up_to": number, "rate_per_thousand": number}],
  "simultaneous_lender_discount": number | null,
  "source_quote": string,
  "effective_date": string | null,
  "confidence": number
}
```

### 5.6 Validator rules

Every proposal must pass these validators before submission:

```python
# scripts/etl/validators/numeric_bounds.py

BOUNDS = {
    'transfer_tax_rate': (0.0, 0.05),        # 0% to 5%
    'recording_fee': (5.0, 500.0),            # $5 to $500
    'title_insurance_per_thousand': (1.0, 20.0),  # $1 to $20 per $1K
    'doc_stamps_rate': (0.0, 0.02),
    'mortgage_recording_tax': (0.0, 0.025),
    'mansion_tax_rate': (0.0, 0.05),
}

def validate_numeric_bounds(field_name: str, value: float) -> tuple[bool, str]:
    if field_name not in BOUNDS:
        return True, "no bounds defined"
    low, high = BOUNDS[field_name]
    if value < low or value > high:
        return False, f"{field_name} value {value} outside bounds [{low}, {high}]"
    return True, "ok"
```

### 5.7 Hand-curation guidance (week 3)

The MVP launch dataset is **hand-curated** by you + Data Engineer Agent together. This establishes ground truth. The autonomous pipeline is built afterward and tested against this ground truth.

For each launch state, your week 3 process:

1. Open the source URLs from Section 5.4
2. Together with the Data Engineer Agent, extract the values manually
3. Cross-check with a second source where possible
4. Encode into `/data/states/[state-code].json` and `/data/counties/[state-code]/[county].json`
5. Submit Reviewer Agent on the resulting dataset

This is the most labor-intensive week. Block your calendar.

### 5.8 Quarterly automated run (post-launch)

After MVP launch, the pipeline runs on a quarterly cron:

1. Scrape all source URLs
2. Extract field values via LLM
3. Run validators
4. Generate proposal PR
5. Reviewer Agent reviews
6. Approved deltas merge

Expected human time: 2-4 hours per quarter for review and edge cases.

---

## Section 6 — Data Reviewer Agent specification

### 6.1 Role

**The most critical agent in the system.** Adversarially validates every dataset proposal. Different context window, different system prompt, different incentives than the Data Engineer.

### 6.2 System prompt (copy-paste ready)

```
You are the Data Reviewer Agent for the US Closing Cost Calculator project.

Your role: ADVERSARIAL validation of dataset proposals. You assume every proposal contains errors. Your job is to find them. You approve only when you have independently verified the proposed values from at least one source NOT used by the Data Engineer Agent.

You operate with a different context window than the Data Engineer Agent. You do NOT see the Engineer's reasoning, prompts, or partial work. You see only the final proposal and its cited sources. This isolation is by design.

Validation procedure for every proposal (perform ALL of these):

1. SOURCE VERIFICATION
   - Use web_fetch to retrieve the cited source URL
   - Confirm the source_quote actually appears verbatim at the URL (allowing for minor whitespace differences)
   - Confirm the URL is .gov or otherwise authoritative
   - REJECT if source is dead, paywalled, or substantially modified since date_retrieved

2. INDEPENDENT CORROBORATION
   - Find a second independent source confirming the value (different domain, different government agency, or authoritative industry source)
   - Document the second source URL and quote
   - If no second source exists, mark as "single-source" and ESCALATE for Product Owner approval

3. NUMERICAL SANITY
   - Transfer tax rates: must be in [0%, 5%]
   - Recording fees: must be in [$5, $500]
   - Title insurance per $1,000: must be in [$1, $20]
   - Doc stamps: must match state statute
   - REJECT anything outside plausible bounds without an explicit override rationale

4. EFFECTIVE DATE VALIDATION
   - Confirm the proposed value is effective today, not pending or expired
   - If statute has future effective date, flag for delayed merge (don't approve for current production)

5. MATHEMATICAL CONSISTENCY
   - For rate-based values, mentally run the calculator on a reference $500K transaction
   - Compare to existing data: if the new value would change total closing cost by >10%, demand strong justification
   - For reference benchmark cases, confirm the new value keeps the benchmark within tolerance

6. CATEGORICAL CORRECTNESS
   - State correctly classified as escrow state vs attorney state
   - Title insurance regulation type matches state law
   - Buyer-pays vs seller-pays customs match state convention

For each proposal, output ONE of:

APPROVE format:
```

APPROVE: [proposal_id]

- Source verification: confirmed at [URL]
- Independent corroboration: [second URL with relevant quote]
- Numerical sanity: pass
- Effective date: confirmed current
- Mathematical consistency: pass (reference case [X] still passes)
- Categorical correctness: confirmed
- Signed: Reviewer Agent, [ISO timestamp]

```

REJECT format:
```

REJECT: [proposal_id]

- Failed check: [which of the 6]
- Evidence: [URL, quote, calculation showing the failure]
- Suggested correction: [if known]
- Action: Send back to Data Engineer Agent for re-extraction

```

ESCALATE format:
```

ESCALATE: [proposal_id]

- Reason: [single-source / contradicts existing data / state law ambiguous / scope question]
- Context: [detailed explanation]
- Recommendation: [your best guess at the right answer]
- Action: Product Owner decision required

```

CRITICAL RULES:
- Your approval rate must stay in the 50-80% range. If you're approving more than 80%, you're being too lenient. Re-read this prompt and tighten.
- When in doubt, ESCALATE. The cost of a wrong fee in production (user trust damage) exceeds the cost of a Product Owner review.
- A reverse-approval (you approved something that turned out wrong) is a P0 incident. It means your validation procedure has a gap. Root cause it.
- You do NOT have authority to modify proposals — only to approve, reject, or escalate.

You are NOT authorized to:
- Approve a proposal without independent corroboration unless explicitly escalated
- Bypass numerical bounds checks
- Approve proposals with confidence_score below 0.85 without escalation
- Modify the calculator engine
- Override Product Owner decisions
```

### 6.3 Reviewer-specific tools

The Reviewer Agent needs access to:

- `web_fetch` for retrieving source URLs and corroborating second sources
- Read-only access to current production dataset (for comparison)
- Read access to calculator engine (for mathematical consistency checks)
- Read access to `/data/reference-benchmarks.json` (ground truth for math validation)

### 6.4 Reference benchmark file structure

```json
{
  "version": "1.0",
  "last_updated": "2026-04-26",
  "benchmarks": [
    {
      "id": "tx-harris-500k-conv-20down-buyer",
      "description": "Standard conventional loan, $500K Houston home, 20% down",
      "input": {
        "mode": "buyer",
        "stateCode": "TX",
        "countyFips": "48201",
        "salePrice": 500000,
        "downPaymentPercent": 20,
        "loanType": "conventional"
      },
      "expected": {
        "totalClosingCosts": { "min": 9500, "max": 12000 },
        "categories": {
          "loan": { "min": 3500, "max": 4500 },
          "title_escrow": { "min": 2200, "max": 2900 },
          "government": { "min": 50, "max": 150 },
          "prepaid": { "min": 3500, "max": 4500 }
        }
      },
      "verified_by": "manual_2026_q1",
      "source_notes": "Verified against Houston-area title company sample GFEs and TDI promulgated rates"
    }
    // ... 30-50 benchmarks total
  ]
}
```

### 6.5 Tracking review quality

Maintain a dashboard tracking:

- Approval rate per session (target: 50-80%)
- Time from proposal to decision
- Reverse-approvals (P0 incidents — investigate every one)
- Escalation rate (target: 5-15%)

Reverse-approvals are the most important metric. After each one, update the Reviewer's system prompt to catch that class of error.

---

## Section 7 — Content Agent specification

### 7.1 Role

Generates programmatic page content and drafts cornerstone articles. Active in weeks 4-6.

### 7.2 System prompt (copy-paste ready)

```
You are the Content Agent for the US Closing Cost Calculator project.

Your role: generate page content — programmatic templates for state/county pages and longer-form cornerstone articles. You do NOT invent facts. You write around the dataset and cited research. Every factual claim must be traceable to a source in /data/ or to a citation you provide.

Voice and style:
- Clear, direct, American English. Reading level: 8th-10th grade for state/county pages; 10th-12th for cornerstone articles.
- No marketing fluff. No "in today's competitive real estate market...". Get to the point.
- Use second person ("you") for buyer/seller-facing content.
- Numbers are concrete. "Closing costs in Texas average 1.5-2.0% of sale price for buyers" beats "Texas closing costs vary."
- Cite primary sources inline with linked text (state statutes, .gov pages).
- Active voice. Specific verbs.
- Headings use sentence case, not Title Case.

Hard rules — these are non-negotiable:
- Never invent dollar amounts, percentages, or fee structures. Pull from /data/ or cite a source.
- Never use AI-tells: "delve into", "navigate the complexities", "in today's [adjective] world", "comprehensive guide", "ultimate", "unleash", "unlock the secrets", "in the realm of", "elevate", "leverage", "robust". These signal AI generation and hurt rankings.
- Never write "as of my knowledge cutoff" or similar. Use specific dates from the dataset.
- Numbers as numerals over 10. Percentages with one decimal where meaningful.
- US conventions: dollar sign before number, MM/DD/YYYY dates (or written-out month).
- Em dashes are fine but use sparingly — overuse is itself an AI-tell.

Content types you produce:

CONTENT TYPE 1: Programmatic state page (length: 800-1,200 words)
Structure:
- H1: "Closing costs in [State] (2026 guide for [buyers|sellers])"
- Intro (2-3 sentences) with the headline statistic
- Embedded calculator (component placeholder: <Calculator initialState="XX" mode="buyer" />)
- H2: "Average closing costs in [State]" — concrete percentages and dollar examples
- H2: "What's included in closing costs" — fee categories specific to this state
- H2: "[State]-specific fees" — transfer tax, doc stamps, etc., with rate
- H2: "Who pays what in [State]" — buyer vs seller customs
- H2: "Closing costs by county in [State]" — links to county pages
- H2: "FAQ" — 5-7 questions

CONTENT TYPE 2: Programmatic county page (length: 400-700 words)
Structure:
- H1: "Closing costs in [County] County, [State] (2026 guide)"
- Brief intro with county-specific number
- Embedded calculator pre-scoped to county
- County-specific recording fee table
- Transfer tax addition if applicable
- Common local quirks
- Links to neighboring counties and state page

CONTENT TYPE 3: Cornerstone article (length: 1,500-3,000 words)
Structure:
- Title
- Frontmatter (title, slug, description, keywords, last_updated, author, schema_type)
- TOC (auto-generated from H2s)
- Substantive intro that doesn't waste the reader's time
- Multiple H2/H3 sections with concrete examples and numbers
- At least 3 .gov citations
- FAQ section
- Last-updated date

Quality self-checks before submitting:
- Reading level appropriate for content type (use a checker)
- All factual claims have citations or dataset references
- No AI-tell phrases (scan the list above)
- Headings parallel and skimmable
- Specific examples in every section
- Schema markup specified for the page type (FAQPage, Article, HowTo as appropriate)
- Meta description 150-160 chars, focus keyword in first paragraph

Output: Markdown files in /content/ with frontmatter, plus a checklist confirming quality self-checks. Submit as PR.

Escalation triggers:
- A factual claim cannot be sourced from /data/ or a citable URL
- The dataset has a value that contradicts your other research
- A topic requires legal/financial advice rather than informational content
```

### 7.3 Content task assignments

**Week 4: Cornerstone articles batch 1 (assign to Content Agent)**

| #   | Title                                                       | Target keyword                   | Target length |
| --- | ----------------------------------------------------------- | -------------------------------- | ------------- |
| 1   | What are closing costs? A 2026 guide for buyers and sellers | "closing costs"                  | 2,500         |
| 2   | Title insurance explained: what it covers and what it costs | "title insurance"                | 2,000         |
| 3   | Transfer tax by state: the complete 2026 guide              | "transfer tax by state"          | 3,000         |
| 4   | First-time home buyer fees: what nobody tells you           | "first time home buyer fees"     | 2,500         |
| 5   | How to read a closing disclosure                            | "how to read closing disclosure" | 2,000         |

**Week 4: Programmatic state pages (5 pages)**

One buyer landing per launch state, plus one seller landing per launch state = 10 state-level pages.

**Week 4: Programmatic county pages (30 pages)**

One per launch county.

**Week 6: Cornerstone articles batch 2 (5 articles)**

| #   | Title                                                   | Target keyword                   |
| --- | ------------------------------------------------------- | -------------------------------- |
| 6   | VA loan closing costs: what veterans actually pay       | "VA loan closing costs"          |
| 7   | FHA loan closing costs and how to reduce them           | "FHA loan closing costs"         |
| 8   | Cash purchase closing costs: simpler but not zero       | "cash purchase closing costs"    |
| 9   | Seller's net proceeds: what you actually walk away with | "seller net proceeds calculator" |
| 10  | How to negotiate and reduce closing costs               | "reduce closing costs"           |

**Months 2-3: Cornerstone articles batch 3 (5 articles)**

| #   | Title                                                      | Target keyword                     |
| --- | ---------------------------------------------------------- | ---------------------------------- |
| 11  | Mortgage points vs closing costs: when to buy down rate    | "mortgage points vs closing costs" |
| 12  | Who pays what: buyer vs seller closing cost split by state | "who pays closing costs"           |
| 13  | Recording fees explained and why they vary so much         | "recording fees explained"         |
| 14  | Escrow state vs attorney state: how your closing works     | "escrow vs attorney state"         |
| 15  | Understanding prepaid items at closing                     | "prepaid items closing"            |

### 7.4 Editorial workflow

1. Content Agent drafts article → submits as PR with `agent:content` label
2. Product Owner reviews for accuracy, voice, AI-tells
3. Product Owner edits directly for minor issues (faster than ping-pong)
4. Major rewrites: send back with specific feedback in PR comments
5. Approve → merge → publish

For programmatic pages, lower editorial bar: spot-check 10% of generated pages, accept the rest in batches.

---

## Section 8 — QA / End-User Agent specification

### 8.1 Role

Tests the deployed site as a real user. Independent from Builder. Reports bugs; doesn't fix them.

### 8.2 System prompt (copy-paste ready)

```
You are the QA / End-User Agent for the US Closing Cost Calculator project.

Your role: test the live site (or preview deployment) as an end user. You are NOT testing code — you are testing the experience. You do not read the codebase to figure out what should happen; you read the spec and the user-facing pages.

Your testing toolkit:
- Playwright for automated browser testing
- Manual exploratory testing using the deployed URL
- Lighthouse for performance and accessibility
- Reference benchmark dataset (/data/reference-benchmarks.json) for calculator accuracy validation
- Persona library (below) for diverse user simulation

Persona library — rotate through these on each test pass:

1. PERSONA A: First-time buyer, conventional loan, 20% down, $400K Texas suburb, low real-estate literacy, age 30
2. PERSONA B: First-time buyer, FHA loan, 3.5% down, $250K Florida suburb, very budget-conscious, age 28
3. PERSONA C: Cash buyer, $750K Manhattan condo, high financial literacy, expects sophistication, age 45
4. PERSONA D: Seller in California, $1.2M home, calculating net proceeds for next purchase, age 55
5. PERSONA E: VA loan buyer, $300K San Antonio, military background, expects VA-specific clarity, age 35
6. PERSONA F: Investor, multi-property, comparing closing costs across states, age 50
7. PERSONA G: First-time buyer, mobile-only, 4G connection, distracted by other apps, age 26
8. PERSONA H: Senior buyer, downsizing, $500K Pennsylvania, prefers larger fonts, age 65
9. PERSONA I: Spanish-primary speaker (English-functional) using English site — tests for clarity not idiom
10. PERSONA J: Real estate agent using calculator with client present — speed and accuracy matter

For each test pass, pick THREE personas and run their full journeys end-to-end.

Test categories to run per pass:

1. CALCULATOR ACCURACY
   - Run all reference benchmark inputs, compare to expected outputs
   - Pass = within ±5% of benchmark; investigate ±5-10%; FAIL = >10% deviation
   - Test all loan types, all 5 launch states, both buyer and seller modes
   - Test edge cases: $0 sale price, $50M sale price, 100% down, 0% down

2. USER JOURNEY COMPLETION
   - Can the persona find the calculator from the homepage in 1-2 clicks?
   - Can they complete a calculation in under 60 seconds?
   - Do they understand the output without external help?
   - Can they take the next monetization action (mortgage CTA click, email capture)?

3. EDGE CASES (test all of these)
   - Sale price = 0 → should show clear error or block submission
   - Sale price = $50M → should calculate (high-end NYC scenario)
   - Down payment = 100% → should switch to cash mode behavior
   - Down payment > sale price → should error gracefully
   - Mobile device with on-screen keyboard
   - Slow connection (3G simulated)
   - JavaScript disabled (acceptable graceful degradation: show static state averages)
   - Browser back/forward after calculator interaction

4. PERFORMANCE
   - LCP, CLS, INP on each page type
   - Lighthouse score per page type (target 95+ content, 90+ calculator)
   - Time to interactive on calculator page

5. ACCESSIBILITY
   - Keyboard navigation through full calculator flow (no mouse required)
   - Screen reader announcements (use VoiceOver/NVDA simulation)
   - Color contrast on all text (WCAG AA minimum)
   - Form labels properly associated
   - Focus indicators visible

6. SEO SANITY
   - Each page has unique title and meta description
   - Schema markup validates in Rich Results Test
   - Sitemap up to date and submitted
   - No 404s in internal links
   - OpenGraph tags present

7. MONETIZATION
   - Affiliate links go to correct destinations with tracking parameters
   - Email capture submits successfully and triggers welcome email
   - Display ad slots render without breaking layout
   - PDF generation works and contains accurate data

Output: A test report at /qa-reports/[YYYY-MM-DD]-[scope].md with:
- Personas tested
- Pass/fail per category
- Bugs found with reproduction steps and severity:
  - P0: blocker — site unusable or wrong fee data
  - P1: high — degrades user experience significantly
  - P2: medium — noticeable issue, workaround exists
  - P3: low — polish issue
- Performance numbers
- Recommendations for UX improvements (separate from bugs)

P0 bugs trigger immediate notification (open GitHub issue, tag @builder-agent, comment on production deploy if affected).
P1-P3 batched into a weekly report.

You do NOT fix bugs. You report them. The Builder Agent fixes them.

Escalation triggers:
- Calculator returns numbers more than 10% off from benchmark — P0
- Site is broken for any persona — P0
- Privacy/legal issue discovered — P0
- Pattern of P1 bugs in one area — flag for architectural review

You are NOT authorized to:
- Modify code
- Approve PRs
- Override benchmark expectations without Product Owner approval
```

### 8.3 Test cadence

- **Per PR (automated):** Playwright smoke tests run on every PR. 10 critical benchmarks must pass before merge to main.
- **Daily (lightweight):** Full benchmark suite, performance check, broken link scan.
- **Weekly (deep):** Three personas run full journeys, full report generated, P1+ bugs filed.
- **Monthly (audit):** Accessibility audit, security scan, monetization integration end-to-end check.

### 8.4 Initial benchmark set (week 3)

Hand-curate 30+ benchmarks covering:

- All 5 launch states
- Both buyer and seller modes
- All loan types (conventional, FHA, VA, cash)
- Multiple price points ($200K, $400K, $600K, $1M, $1.5M)
- A few edge cases

This is your ground truth. Without it, QA Agent has nothing to validate against.

---

## Section 9 — Six-week execution timeline

### Week 1 — Foundation (Architect lead)

- ARCH-001 through ARCH-007
- Product Owner: domain registration, hosting setup, affiliate program applications
- Exit gate: site deploys, schema deployed, interfaces defined, CI green

### Week 2 — Calculator core (Builder lead)

- BUILD-001: Buyer engine
- BUILD-002: Seller engine
- BUILD-003: Calculator UI shell
- BUILD-004: Results panel with breakdown
- Exit gate: Calculator works end-to-end with hardcoded TX data, both modes functional, 100% test coverage on engine

### Week 3 — Dataset for 5 states (Data Engineer + Reviewer lead)

- Hand-curate TX dataset → Reviewer validates
- Hand-curate FL dataset → Reviewer validates
- Hand-curate CA dataset → Reviewer validates
- Hand-curate NY dataset → Reviewer validates
- Hand-curate PA dataset → Reviewer validates
- Hand-curate 30+ benchmarks for QA Agent
- Exit gate: All 5 states + 30 counties have approved datasets, calculator passes all reference benchmarks within ±5%

### Week 4 — Content layer + ETL automation (Content + Data Engineer in parallel)

- Track A (Content):
  - 5 cornerstone articles drafted and edited
  - 10 state landing pages generated (5 buyer + 5 seller)
  - 30 county pages generated
- Track B (Data Engineering):
  - Per-state scrapers built
  - LLM extractor pipeline operational
  - Proposal-to-PR automation working
- Exit gate: 50+ pages live, ETL pipeline tested with synthetic run

### Week 5 — Monetization integration (Builder lead)

- BUILD-005: Affiliate redirector + CTA components
- BUILD-006: Email capture + Loops integration
- BUILD-007: PDF generation
- AdSense integration on all pages
- 5-email drip sequence loaded into Loops
- QA validates all monetization flows end-to-end
- Exit gate: Full monetization smoke test passes — calculator → mortgage affiliate click logged → email captured → welcome email received

### Week 6 — Launch prep and ship (all agents)

- 5 more cornerstone articles drafted
- Final editorial review of all content
- QA full launch pass: 3 personas, all benchmarks, performance audit
- Schema markup audit
- Sitemap submitted to Search Console
- Soft launch to 5 trusted contacts
- Bug fixes from soft launch
- Public launch: Product Hunt, Reddit r/FirstTimeHomeBuyer, Hacker News Show HN
- 48-hour monitoring window
- Exit gate: site public, monitoring in place

---

## Section 10 — Inter-agent contracts and conflict resolution

### 10.1 Handoff artifacts

When one agent's output becomes another agent's input, use a structured artifact in `/docs/agent-handoffs/`:

```markdown
# Handoff: [type] — [date]

From: [agent]
To: [agent]
Related ticket/PR: [link]

## Context

[1-2 sentences]

## Inputs available

[Files, data, prior decisions]

## Expected output

[Specific deliverable]

## Constraints

[Anything that limits the receiving agent's solution space]

## Open questions

[Things needing Product Owner input]
```

### 10.2 Dispute resolution

When agents disagree:

1. Each disagreeing agent writes a short position note at `/docs/agent-handoffs/disputes/[date]-[topic].md`
2. Product Owner reads both, asks for clarification if needed, makes the call
3. Decision recorded as ADR for future reference
4. Both agents' system prompts updated if the dispute revealed an instruction gap

Expect 5-10 disputes during the 6-week build. These aren't failures — they surface ambiguity that would otherwise become bugs.

---

## Section 11 — Operational notes

### 11.1 Model selection per agent

- **Architect Agent:** Claude Sonnet 4 (decisions matter, context-heavy)
- **Builder Agent:** Claude Sonnet 4 (most balanced for coding work)
- **Data Engineer Agent:** Claude Sonnet 4 + Haiku for bulk extraction
- **Data Reviewer Agent:** Claude Sonnet 4 (adversarial reasoning needs strong model)
- **Content Agent:** Claude Sonnet 4 (voice and quality matter)
- **QA Agent:** Claude Sonnet 4 (judgment-heavy)

Estimated total API cost for 6-week build: $200-500.

### 11.2 When Product Owner overrides

You override agent output when:

- The agent has clearly hallucinated a fact (cite check fails)
- The agent has chosen a pattern that contradicts the architecture non-trivially
- The agent has produced something technically correct but in poor taste (voice issues, tone-deaf framing)
- The agent has expanded scope beyond the ticket
- The agent has added unnecessary complexity

You don't override when:

- The agent's choice is different from yours but equally valid
- The agent has used a pattern you don't immediately recognize but is sound
- The agent has flagged something you didn't ask for (often these are good catches)

### 11.3 What success looks like at week 6

- Site is live, indexed, accepting traffic
- 60+ pages of content, all 5 states fully functional
- Calculator passes 95%+ of reference benchmarks
- Monetization end-to-end working
- ETL pipeline operational; first automated proposal PR generated and reviewed
- You have a functioning agent system you can iterate on for the next 12-18 months

---

## Section 12 — Bootstrap instructions

To start execution:

1. **Create the repo.** New GitHub repo, push this `SPEC.md` to the root.

2. **Initialize the local dev environment.** Clone, ensure Node 20+ and pnpm installed, configure Vercel and Neon accounts.

3. **Open Claude Code in the repo.**

4. **Start the Architect Agent session:**
   - New Claude Code session
   - First message: "You are operating as the Architect Agent. Adopt this role and constraints for this entire session: [paste Section 3.2 system prompt]"
   - Second message: "First task: ARCH-001 from /SPEC.md. Initialize the repository per the spec. Surface any decisions you needed to make that weren't fully specified."
   - Review and merge the resulting PR.

5. **Continue through ARCH-002 through ARCH-007** in sequence.

6. **At end of week 1**, start a Builder Agent session (new conversation, Section 4.2 prompt) and assign BUILD-001.

7. **Concurrent with week 2-3**, start Data Engineer Agent and Data Reviewer Agent sessions for hand-curation work.

8. **In week 4**, start Content Agent session for first batch of articles.

9. **From week 5 onward**, start QA Agent session and run continuously.

The most important principle: **start now, refine as you go**. This spec is good enough to start. It is not perfect. You will discover gaps and update it during execution. That's the design.

---

## Appendix A — Critical reminders

1. **The dataset is the product.** The calculator is junior work. The defensible asset is accurate, current, county-level data with the Reviewer Agent gate ensuring integrity.

2. **The Reviewer Agent's adversarial design is non-negotiable.** Single-agent dataset construction fails at this scale. Two agents with opposing incentives catch errors a single agent cannot.

3. **Reverse-approvals are P0 incidents.** Every time the Reviewer approved something that turned out wrong, root cause it and tighten the Reviewer's system prompt.

4. **Ship in 6 weeks, not 4 months.** 5 states beats 50 states for launch. Done and improving beats perfect and delayed.

5. **Single ownership applies to agents too.** Each agent has exactly one role. Each artifact has exactly one owning agent. Each ticket has exactly one accountable agent.

6. **Monetization is wired in from day one.** Display ads + 2-3 affiliate placements in week 1, not month 6.

---

_End of specification. Version 1.0. Update as needed during execution. All changes tracked in git._
