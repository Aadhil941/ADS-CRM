/**
 * Test data fixtures for E2E tests
 * Provides sample customer data for testing
 */

export interface TestCustomerData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
}

/**
 * Generate a unique email for testing
 */
export function generateUniqueEmail(prefix: string = 'test'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}-${timestamp}-${random}@e2e-test.com`;
}

/**
 * Valid customer data for creating new customers
 */
export const validCustomerData: TestCustomerData = {
  first_name: 'John',
  last_name: 'Doe',
  email: generateUniqueEmail('valid'),
  phone_number: '+1234567890',
  address: '123 Main Street',
  city: 'New York',
  state: 'NY',
  country: 'USA',
};

/**
 * Minimal valid customer data (only required fields)
 */
export const minimalCustomerData: TestCustomerData = {
  first_name: 'Jane',
  last_name: 'Smith',
  email: generateUniqueEmail('minimal'),
};

/**
 * Customer data for update operations
 */
export const updateCustomerData: Partial<TestCustomerData> = {
  first_name: 'John Updated',
  last_name: 'Doe Updated',
  phone_number: '+9876543210',
  city: 'Los Angeles',
  state: 'CA',
};

/**
 * Invalid customer data for validation testing
 */
export const invalidCustomerData = {
  emptyFields: {
    first_name: '',
    last_name: '',
    email: '',
  },
  invalidEmail: {
    first_name: 'Test',
    last_name: 'User',
    email: 'invalid-email-format',
  },
  longFirstName: {
    first_name: 'A'.repeat(101),
    last_name: 'Doe',
    email: generateUniqueEmail('long'),
  },
  longLastName: {
    first_name: 'John',
    last_name: 'B'.repeat(101),
    email: generateUniqueEmail('long'),
  },
  longEmail: {
    first_name: 'John',
    last_name: 'Doe',
    email: `a${'b'.repeat(250)}@test.com`,
  },
  whitespaceOnly: {
    first_name: '   ',
    last_name: '   ',
    email: '   ',
  },
};

