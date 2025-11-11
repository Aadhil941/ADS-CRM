import React, { useCallback, useMemo, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  TextField,
  Grid,
} from '@mui/material';
import { useCreateCustomer, useUpdateCustomer } from '../../hooks';
import { CustomerAccountFormData, customerAccountSchema } from '../../utils/validation';
import { CustomerAccount } from '../../types/CustomerAccount';
import { BackdropLoader } from '../shared';

interface CustomerFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  customer?: CustomerAccount | null;
}

/**
 * Customer form modal component (Create/Edit)
 * Combines form state management, validation, and form UI
 */
export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  open,
  onClose,
  onSuccess,
  customer,
}) => {
  const [submittingImmediate, setSubmittingImmediate] = useState(false);
  const isEditMode = !!customer;
  const { createCustomer, loading: createLoading } = useCreateCustomer();
  const { updateCustomer, loading: updateLoading } = useUpdateCustomer();
  const loading = createLoading || updateLoading;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    trigger,
  } = useForm<CustomerAccountFormData>({
    resolver: zodResolver(customerAccountSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    criteriaMode: 'all',
    defaultValues: useMemo(() => {
      if (customer) {
        return {
          first_name: customer.first_name,
          last_name: customer.last_name,
          email: customer.email,
          phone_number: customer.phone_number || '',
          address: customer.address || '',
          city: customer.city || '',
          state: customer.state || '',
          country: customer.country || '',
        };
      }
      return {
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        address: '',
        city: '',
        state: '',
        country: '',
      };
    }, [customer]),
  });

  // Reset form when dialog opens/closes or customer changes
  useEffect(() => {
    if (open) {
      if (customer) {
        reset(
          {
            first_name: customer.first_name,
            last_name: customer.last_name,
            email: customer.email,
            phone_number: customer.phone_number || '',
            address: customer.address || '',
            city: customer.city || '',
            state: customer.state || '',
            country: customer.country || '',
          },
          {
            keepErrors: false,
            keepDirty: false,
            keepIsSubmitted: false,
            keepTouched: false,
            keepIsValid: false,
            keepSubmitCount: false,
          }
        );
      } else {
        reset(
          {
            first_name: '',
            last_name: '',
            email: '',
            phone_number: '',
            address: '',
            city: '',
            state: '',
            country: '',
          },
          {
            keepErrors: false,
            keepDirty: false,
            keepIsSubmitted: false,
            keepTouched: false,
            keepIsValid: false,
            keepSubmitCount: false,
          }
        );
      }
    } else {
      // Clear form when dialog closes
      reset(
        {
          first_name: '',
          last_name: '',
          email: '',
          phone_number: '',
          address: '',
          city: '',
          state: '',
          country: '',
        },
        {
          keepErrors: false,
          keepDirty: false,
          keepIsSubmitted: false,
          keepTouched: false,
          keepIsValid: false,
          keepSubmitCount: false,
        }
      );
    }
  }, [open, customer, reset]);

  const onSubmit = useCallback(
    async (data: CustomerAccountFormData) => {
      try {
        if (isEditMode && customer) {
          const result = await updateCustomer(customer.account_id, data);
          if (result) {
            toast.success('Customer account updated successfully');
            reset();
            onSuccess();
            onClose();
          } else {
            toast.error('Failed to update customer account');
          }
        } else {
          const result = await createCustomer(data);
          if (result) {
            toast.success('Customer account created successfully');
            reset();
            onSuccess();
            onClose();
          } else {
            toast.error('Failed to create customer account');
          }
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'An error occurred');
      } finally {
        setSubmittingImmediate(false);
      }
    },
    [isEditMode, customer, createCustomer, updateCustomer, onSuccess, onClose, reset]
  );

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <BackdropLoader open={loading || isSubmitting || submittingImmediate} message={isEditMode ? 'Updating customer...' : 'Creating customer...'} />
      <DialogTitle>
        <Typography variant="h6" component="div">
          {isEditMode ? 'Edit Customer Account' : 'Create New Customer Account'}
        </Typography>
      </DialogTitle>
      <Divider />
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          <Box component="div" sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  {...register('first_name', { onBlur: () => trigger('first_name') })}
                  label="First Name"
                  fullWidth
                  required
                  error={!!errors.first_name}
                  helperText={errors.first_name?.message || ' '}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  {...register('last_name', { onBlur: () => trigger('last_name') })}
                  label="Last Name"
                  fullWidth
                  required
                  error={!!errors.last_name}
                  helperText={errors.last_name?.message || ' '}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  {...register('email', { onBlur: () => trigger('email') })}
                  label="Email"
                  type="email"
                  fullWidth
                  required
                  error={!!errors.email}
                  helperText={errors.email?.message || ' '}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  {...register('phone_number')}
                  label="Phone Number"
                  fullWidth
                  error={!!errors.phone_number}
                  helperText={errors.phone_number?.message}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  {...register('address')}
                  label="Address"
                  fullWidth
                  multiline
                  rows={2}
                  error={!!errors.address}
                  helperText={errors.address?.message}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  {...register('city')}
                  label="City"
                  fullWidth
                  error={!!errors.city}
                  helperText={errors.city?.message}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  {...register('state')}
                  label="State"
                  fullWidth
                  error={!!errors.state}
                  helperText={errors.state?.message}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  {...register('country')}
                  label="Country"
                  fullWidth
                  error={!!errors.country}
                  helperText={errors.country?.message}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || isSubmitting}
            onClick={() => setSubmittingImmediate(true)}
          >
            {loading || isSubmitting || submittingImmediate ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

