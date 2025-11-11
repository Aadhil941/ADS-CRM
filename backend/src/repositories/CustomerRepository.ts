import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../models/CustomerAccount';
import knex from '../config/database';

/**
 * Repository interface for Customer Account data access operations
 */
export interface ICustomerRepository {
  findAll(): Promise<CustomerAccount[]>;
  findById(id: string): Promise<CustomerAccount | null>;
  findByEmail(email: string): Promise<CustomerAccount | null>;
  create(data: CreateCustomerAccountDTO): Promise<CustomerAccount>;
  update(id: string, data: UpdateCustomerAccountDTO): Promise<CustomerAccount | null>;
  delete(id: string): Promise<boolean>;
}

/**
 * Repository implementation for Customer Account data access
 * Uses Knex.js for database operations
 */
export class CustomerRepository implements ICustomerRepository {
  private readonly tableName = 'customer_accounts';

  /**
   * Retrieve all customer accounts
   * @returns Promise resolving to array of customer accounts
   */
  async findAll(): Promise<CustomerAccount[]> {
    try {
      const customers = await knex<CustomerAccount>(this.tableName)
        .select('*')
        .orderBy('date_created', 'desc');
      return customers;
    } catch (error) {
      throw new Error(`Failed to fetch all customers: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find a customer account by ID
   * @param id - Customer account UUID
   * @returns Promise resolving to customer account or null if not found
   */
  async findById(id: string): Promise<CustomerAccount | null> {
    try {
      const customer = await knex<CustomerAccount>(this.tableName)
        .where('account_id', id)
        .first();
      return customer || null;
    } catch (error) {
      throw new Error(`Failed to fetch customer by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find a customer account by email
   * @param email - Customer email address
   * @returns Promise resolving to customer account or null if not found
   */
  async findByEmail(email: string): Promise<CustomerAccount | null> {
    try {
      const customer = await knex<CustomerAccount>(this.tableName)
        .where('email', email)
        .first();
      return customer || null;
    } catch (error) {
      throw new Error(`Failed to fetch customer by email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a new customer account
   * @param data - Customer account data
   * @returns Promise resolving to created customer account
   */
  async create(data: CreateCustomerAccountDTO): Promise<CustomerAccount> {
    try {
      const [customer] = await knex<CustomerAccount>(this.tableName)
        .insert({
          ...data,
          date_created: knex.fn.now(),
        })
        .returning('*');
      return customer;
    } catch (error) {
      throw new Error(`Failed to create customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update an existing customer account
   * @param id - Customer account UUID
   * @param data - Partial customer account data to update
   * @returns Promise resolving to updated customer account or null if not found
   */
  async update(id: string, data: UpdateCustomerAccountDTO): Promise<CustomerAccount | null> {
    try {
      const [customer] = await knex<CustomerAccount>(this.tableName)
        .where('account_id', id)
        .update(data)
        .returning('*');
      return customer || null;
    } catch (error) {
      throw new Error(`Failed to update customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a customer account
   * @param id - Customer account UUID
   * @returns Promise resolving to true if deleted, false if not found
   */
  async delete(id: string): Promise<boolean> {
    try {
      const deletedCount = await knex<CustomerAccount>(this.tableName)
        .where('account_id', id)
        .delete();
      return deletedCount > 0;
    } catch (error) {
      throw new Error(`Failed to delete customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

