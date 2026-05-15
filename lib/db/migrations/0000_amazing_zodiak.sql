CREATE TYPE "public"."state_type" AS ENUM('escrow', 'attorney', 'mixed');--> statement-breakpoint
CREATE TYPE "public"."title_regulation" AS ENUM('promulgated', 'file_and_use', 'competitive');--> statement-breakpoint
CREATE TABLE "clicks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clicks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"partner" varchar(50) NOT NULL,
	"source" varchar(100) NOT NULL,
	"user_agent" text,
	"referrer" text,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "counties" (
	"fips_code" varchar(5) PRIMARY KEY NOT NULL,
	"state_code" varchar(2) NOT NULL,
	"name" varchar(100) NOT NULL,
	"primary_city" varchar(100),
	"population" integer,
	"deed_recording_fee" numeric(10, 2),
	"mortgage_recording_fee" numeric(10, 2),
	"county_transfer_tax_rate" numeric(8, 6),
	"city_transfer_tax_rate" numeric(8, 6),
	"city_transfer_tax_applies_above" integer,
	"notes" text,
	"last_updated" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dataset_audit_log" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "dataset_audit_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"table_name" varchar(50) NOT NULL,
	"record_key" varchar(100) NOT NULL,
	"field" varchar(50) NOT NULL,
	"old_value" jsonb,
	"new_value" jsonb,
	"source_url" text,
	"proposed_by" varchar(50) NOT NULL,
	"approved_by" varchar(50),
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_captures" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "email_captures_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"email" varchar(255) NOT NULL,
	"source" varchar(100) NOT NULL,
	"calculator_context" jsonb,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lender_fee_defaults" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "lender_fee_defaults_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"loan_type" varchar(20) NOT NULL,
	"fee_name" varchar(50) NOT NULL,
	"amount" numeric(10, 2),
	"percent_of_loan" numeric(6, 4),
	"notes" text,
	"last_updated" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "states" (
	"code" varchar(2) PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"type" "state_type" NOT NULL,
	"title_regulation" "title_regulation" NOT NULL,
	"buyer_pays_owner_title" boolean NOT NULL,
	"seller_pays_transfer_tax" boolean NOT NULL,
	"has_state_transfer_tax" boolean NOT NULL,
	"state_transfer_tax_rate" numeric(8, 6),
	"state_transfer_tax_basis" varchar(20),
	"doc_stamps_rate" numeric(8, 6),
	"mortgage_tax_rate" numeric(8, 6),
	"mansion_tax_threshold" integer,
	"mansion_tax_rate" numeric(8, 6),
	"notes" text,
	"last_updated" timestamp NOT NULL,
	"data_version" varchar(20) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "title_insurance_rates" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "title_insurance_rates_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"state_code" varchar(2) NOT NULL,
	"rate_type" varchar(20) NOT NULL,
	"tiers" jsonb NOT NULL,
	"basis" varchar(20) NOT NULL,
	"effective_date" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "counties" ADD CONSTRAINT "counties_state_code_states_code_fk" FOREIGN KEY ("state_code") REFERENCES "public"."states"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "title_insurance_rates" ADD CONSTRAINT "title_insurance_rates_state_code_states_code_fk" FOREIGN KEY ("state_code") REFERENCES "public"."states"("code") ON DELETE no action ON UPDATE no action;