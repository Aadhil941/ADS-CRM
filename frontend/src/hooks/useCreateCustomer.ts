import { useState, useCallback } from 'react';
import { customerApiService } from '../services/api';
import { CreateCustomerAccountDTO, CustomerAccount } from '../types/CustomerAccount';

interface UseCreateCustomerReturn {
  createCustomer: (data: CreateCustomerAccountDTO) => Promise<CustomerAccount | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to create a new customer account
 */
export const useCreateCustomer = (): UseCreateCustomerReturn => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createCustomer = useCallback(async (data: CreateCustomerAccountDTO): Promise<CustomerAccount | null> => {
    try {
      setLoading(true);
      setError(null);
      const customer = await customerApiService.createCustomer(data);
      return customer;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createCustomer,
    loading,
    error,
  };
};

