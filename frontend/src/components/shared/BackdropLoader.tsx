import React from 'react';
import { Backdrop, CircularProgress, Box, Typography } from '@mui/material';

interface BackdropLoaderProps {
  open: boolean;
  message?: string;
}

/**
 * Full-screen backdrop loader for blocking operations (create/update/delete).
 */
export const BackdropLoader: React.FC<BackdropLoaderProps> = React.memo(({ open, message }) => {
  return (
    <Backdrop
      sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.modal + 1 }}
      open={open}
    >
      <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
        <CircularProgress color="inherit" />
        {message ? (
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {message}
          </Typography>
        ) : null}
      </Box>
    </Backdrop>
  );
});

BackdropLoader.displayName = 'BackdropLoader';


