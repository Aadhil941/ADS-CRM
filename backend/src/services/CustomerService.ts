import { CustomerRepository, ICustomerRepository } from '../repositories/CustomerRepository';
import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../models/CustomerAccount';

/**
 * Custom error class for business logic errors
 */
export class ServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public code?: string
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}

/**
 * Service layer for Customer Account business logic
 * Handles validation and business rules
 */
export class CustomerService {
  private repository: ICustomerRepository;

  constructor(repository?: ICustomerRepository) {
    this.repository = repository || new CustomerRepository();
  }

  /**
   * Validate email format
   * @param email - Email address to validate
   * @returns true if valid, throws error if invalid
   */
  private validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ServiceError('Invalid email format', 400, 'INVALID_EMAIL');
    }
    return true;
  }

  /**
   * Validate required fields for customer creation
   * @param data - Customer data to validate
   */
  private validateCreateData(data: CreateCustomerAccountDTO): void {
    if (!data.first_name || data.first_name.trim().length === 0) {
      throw new ServiceError('First name is required', 400, 'MISSING_FIRST_NAME');
    }
    if (!data.last_name || data.last_name.trim().length === 0) {
      throw new ServiceError('Last name is required', 400, 'MISSING_LAST_NAME');
    }
    if (!data.email || data.email.trim().length === 0) {
      throw new ServiceError('Email is required', 400, 'MISSING_EMAIL');
    }
    this.validateEmail(data.email);
  }

  /**
   * Validate update data
   * @param data - Customer data to validate
   */
  private validateUpdateData(data: UpdateCustomerAccountDTO): void {
    if (data.email !== undefined) {
      if (data.email.trim().length === 0) {
        throw new ServiceError('Email cannot be empty', 400, 'INVALID_EMAIL');
      }
      this.validateEmail(data.email);
    }
    if (data.first_name !== undefined && data.first_name.trim().length === 0) {
      throw new ServiceError('First name cannot be empty', 400, 'INVALID_FIRST_NAME');
    }
    if (data.last_name !== undefined && data.last_name.trim().length === 0) {
      throw new ServiceError('Last name cannot be empty', 400, 'INVALID_LAST_NAME');
    }
  }

  /**
   * Get all customer accounts
   * @returns Promise resolving to array of customer accounts
   */
  async getAllCustomers(): Promise<CustomerAccount[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      throw new ServiceError(
        `Failed to retrieve customers: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'FETCH_ERROR'
      );
    }
  }

  /**
   * Get a customer account by ID
   * @param id - Customer account UUID
   * @returns Promise resolving to customer account
   * @throws ServiceError if customer not found
   */
  async getCustomerById(id: string): Promise<CustomerAccount> {
    try {
      const customer = await this.repository.findById(id);
      if (!customer) {
        throw new ServiceError(`Customer with ID ${id} not found`, 404, 'CUSTOMER_NOT_FOUND');
      }
      return customer;
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      throw new ServiceError(
        `Failed to retrieve customer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'FETCH_ERROR'
      );
    }
  }

  /**
   * Create a new customer account
   * @param data - Customer account data
   * @returns Promise resolving to created customer account
   * @throws ServiceError if validation fails or email already exists
   */
  async createCustomer(data: CreateCustomerAccountDTO): Promise<CustomerAccount> {
    try {
      // Validate input data
      this.validateCreateData(data);

      // Check if email already exists
      const existingCustomer = await this.repository.findByEmail(data.email);
      if (existingCustomer) {
        throw new ServiceError(`Customer with email ${data.email} already exists`, 409, 'EMAIL_EXISTS');
      }

      // Create customer
      const customer = await this.repository.create({
        ...data,
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        email: data.email.trim().toLowerCase(),
        phone_number: data.phone_number?.trim() || null,
        address: data.address?.trim() || null,
        city: data.city?.trim() || null,
        state: data.state?.trim() || null,
        country: data.country?.trim() || null,
      });

      return customer;
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      throw new ServiceError(
        `Failed to create customer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'CREATE_ERROR'
      );
    }
  }

  /**
   * Update an existing customer account
   * @param id - Customer account UUID
   * @param data - Partial customer account data to update
   * @returns Promise resolving to updated customer account
   * @throws ServiceError if customer not found or validation fails
   */
  async updateCustomer(id: string, data: UpdateCustomerAccountDTO): Promise<CustomerAccount> {
    try {
      // Validate input data
      this.validateUpdateData(data);

      // Check if customer exists
      const existingCustomer = await this.repository.findById(id);
      if (!existingCustomer) {
        throw new ServiceError(`Customer with ID ${id} not found`, 404, 'CUSTOMER_NOT_FOUND');
      }

      // Check if email is being updated and if it already exists
      if (data.email && data.email.trim().toLowerCase() !== existingCustomer.email) {
        const emailExists = await this.repository.findByEmail(data.email.trim().toLowerCase());
        if (emailExists) {
          throw new ServiceError(`Customer with email ${data.email} already exists`, 409, 'EMAIL_EXISTS');
        }
      }

      // Prepare update data
      const updateData: UpdateCustomerAccountDTO = {};
      if (data.first_name !== undefined) updateData.first_name = data.first_name.trim();
      if (data.last_name !== undefined) updateData.last_name = data.last_name.trim();
      if (data.email !== undefined) updateData.email = data.email.trim().toLowerCase();
      if (data.phone_number !== undefined) updateData.phone_number = data.phone_number?.trim() || null;
      if (data.address !== undefined) updateData.address = data.address?.trim() || null;
      if (data.city !== undefined) updateData.city = data.city?.trim() || null;
      if (data.state !== undefined) updateData.state = data.state?.trim() || null;
      if (data.country !== undefined) updateData.country = data.country?.trim() || null;

      // Update customer
      const updatedCustomer = await this.repository.update(id, updateData);
      if (!updatedCustomer) {
        throw new ServiceError(`Failed to update customer with ID ${id}`, 500, 'UPDATE_ERROR');
      }

      return updatedCustomer;
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      throw new ServiceError(
        `Failed to update customer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'UPDATE_ERROR'
      );
    }
  }

  /**
   * Delete a customer account
   * @param id - Customer account UUID
   * @returns Promise resolving to true if deleted
   * @throws ServiceError if customer not found
   */
  async deleteCustomer(id: string): Promise<boolean> {
    try {
      // Check if customer exists
      const existingCustomer = await this.repository.findById(id);
      if (!existingCustomer) {
        throw new ServiceError(`Customer with ID ${id} not found`, 404, 'CUSTOMER_NOT_FOUND');
      }

      // Delete customer
      const deleted = await this.repository.delete(id);
      if (!deleted) {
        throw new ServiceError(`Failed to delete customer with ID ${id}`, 500, 'DELETE_ERROR');
      }

      return true;
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      throw new ServiceError(
        `Failed to delete customer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'DELETE_ERROR'
      );
    }
  }
}

