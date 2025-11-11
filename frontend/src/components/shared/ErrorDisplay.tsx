import React from 'react';
import { Alert, AlertTitle, Box } from '@mui/material';

interface ErrorDisplayProps {
  message: string;
  title?: string;
}

/**
 * Shared component for error display
 */
export const ErrorDisplay: React.FC<ErrorDisplayProps> = React.memo(({ message, title = 'Error' }) => {
  return (
    <Box sx={{ width: '100%', mt: 2 }}>
      <Alert severity="error">
        <AlertTitle>{title}</AlertTitle>
        {message}
      </Alert>
    </Box>
  );
});

ErrorDisplay.displayName = 'ErrorDisplay';

