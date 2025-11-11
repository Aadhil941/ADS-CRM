import React, { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { CustomerTable } from './CustomerTable';
import { CustomerFormModal } from './CustomerFormModal';
import { CustomerViewModal } from './CustomerViewModal';
import { LoadingSpinner, ErrorDisplay, BackdropLoader } from '../shared';
import { useCustomers, useDeleteCustomer } from '../../hooks';
import { CustomerAccount } from '../../types/CustomerAccount';

/**
 * Customer list component
 * Manages customer list state, CRUD operations, and modal states
 */
export const CustomerList: React.FC = () => {
  const { customers, loading, error, refetch } = useCustomers();
  const { deleteCustomer, loading: deleteLoading } = useDeleteCustomer();
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerAccount | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<CustomerAccount | null>(null);

  const handleAddClick = useCallback(() => {
    setEditingCustomer(null);
    setFormModalOpen(true);
  }, []);

  const handleEdit = useCallback((customer: CustomerAccount) => {
    setEditingCustomer(customer);
    setFormModalOpen(true);
  }, []);

  const handleView = useCallback((customer: CustomerAccount) => {
    setSelectedCustomer(customer);
    setViewModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      const customer = customers.find((c) => c.account_id === id);
      confirmAlert({
        title: 'Confirm Delete',
        message: `Are you sure you want to delete ${customer?.first_name} ${customer?.last_name}'s account? This action cannot be undone.`,
        buttons: [
          {
            label: 'Cancel',
            onClick: () => {},
          },
          {
            label: 'Delete',
            onClick: async () => {
              const success = await deleteCustomer(id);
              if (success) {
                toast.success('Customer account deleted successfully');
                refetch();
              } else {
                toast.error('Failed to delete customer account');
              }
            },
          },
        ],
      });
    },
    [customers, deleteCustomer, refetch]
  );

  const handleFormSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleFormClose = useCallback(() => {
    setFormModalOpen(false);
    setEditingCustomer(null);
  }, []);

  const handleViewClose = useCallback(() => {
    setViewModalOpen(false);
    setSelectedCustomer(null);
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <BackdropLoader open={deleteLoading} message="Deleting customer..." />
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Customer Account Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddClick}
            sx={{ minWidth: 180 }}
          >
            Add New Account
          </Button>
        </Box>

        {error ? (
          <ErrorDisplay message={error} />
        ) : loading ? (
          <LoadingSpinner message="Loading customer accounts..." />
        ) : (
          <CustomerTable
            customers={customers}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
          />
        )}
      </Paper>

      <CustomerFormModal
        open={formModalOpen}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        customer={editingCustomer}
      />

      <CustomerViewModal open={viewModalOpen} customer={selectedCustomer} onClose={handleViewClose} />
    </Container>
  );
};

