import axios, { AxiosInstance, AxiosError } from 'axios';
import { CustomerAccount, CreateCustomerAccountDTO, UpdateCustomerAccountDTO, ApiResponse, ApiError } from '../types/CustomerAccount';

/**
 * API service for customer account operations
 * Uses Axios for HTTP requests
 */
class CustomerApiService {
  private api: AxiosInstance;

  constructor() {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    
    this.api = axios.create({
      baseURL: `${baseURL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    // Request interceptor for logging
    this.api.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        if (error.response) {
          // Server responded with error status
          return Promise.reject(error.response.data.error);
        } else if (error.request) {
          // Request made but no response received
          return Promise.reject({
            message: 'Network error. Please check your connection.',
            statusCode: 0,
          });
        } else {
          // Something else happened
          return Promise.reject({
            message: error.message || 'An unexpected error occurred',
            statusCode: 500,
          });
        }
      }
    );
  }

  /**
   * Get all customer accounts
   */
  async getAllCustomers(): Promise<CustomerAccount[]> {
    const response = await this.api.get<ApiResponse<CustomerAccount[]>>('/customers');
    return response.data.data;
  }

  /**
   * Get a single customer account by ID
   */
  async getCustomerById(id: string): Promise<CustomerAccount> {
    const response = await this.api.get<ApiResponse<CustomerAccount>>(`/customers/${id}`);
    return response.data.data;
  }

  /**
   * Create a new customer account
   */
  async createCustomer(data: CreateCustomerAccountDTO): Promise<CustomerAccount> {
    const response = await this.api.post<ApiResponse<CustomerAccount>>('/customers', data);
    return response.data.data;
  }

  /**
   * Update an existing customer account
   */
  async updateCustomer(id: string, data: UpdateCustomerAccountDTO): Promise<CustomerAccount> {
    const response = await this.api.put<ApiResponse<CustomerAccount>>(`/customers/${id}`, data);
    return response.data.data;
  }

  /**
   * Delete a customer account
   */
  async deleteCustomer(id: string): Promise<void> {
    await this.api.delete(`/customers/${id}`);
  }
}

export const customerApiService = new CustomerApiService();

