// src/pages/banners/BannerList.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardMedia,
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
} from '@mui/material';
import { Link } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ACCESS_TOKEN } from '../constants';

const BannerList = ({ currentUser }) => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/banners');
      if (!response.ok) throw new Error('Không thể tải danh sách');
      const data = await response.json();
      setBanners(Array.isArray(data) ? data : []);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách banner!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const openDeleteConfirm = (id) => {
    setBannerToDelete(id);
    setDeleteDialogOpen(true);
  };

  const closeDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    setBannerToDelete(null);
  };

  const confirmDelete = async () => {
    if (!bannerToDelete) return;

    try {
      const response = await fetch(`http://localhost:8080/api/banner/${bannerToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa banner thành công!');
      fetchBanners();
    } catch (err) {
      showMessage('Lỗi khi xóa banner!', 'error');
    } finally {
      closeDeleteConfirm();
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          Quản Lý Banner
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tổng cộng: {banners.length} banner
        </Typography>
      </Box>

      {loading ? (
        <Grid container justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Grid>
      ) : banners.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4, maxWidth: 600, mx: 'auto' }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Chưa có banner nào
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Hãy thêm banner đầu tiên để làm nổi bật trang chủ!
          </Typography>
          {isAdmin && (
            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/banners/new"
              startIcon={<AddIcon />}
              sx={{ mt: 2, px: 6, py: 1.5 }}
            >
              Thêm Banner Đầu Tiên
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {banners.map((banner) => (
            <Grid item xs={12} sm={6} md={4} key={banner.id}>
              <Card
                elevation={6}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: '0 24px 48px rgba(0,0,0,0.18)',
                  },
                }}
              >
                <CardMedia
                  component="img"
                  image={banner.image || '/placeholder-banner.jpg'}
                  alt="Banner"
                  sx={{
                    height: { xs: 180, sm: 220 },
                    objectFit: 'cover',
                  }}
                />
                {isAdmin && (
                  <Box
                    sx={{
                      p: 2,
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 1,
                      bgcolor: 'background.paper',
                    }}
                  >
                    <Tooltip title="Sửa">
                      <IconButton
                        component={Link}
                        to={`/banners/edit/${banner.id}`}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                      <IconButton
                        color="error"
                        onClick={() => openDeleteConfirm(banner.id)}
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

      {/* FAB Add Button */}
      {isAdmin && !loading && banners.length > 0 && (
        <Fab
          color="primary"
          aria-label="add"
          component={Link}
          to="/banners/new"
          sx={{
            position: 'fixed',
            bottom: { xs: 20, md: 40 },
            right: { xs: 20, md: 40 },
            width: 64,
            height: 64,
          }}
        >
          <AddIcon sx={{ fontSize: 32 }} />
        </Fab>
      )}

      {/* Snackbar */}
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

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteConfirm}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa banner này? Hành động này <strong>không thể hoàn tác</strong>.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteConfirm}>Hủy</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BannerList;