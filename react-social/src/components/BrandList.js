// src/pages/brands/BrandList.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Tooltip,
  Fab,
  Paper,
  CircularProgress,
  Snackbar,
  Alert as MuiAlert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Avatar,
} from '@mui/material';
import { Link } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ACCESS_TOKEN } from '../constants';

const BrandList = ({ currentUser }) => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Snackbar & Dialog state
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/brands');
      if (!response.ok) throw new Error('Không thể tải danh sách thương hiệu');
      const data = await response.json();
      setBrands(Array.isArray(data) ? data : []);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách thương hiệu!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const openDeleteConfirm = (id) => {
    setBrandToDelete(id);
    setDeleteDialogOpen(true);
  };

  const closeDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    setBrandToDelete(null);
  };

  const confirmDelete = async () => {
    if (!brandToDelete) return;

    try {
      const response = await fetch(`http://localhost:8080/api/brand/${brandToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa thương hiệu thành công!');
      fetchBrands();
    } catch (err) {
      showMessage('Lỗi khi xóa thương hiệu!', 'error');
    } finally {
      closeDeleteConfirm();
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      {/* Tiêu đề */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          Quản Lý Thương Hiệu
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tổng cộng: {brands.length} thương hiệu
        </Typography>
      </Box>

      {/* Loading */}
      {loading ? (
        <Grid container justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Grid>
      ) : brands.length === 0 ? (
        /* Empty state */
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4, maxWidth: 600, mx: 'auto' }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Chưa có thương hiệu nào
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Hãy thêm thương hiệu đầu tiên để hệ thống hoàn chỉnh hơn!
          </Typography>
          {isAdmin && (
            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/brands/new"
              startIcon={<AddIcon />}
              sx={{ mt: 3, px: 6, py: 1.5 }}
            >
              Thêm Thương Hiệu Đầu Tiên
            </Button>
          )}
        </Paper>
      ) : (
        /* Danh sách thương hiệu dạng grid card */
        <Grid container spacing={4}>
          {brands.map((brand) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={brand.id}>
              <Card
                elevation={8}
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: '0 24px 48px rgba(0,0,0,0.18)',
                  },
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Avatar
                    src={brand.imageUrl}
                    alt={brand.name}
                    sx={{
                      width: 120,
                      height: 120,
                      mb: 3,
                      borderRadius: 2,
                      boxShadow: 4,
                      bgcolor: 'grey.100',
                    }}
                    variant="rounded"
                    imgProps={{ style: { objectFit: 'contain' } }}
                  >
                    {!brand.imageUrl && brand.name.charAt(0).toUpperCase()}
                  </Avatar>

                  <Typography variant="h6" fontWeight="bold" align="center" gutterBottom>
                    {brand.name}
                  </Typography>
                </Box>

                {isAdmin && (
                  <Box
                    sx={{
                      p: 2,
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 2,
                      bgcolor: 'background.paper',
                      borderTop: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Tooltip title="Sửa thương hiệu">
                      <IconButton
                        component={Link}
                        to={`/brands/edit/${brand.id}`}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Xóa thương hiệu">
                      <IconButton
                        color="error"
                        onClick={() => openDeleteConfirm(brand.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* FAB Add Button - chỉ hiện cho Admin */}
      {isAdmin && !loading && brands.length > 0 && (
        <Fab
          color="primary"
          aria-label="add brand"
          component={Link}
          to="/brands/new"
          sx={{
            position: 'fixed',
            bottom: { xs: 20, md: 40 },
            right: { xs: 20, md: 40 },
            width: 64,
            height: 64,
            boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
          }}
        >
          <AddIcon sx={{ fontSize: 32 }} />
        </Fab>
      )}

      {/* Snackbar thông báo */}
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

      {/* Dialog xác nhận xóa */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteConfirm} maxWidth="sm" fullWidth>
        <DialogTitle>Xác nhận xóa thương hiệu</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa thương hiệu này? 
            <strong> Các sản phẩm liên quan có thể bị ảnh hưởng.</strong>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteConfirm} variant="outlined">
            Hủy
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Xóa vĩnh viễn
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BrandList;