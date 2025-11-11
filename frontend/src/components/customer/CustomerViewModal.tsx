import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  Chip,
} from '@mui/material';
import { CustomerAccount } from '../../types/CustomerAccount';
import { formatDateDetailed } from './customerUtils';

interface CustomerViewModalProps {
  open: boolean;
  customer: CustomerAccount | null;
  onClose: () => void;
}

/**
 * Customer view modal component for displaying customer details
 */
export const CustomerViewModal: React.FC<CustomerViewModalProps> = React.memo(({ open, customer, onClose }) => {
  if (!customer) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" component="div">
          Customer Account Details
        </Typography>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Account ID
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {customer.account_id}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Full Name
            </Typography>
            <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 'medium' }}>
              {customer.first_name} {customer.last_name}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {customer.email}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Phone Number
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {customer.phone_number || <Chip label="Not provided" size="small" variant="outlined" />}
            </Typography>
          </Box>
          {(customer.address || customer.city || customer.state || customer.country) && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                Address
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {customer.address && <>{customer.address}<br /></>}
                {customer.city && customer.state && <>{customer.city}, {customer.state}<br /></>}
                {customer.country && <>{customer.country}</>}
              </Typography>
            </Box>
          )}
          <Box>
            <Typography variant="caption" color="text.secondary">
              Date Created
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {formatDateDetailed(customer.date_created)}
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
});

CustomerViewModal.displayName = 'CustomerViewModal';

