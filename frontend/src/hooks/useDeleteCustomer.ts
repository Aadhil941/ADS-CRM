import { useState, useCallback } from 'react';
import { customerApiService } from '../services/api';

interface UseDeleteCustomerReturn {
  deleteCustomer: (id: string) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to delete a customer account
 */
export const useDeleteCustomer = (): UseDeleteCustomerReturn => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const deleteCustomer = useCallback(async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await customerApiService.deleteCustomer(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    deleteCustomer,
    loading,
    error,
  };
};

