// src/pages/brands/BrandForm.js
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
  Avatar,
} from '@mui/material';
import { withRouter } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';

const BrandForm = ({ match, history }) => {
  const { id } = match.params;
  const isEdit = !!id;

  const [brand, setBrand] = useState({
    name: '',
    imageUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState('');

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Load brand khi sửa
  useEffect(() => {
    if (isEdit) {
      const fetchBrand = async () => {
        setLoading(true);
        try {
          const response = await fetch(`http://localhost:8080/api/brands/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
            },
          });
          if (!response.ok) throw new Error('Không thể tải thương hiệu');
          const data = await response.json();
          setBrand({
            name: data.name || '',
            imageUrl: data.imageUrl || '',
          });
          setPreview(data.imageUrl || '');
        } catch (err) {
          showMessage('Lỗi khi tải thông tin thương hiệu!', 'error');
        } finally {
          setLoading(false);
        }
      };
      fetchBrand();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBrand(prev => ({ ...prev, [name]: value }));
    if (name === 'imageUrl') {
      setPreview(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!brand.name.trim()) {
      showMessage('Vui lòng nhập tên thương hiệu!', 'error');
      return;
    }

    const url = isEdit ? `/api/brand/${id}` : `/api/brand`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(`http://localhost:8080${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
        },
        body: JSON.stringify({
          name: brand.name.trim(),
          imageUrl: brand.imageUrl.trim(),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Lưu thất bại');
      }

      showMessage(isEdit ? 'Cập nhật thương hiệu thành công!' : 'Thêm thương hiệu thành công!');
      setTimeout(() => history.push('/brands'), 1500);
    } catch (err) {
      showMessage(err.message || 'Lỗi khi lưu thương hiệu!', 'error');
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom color="primary" align="center">
        {isEdit ? 'Sửa Thương Hiệu' : 'Thêm Thương Hiệu Mới'}
      </Typography>

      <Paper elevation={8} sx={{ p: { xs: 4, md: 6 }, borderRadius: 4 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" my={8}>
            <CircularProgress size={70} thickness={5} />
          </Box>
        ) : (
          <>
            {/* Preview Logo */}
            {preview && (
              <Box sx={{ mb: 5, textAlign: 'center' }}>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  Xem trước logo
                </Typography>
                <Avatar
                  src={preview}
                  alt="Brand logo"
                  onError={() => setPreview('')}
                  sx={{
                    width: { xs: 120, sm: 180 },
                    height: { xs: 120, sm: 180 },
                    mx: 'auto',
                    borderRadius: 2,
                    boxShadow: 3,
                    bgcolor: 'grey.100',
                  }}
                  variant="rounded"
                  imgProps={{ style: { objectFit: 'contain' } }}
                />
              </Box>
            )}

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Tên Thương Hiệu"
                name="name"
                value={brand.name}
                onChange={handleChange}
                required
                variant="outlined"
                placeholder="Ví dụ: Apple, Samsung, Nike..."
                helperText="Tên thương hiệu sẽ hiển thị công khai"
                sx={{ mb: 4 }}
                inputProps={{ style: { fontSize: '1.1rem' } }}
              />

              <TextField
                fullWidth
                label="URL Logo Thương Hiệu"
                name="imageUrl"
                value={brand.imageUrl}
                onChange={handleChange}
                variant="outlined"
                placeholder="https://example.com/brand-logo.png"
                helperText="Dán link logo từ Imgur, Cloudinary hoặc hosting khác (khuyến nghị hình vuông)"
                sx={{ mb: 5 }}
              />

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => history.push('/brands')}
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
                  {isEdit ? 'Cập Nhật' : 'Thêm Thương Hiệu'}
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

export default withRouter(BrandForm);