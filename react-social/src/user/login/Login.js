// src/pages/Login.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  Avatar,
  Link as MuiLink,
  Alert,
} from '@mui/material';
import { Link, Redirect } from 'react-router-dom';
import {
  GOOGLE_AUTH_URL,
  FACEBOOK_AUTH_URL,
  GITHUB_AUTH_URL,
  ACCESS_TOKEN,
} from '../../constants';
import { login } from '../../util/APIUtils';
import googleLogo from '../../img/google-logo.png';
import fbLogo from '../../img/fb-logo.png';
import githubLogo from '../../img/github-logo.png';

const Login = ({ authenticated, onLogin, location }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.error) {
      setError(location.state.error);
      setTimeout(() => setError(''), 5000);
    }
  }, [location]);

  const handleSubmit = (e) => {
    e.preventDefault();
    login({ email, password })
      .then((response) => {
        localStorage.setItem(ACCESS_TOKEN, response.accessToken);
        onLogin?.();
        window.location.href = '/';
      })
      .catch((err) => {
        setError(err?.message || 'Đăng nhập thất bại!');
      });
  };

  if (authenticated) {
    return <Redirect to="/" />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'grey.100',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper elevation={8} sx={{ p: { xs: 3, md: 6 }, maxWidth: 500, width: '100%' }}>
        <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
          Đăng nhập PNTShop
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Social Login */}
        <Box sx={{ mb: 4 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Avatar src={googleLogo} sx={{ width: 24, height: 24 }} />}
            href={GOOGLE_AUTH_URL}
            sx={{ mb: 2, py: 1.5 }}
          >
            Đăng nhập với Google
          </Button>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Avatar src={fbLogo} sx={{ width: 24, height: 24 }} />}
            href={FACEBOOK_AUTH_URL}
            sx={{ mb: 2, py: 1.5 }}
          >
            Đăng nhập với Facebook
          </Button>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Avatar src={githubLogo} sx={{ width: 24, height: 24 }} />}
            href={GITHUB_AUTH_URL}
            sx={{ py: 1.5 }}
          >
            Đăng nhập với Github
          </Button>
        </Box>

        <Divider sx={{ my: 4 }}>
          <Typography color="text.secondary">HOẶC</Typography>
        </Divider>

        {/* Form Login */}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Mật khẩu"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            margin="normal"
            required
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            sx={{ mt: 3, py: 1.5 }}
          >
            Đăng nhập
          </Button>
        </Box>

        <Typography align="center" sx={{ mt: 4 }}>
          Chưa có tài khoản?{' '}
          <MuiLink component={Link} to="/signup" underline="hover">
            <strong>Đăng ký ngay</strong>
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;