import { Pool } from 'pg';

declare global { // eslint-disable-line no-var
  var ashkanHostPool: Pool | undefined;
}

function createPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  return new Pool({ connectionString: process.env.DATABASE_URL, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
}

export const db = global.ashkanHostPool ?? createPool();
if (process.env.NODE_ENV !== 'production') global.ashkanHostPool = db;
