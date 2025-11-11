import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO } from '../../models/CustomerAccount';

/**
 * Factory for creating mock customer account data
 */
export class MockFactory {
  /**
   * Create a mock customer account with default or custom values
   */
  static createCustomerAccount(overrides?: Partial<CustomerAccount>): CustomerAccount {
    const defaultCustomer: CustomerAccount = {
      account_id: '123e4567-e89b-12d3-a456-426614174000',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      phone_number: '+1234567890',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      country: 'USA',
      date_created: new Date('2024-01-01T00:00:00.000Z'),
    };

    return { ...defaultCustomer, ...overrides };
  }

  /**
   * Create an array of mock customer accounts
   */
  static createCustomerAccounts(count: number): CustomerAccount[] {
    return Array.from({ length: count }, (_, index) =>
      this.createCustomerAccount({
        account_id: `123e4567-e89b-12d3-a456-42661417400${index}`,
        email: `customer${index}@example.com`,
        first_name: `Customer${index}`,
      })
    );
  }

  /**
   * Create mock CreateCustomerAccountDTO
   */
  static createCustomerDTO(overrides?: Partial<CreateCustomerAccountDTO>): CreateCustomerAccountDTO {
    const defaultDTO: CreateCustomerAccountDTO = {
      first_name: 'Jane',
      last_name: 'Smith',
      email: 'jane.smith@example.com',
      phone_number: '+9876543210',
      address: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      country: 'USA',
    };

    return { ...defaultDTO, ...overrides };
  }

  /**
   * Create mock UpdateCustomerAccountDTO
   */
  static createUpdateDTO(overrides?: Partial<UpdateCustomerAccountDTO>): UpdateCustomerAccountDTO {
    const defaultDTO: UpdateCustomerAccountDTO = {
      first_name: 'Updated',
      last_name: 'Name',
      email: 'updated@example.com',
    };

    return { ...defaultDTO, ...overrides };
  }
}

