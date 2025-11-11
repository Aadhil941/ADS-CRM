import { APIRequestContext } from '@playwright/test';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001';

/**
 * API helper functions for E2E tests
 */
export class ApiHelper {
  constructor(private request: APIRequestContext) {}

  /**
   * Get all customers
   */
  async getAllCustomers() {
    const response = await this.request.get(`${API_BASE_URL}/api/customers`);
    return response.json();
  }

  /**
   * Get customer by ID
   */
  async getCustomerById(id: string) {
    const response = await this.request.get(`${API_BASE_URL}/api/customers/${id}`);
    return response.json();
  }

  /**
   * Create a new customer
   */
  async createCustomer(data: {
    first_name: string;
    last_name: string;
    email: string;
    phone_number?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  }) {
    const response = await this.request.post(`${API_BASE_URL}/api/customers`, {
      data,
    });
    return response.json();
  }

  /**
   * Update a customer
   */
  async updateCustomer(id: string, data: Partial<{
    first_name: string;
    last_name: string;
    email: string;
    phone_number?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  }>) {
    const response = await this.request.put(`${API_BASE_URL}/api/customers/${id}`, {
      data,
    });
    return response.json();
  }

  /**
   * Delete a customer
   */
  async deleteCustomer(id: string) {
    const response = await this.request.delete(`${API_BASE_URL}/api/customers/${id}`);
    return response.status === 200 || response.status === 204;
  }

  /**
   * Delete all test customers (cleanup)
   */
  async cleanupTestCustomers() {
    const customers = await this.getAllCustomers();
    const testCustomers = customers.data.filter((c: any) => 
      c.email.includes('@e2e-test.com')
    );
    
    for (const customer of testCustomers) {
      await this.deleteCustomer(customer.account_id);
    }
  }

  /**
   * Check if backend is healthy
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.request.get(`${API_BASE_URL}/health`);
      return response.ok();
    } catch {
      return false;
    }
  }
}

