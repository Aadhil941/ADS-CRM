import Knex from 'knex';
import dotenv from 'dotenv';

dotenv.config();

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
    directory: './src/migrations',
    extension: 'ts',
  },
  debug: process.env.NODE_ENV === 'development',
};

const knex = Knex(config);

export default knex;

