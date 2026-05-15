import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// dotenv/config only autoloads .env. Next.js loads .env.local automatically;
// drizzle-kit runs outside Next, so we load .env.local explicitly with .env as fallback.
config({ path: '.env.local' });
config();

// Migrations prefer the direct connection (port 5432). At runtime we use the
// pooled URL via lib/db/client.ts. See ADR-0005.
const migrationUrl = process.env.DATABASE_DIRECT_URL ?? process.env.DATABASE_URL;
if (!migrationUrl) {
  throw new Error(
    'DATABASE_DIRECT_URL (preferred) or DATABASE_URL is not set. Copy .env.example to .env.local.',
  );
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './lib/db/schema.ts',
  out: './lib/db/migrations',
  dbCredentials: { url: migrationUrl },
  verbose: true,
  strict: true,
});
