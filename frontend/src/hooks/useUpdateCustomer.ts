import { useState, useCallback } from 'react';
import { customerApiService } from '../services/api';
import { UpdateCustomerAccountDTO, CustomerAccount } from '../types/CustomerAccount';

interface UseUpdateCustomerReturn {
  updateCustomer: (id: string, data: UpdateCustomerAccountDTO) => Promise<CustomerAccount | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to update an existing customer account
 */
export const useUpdateCustomer = (): UseUpdateCustomerReturn => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const updateCustomer = useCallback(async (id: string, data: UpdateCustomerAccountDTO): Promise<CustomerAccount | null> => {
    try {
      setLoading(true);
      setError(null);
      const customer = await customerApiService.updateCustomer(id, data);
      return customer;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateCustomer,
    loading,
    error,
  };
};

