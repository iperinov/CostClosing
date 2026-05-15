/**
 * Drizzle schema for the closing cost calculator.
 * Source of truth for DB shape. See /docs/architecture/decisions/0001-database-schema.md.
 */

import {
  boolean,
  decimal,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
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
  stateTransferTaxBasis: varchar('state_transfer_tax_basis', { length: 20 }),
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
  rateType: varchar('rate_type', { length: 20 }).notNull(),
  tiers: jsonb('tiers').notNull(),
  basis: varchar('basis', { length: 20 }).notNull(),
  effectiveDate: timestamp('effective_date').notNull(),
});

export const lenderFeeDefaults = pgTable('lender_fee_defaults', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  loanType: varchar('loan_type', { length: 20 }).notNull(),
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
