import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('customer_accounts', (table: Knex.CreateTableBuilder) => {
    table.uuid('account_id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('first_name', 100).notNullable();
    table.string('last_name', 100).notNullable();
    table.string('email', 255).notNullable().unique();
    table.string('phone_number', 20).nullable();
    table.string('address', 500).nullable();
    table.string('city', 100).nullable();
    table.string('state', 100).nullable();
    table.string('country', 100).nullable();
    table.timestamp('date_created').defaultTo(knex.fn.now()).notNullable();

    // Indexes for better query performance
    table.index('email', 'idx_customer_accounts_email');
    table.index('date_created', 'idx_customer_accounts_date_created');
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists('customer_accounts');
}

