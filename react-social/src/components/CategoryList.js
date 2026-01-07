// src/pages/categories/CategoryList.js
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

const CategoryList = ({ currentUser }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/categories');
      if (!response.ok) throw new Error('Không thể tải danh sách');
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách danh mục!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openDeleteConfirm = (id) => {
    setCategoryToDelete(id);
    setDeleteDialogOpen(true);
  };

  const closeDeleteConfirm = () => {
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      const response = await fetch(`http://localhost:8080/api/categorie/${categoryToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa danh mục thành công!');
      fetchCategories();
    } catch (err) {
      showMessage('Lỗi khi xóa danh mục!', 'error');
    } finally {
      closeDeleteConfirm();
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          Quản Lý Danh Mục
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tổng cộng: {categories.length} danh mục
        </Typography>
      </Box>

      {loading ? (
        <Grid container justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Grid>
      ) : categories.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4, maxWidth: 600, mx: 'auto' }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Chưa có danh mục nào
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Hãy thêm danh mục đầu tiên để tổ chức sản phẩm tốt hơn!
          </Typography>
          {isAdmin && (
            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/categories/new"
              startIcon={<AddIcon />}
              sx={{ mt: 3, px: 6, py: 1.5 }}
            >
              Thêm Danh Mục Đầu Tiên
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {categories.map((category) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={category.id}>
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
                    src={category.imageUrl}
                    alt={category.name}
                    sx={{
                      width: 140,
                      height: 140,
                      mb: 3,
                      borderRadius: 3,
                      boxShadow: 4,
                      bgcolor: 'grey.100',
                    }}
                    variant="rounded"
                    imgProps={{ style: { objectFit: 'cover' } }}
                  >
                    {!category.imageUrl && category.name.charAt(0).toUpperCase()}
                  </Avatar>

                  <Typography variant="h6" fontWeight="bold" align="center">
                    {category.name}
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
                    <Tooltip title="Sửa danh mục">
                      <IconButton
                        component={Link}
                        to={`/categories/edit/${category.id}`}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa danh mục">
                      <IconButton
                        color="error"
                        onClick={() => openDeleteConfirm(category.id)}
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
      {isAdmin && !loading && categories.length > 0 && (
        <Fab
          color="primary"
          aria-label="add category"
          component={Link}
          to="/categories/new"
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
            Bạn có chắc chắn muốn xóa danh mục này? 
            <strong> Các sản phẩm thuộc danh mục này có thể bị ảnh hưởng.</strong>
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

export default CategoryList;