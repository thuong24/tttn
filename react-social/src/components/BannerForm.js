// src/pages/banners/BannerForm.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Card,
  CardMedia,
  Snackbar,
  Alert as MuiAlert,
} from '@mui/material';
import { withRouter } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';

const BannerForm = ({ match, history }) => {
  const { id } = match.params;
  const isEdit = !!id;

  const [banner, setBanner] = useState({ image: '' });
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState('');

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success', // 'success' | 'error'
  });

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Load banner khi sửa
  useEffect(() => {
    if (isEdit) {
      const fetchBanner = async () => {
        setLoading(true);
        try {
          const response = await fetch(`http://localhost:8080/api/banners/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
            },
          });
          if (!response.ok) throw new Error('Không thể tải banner');
          const data = await response.json();
          setBanner({ image: data.image || '' });
          setPreview(data.image || '');
        } catch (err) {
          showMessage('Lỗi khi tải thông tin banner!', 'error');
        } finally {
          setLoading(false);
        }
      };
      fetchBanner();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const value = e.target.value;
    setBanner({ image: value });
    setPreview(value); // Preview ngay lập tức
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!banner.image.trim()) {
      showMessage('Vui lòng nhập URL hình ảnh hợp lệ!', 'error');
      return;
    }

    const url = isEdit ? `/api/banner/${id}` : `/api/banner`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(`http://localhost:8080${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
        },
        body: JSON.stringify({ image: banner.image }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Lưu banner thất bại');
      }

      showMessage(isEdit ? 'Cập nhật banner thành công!' : 'Thêm banner thành công!');
      setTimeout(() => history.push('/banners'), 1500);
    } catch (err) {
      showMessage(err.message || 'Lỗi khi lưu banner!', 'error');
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom color="primary" align="center">
        {isEdit ? 'Sửa Banner' : 'Thêm Banner Mới'}
      </Typography>

      <Paper elevation={8} sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, bgcolor: 'background.paper' }}>
        {loading ? (
          <Box display="flex" justifyContent="center" my={8}>
            <CircularProgress size={70} thickness={5} />
          </Box>
        ) : (
          <>
            {/* Preview hình ảnh */}
            {preview && (
              <Box sx={{ mb: 5, textAlign: 'center' }}>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  Xem trước
                </Typography>
                <Card elevation={4} sx={{ maxWidth: 800, mx: 'auto' }}>
                  <CardMedia
                    component="img"
                    image={preview}
                    alt="Preview banner"
                    onError={() => setPreview('')} // Ẩn nếu URL lỗi
                    sx={{
                      height: { xs: 200, sm: 300, md: 400 },
                      objectFit: 'contain',
                      bgcolor: 'grey.100',
                      borderRadius: 2,
                    }}
                  />
                </Card>
              </Box>
            )}

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="URL Hình Ảnh Banner"
                name="image"
                value={banner.image}
                onChange={handleChange}
                placeholder="https://example.com/banner.jpg"
                required
                variant="outlined"
                helperText="Dán link ảnh từ Imgur, Cloudinary, hoặc hosting bất kỳ"
                sx={{ mb: 4 }}
                InputProps={{
                  sx: { fontSize: '1.1rem' },
                }}
              />

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => history.push('/banners')}
                  sx={{ px: 4 }}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  sx={{ px: 6, py: 1.5, fontSize: '1.1rem' }}
                >
                  {isEdit ? 'Cập Nhật' : 'Thêm Banner'}
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Paper>

      {/* Snackbar thông báo MUI */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <MuiAlert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          elevation={6}
          sx={{ width: '100%', fontSize: '1rem' }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default withRouter(BannerForm);