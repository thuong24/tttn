import React from 'react';
import { Box, Paper, Typography, Avatar } from '@mui/material';

const Profile = ({ currentUser }) => {
  return (
    <Box sx={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
      <Paper elevation={6} sx={{ p: 6, textAlign: 'center', maxWidth: 500 }}>
        <Avatar
          src={currentUser?.imageUrl}
          sx={{
            width: 120,
            height: 120,
            mx: 'auto',
            mb: 3,
            fontSize: 60,
            bgcolor: 'primary.main',
          }}
        >
          {!currentUser?.imageUrl && currentUser?.name?.[0]?.toUpperCase()}
        </Avatar>

        <Typography variant="h4" fontWeight="bold" gutterBottom>
          {currentUser?.name || 'Người dùng'}
        </Typography>

        <Typography variant="h6" color="text.secondary">
          {currentUser?.email}
        </Typography>

        {currentUser?.roles && (
          <Typography variant="body1" sx={{ mt: 2, color: 'success.main', fontWeight: 'bold' }}>
            Vai trò: {currentUser.roles.join(', ')}
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default Profile;