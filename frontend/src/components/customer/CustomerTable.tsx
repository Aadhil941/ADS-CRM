import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Box,
  Typography,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material';
import { CustomerAccount } from '../../types/CustomerAccount';
import { formatDateTable } from './customerUtils';

interface CustomerTableProps {
  customers: CustomerAccount[];
  onEdit: (customer: CustomerAccount) => void;
  onDelete: (id: string) => void;
  onView: (customer: CustomerAccount) => void;
}

/**
 * Customer table component for displaying customer accounts in a table
 */
export const CustomerTable: React.FC<CustomerTableProps> = React.memo(({ customers, onEdit, onDelete, onView }) => {
  if (customers.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No customer accounts found
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} elevation={2}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'primary.light' }}>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Email</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Phone</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Location</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Date Created</TableCell>
            <TableCell sx={{ fontWeight: 'bold', color: 'white' }} align="center">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.account_id} hover>
              <TableCell>
                <Typography variant="body2" fontWeight="medium">
                  {customer.first_name} {customer.last_name}
                </Typography>
              </TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell>{customer.phone_number || <Chip label="N/A" size="small" variant="outlined" />}</TableCell>
              <TableCell>
                {customer.city && customer.state ? (
                  <Typography variant="body2">
                    {customer.city}, {customer.state}
                  </Typography>
                ) : (
                  <Chip label="N/A" size="small" variant="outlined" />
                )}
              </TableCell>
              <TableCell>{formatDateTable(customer.date_created)}</TableCell>
              <TableCell align="center">
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => onView(customer)}
                    aria-label="View customer"
                  >
                    <ViewIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => onEdit(customer)}
                    aria-label="Edit customer"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => onDelete(customer.account_id)}
                    aria-label="Delete customer"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

CustomerTable.displayName = 'CustomerTable';

