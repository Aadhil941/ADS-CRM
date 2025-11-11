import Knex from 'knex';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

// Get the directory of this file (knexfile.ts)
// Since knex changes working directory to the knexfile location (/app/src/config),
// we need to resolve the migrations path relative to the project root
// The knexfile is at /app/src/config/knexfile.ts, so migrations are at /app/src/migrations
// We use an absolute path to avoid issues with working directory changes

// Try to get __dirname (CommonJS) or use absolute path as fallback
// When knex runs, cwd becomes /app/src/config, so we need to go up to /app
let migrationsDirectory: string;

try {
  // @ts-ignore - __dirname is available in CommonJS runtime
  if (typeof __dirname !== 'undefined') {
    // __dirname will be /app/src/config when running
    // Go up one level to src/, then into migrations/
    migrationsDirectory = path.resolve(__dirname, '../migrations');
  } else {
    // Fallback: assume we're in project root (/app)
    migrationsDirectory = path.resolve('/app/src/migrations');
  }
} catch {
  // Ultimate fallback: use absolute path
  migrationsDirectory = '/app/src/migrations';
}

const config: Parameters<typeof Knex>[0] = {
  client: 'pg',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'customer_accounts_db',
  },
  pool: {
    min: parseInt(process.env.DB_POOL_MIN || '2', 10),
    max: parseInt(process.env.DB_POOL_MAX || '10', 10),
  },
  migrations: {
    directory: migrationsDirectory,
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
};

export default config;
