// src/pages/categories/CategoryForm.js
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

const CategoryForm = ({ match, history }) => {
  const { id } = match.params;
  const isEdit = !!id;

  const [category, setCategory] = useState({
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

  useEffect(() => {
    if (isEdit) {
      const fetchCategory = async () => {
        setLoading(true);
        try {
          const response = await fetch(`http://localhost:8080/api/categories/${id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
          });
          if (!response.ok) throw new Error('Không thể tải danh mục');
          const data = await response.json();
          setCategory({
            name: data.name || '',
            imageUrl: data.imageUrl || '',
          });
          setPreview(data.imageUrl || '');
        } catch (err) {
          showMessage('Lỗi khi tải thông tin danh mục!', 'error');
        } finally {
          setLoading(false);
        }
      };
      fetchCategory();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCategory(prev => ({ ...prev, [name]: value }));
    if (name === 'imageUrl') {
      setPreview(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category.name.trim()) {
      showMessage('Vui lòng nhập tên danh mục!', 'error');
      return;
    }
    if (!category.imageUrl.trim()) {
      showMessage('Vui lòng nhập URL hình ảnh!', 'error');
      return;
    }

    const url = isEdit ? `/api/categorie/${id}` : `/api/categorie`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(`http://localhost:8080${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
        },
        body: JSON.stringify({
          name: category.name.trim(),
          imageUrl: category.imageUrl.trim(),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Lưu thất bại');
      }

      showMessage(isEdit ? 'Cập nhật danh mục thành công!' : 'Thêm danh mục thành công!');
      setTimeout(() => history.push('/categories'), 1500);
    } catch (err) {
      showMessage(err.message || 'Lỗi khi lưu danh mục!', 'error');
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom color="primary" align="center">
        {isEdit ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới'}
      </Typography>

      <Paper elevation={8} sx={{ p: { xs: 4, md: 6 }, borderRadius: 4 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" my={8}>
            <CircularProgress size={70} thickness={5} />
          </Box>
        ) : (
          <>
            {/* Preview hình ảnh danh mục */}
            {preview && (
              <Box sx={{ mb: 5, textAlign: 'center' }}>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  Xem trước hình ảnh danh mục
                </Typography>
                <Avatar
                  src={preview}
                  alt="Category preview"
                  onError={() => setPreview('')}
                  sx={{
                    width: { xs: 160, sm: 220 },
                    height: { xs: 160, sm: 220 },
                    mx: 'auto',
                    borderRadius: 3,
                    boxShadow: 6,
                    bgcolor: 'grey.100',
                  }}
                  variant="rounded"
                  imgProps={{ style: { objectFit: 'cover' } }}
                />
              </Box>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Tên Danh Mục"
                name="name"
                value={category.name}
                onChange={handleChange}
                required
                variant="outlined"
                placeholder="Ví dụ: Điện thoại, Laptop, Phụ kiện..."
                helperText="Tên danh mục sẽ hiển thị trên menu chính"
                sx={{ mb: 4 }}
              />

              <TextField
                fullWidth
                label="URL Hình Ảnh Danh Mục"
                name="imageUrl"
                value={category.imageUrl}
                onChange={handleChange}
                required
                variant="outlined"
                placeholder="https://example.com/category.jpg"
                helperText="Dán link ảnh đại diện danh mục (khuyến nghị hình vuông)"
                sx={{ mb: 5 }}
              />

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => history.push('/categories')}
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
                  {isEdit ? 'Cập Nhật' : 'Thêm Danh Mục'}
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Paper>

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
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
      
    </Box>
  );
};

export default withRouter(CategoryForm);