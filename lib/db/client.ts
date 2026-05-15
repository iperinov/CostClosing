import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

/**
 * Runtime client. Uses the Supabase transaction pooler URL (port 6543) in production
 * for serverless-friendly short-lived connections. See ADR-0005.
 */
const client = postgres(databaseUrl, {
  prepare: false,
  max: 1,
});

export const db = drizzle(client, { schema });
export { schema };
