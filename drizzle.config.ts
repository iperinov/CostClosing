import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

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
