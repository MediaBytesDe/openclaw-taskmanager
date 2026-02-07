import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Connection string from env
const connectionString = process.env.DATABASE_URL!;

// Postgres.js client
const client = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Drizzle ORM instance
export const db = drizzle(client, { schema });

// Export for migrations
export { client };

// Type exports
export * from './schema';
