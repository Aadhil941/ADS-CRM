import { useState, useEffect } from 'react';
import { customerApiService } from '../services/api';
import { CustomerAccount } from '../types/CustomerAccount';

interface UseCustomerReturn {
  customer: CustomerAccount | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch a single customer account by ID
 */
export const useCustomer = (id: string | null): UseCustomerReturn => {
  const [customer, setCustomer] = useState<CustomerAccount | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomer = async () => {
    if (!id) {
      setCustomer(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await customerApiService.getCustomerById(id);
      setCustomer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch customer');
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  return {
    customer,
    loading,
    error,
    refetch: fetchCustomer,
  };
};

