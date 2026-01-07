import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

const NotFound = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80vh',
        textAlign: 'center',
        px: 3,
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 120, color: 'error.main', mb: 3 }} />
      <Typography variant="h1" fontWeight="bold" color="error.main" gutterBottom>
        404
      </Typography>
      <Typography variant="h5" color="text.secondary" gutterBottom>
        Không tìm thấy trang bạn đang tìm kiếm
      </Typography>
      <Button
        component={Link}
        to="/"
        variant="contained"
        size="large"
        sx={{ mt: 4, px: 5 }}
      >
        Quay lại trang chủ
      </Button>
    </Box>
  );
};

export default NotFound;