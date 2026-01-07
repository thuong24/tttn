import React, { useState } from 'react';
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
} from '../../constants';
import { signup } from '../../util/APIUtils';
import googleLogo from '../../img/google-logo.png';
import fbLogo from '../../img/fb-logo.png';
import githubLogo from '../../img/github-logo.png';

const Signup = ({ authenticated }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    signup({ name, email, password })
      .then(() => {
        setSuccess(true);
        setError('');
      })
      .catch((err) => {
        setError(err?.message || 'Đăng ký thất bại!');
      });
  };

  if (authenticated) return <Redirect to="/" />;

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
          Đăng ký PNTShop
        </Typography>

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.
          </Alert>
        )}
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {/* Social Signup */}
        <Box sx={{ mb: 4 }}>
          <Button fullWidth variant="outlined" startIcon={<Avatar src={googleLogo} />} href={GOOGLE_AUTH_URL} sx={{ mb: 2, py: 1.5 }}>
            Đăng ký với Google
          </Button>
          <Button fullWidth variant="outlined" startIcon={<Avatar src={fbLogo} />} href={FACEBOOK_AUTH_URL} sx={{ mb: 2, py: 1.5 }}>
            Đăng ký với Facebook
          </Button>
          <Button fullWidth variant="outlined" startIcon={<Avatar src={githubLogo} />} href={GITHUB_AUTH_URL} sx={{ py: 1.5 }}>
            Đăng ký với Github
          </Button>
        </Box>

        <Divider sx={{ my: 4 }}>
          <Typography color="text.secondary">HOẶC</Typography>
        </Divider>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField fullWidth label="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} margin="normal" required />
          <TextField fullWidth label="Mật khẩu" type="password" value={password} onChange={(e) => setPassword(e.target.value)} margin="normal" required />
          <Button fullWidth type="submit" variant="contained" size="large" sx={{ mt: 3, py: 1.5 }}>
            Đăng ký
          </Button>
        </Box>

        <Typography align="center" sx={{ mt: 4 }}>
          Đã có tài khoản?{' '}
          <MuiLink component={Link} to="/login" underline="hover">
            <strong>Đăng nhập</strong>
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Signup;