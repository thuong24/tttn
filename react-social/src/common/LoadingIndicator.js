import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingIndicator = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50vh',
        gap: 2,
      }}
    >
      <CircularProgress size={60} thickness={5} />
      <Typography variant="h6" color="text.secondary">
        Đang tải...
      </Typography>
    </Box>
  );
};

export default LoadingIndicator;