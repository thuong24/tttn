// src/pages/products/ProductList.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  Chip,
  Stack,
  Tooltip,
  IconButton,
  Snackbar,
  Alert as MuiAlert,
  Fab,
  Grid,
} from '@mui/material';
import { Link } from 'react-router-dom';
import SyncIcon from '@mui/icons-material/Sync';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DiscountIcon from '@mui/icons-material/Discount';
import { ACCESS_TOKEN } from '../constants';

const ProductList = ({ currentUser }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncLoading, setSyncLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Discount dialog
  const [openDiscountDialog, setOpenDiscountDialog] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [discountPercentage, setDiscountPercentage] = useState('');

  // Snackbar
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

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  const fetchProducts = async (currentPage = 1) => {
    setLoading(true);
    const limit = 10;
    const skip = (currentPage - 1) * limit;

    try {
      const response = await fetch(
        `http://localhost:8080/api/products?limit=${limit}&skip=${skip}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
        }
      );
      if (!response.ok) throw new Error('Không thể tải danh sách');
      const data = await response.json();
      setProducts(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách sản phẩm!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  const handleDelete = async (productId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;

    try {
      const response = await fetch(`http://localhost:8080/api/product/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa sản phẩm thành công!');
      if (products.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchProducts(page);
      }
    } catch (err) {
      showMessage('Lỗi khi xóa sản phẩm!', 'error');
    }
  };

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/sync/products', {
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Đồng bộ thất bại');
      const result = await response.text();
      showMessage(result || 'Đồng bộ sản phẩm với Elasticsearch thành công!');
      fetchProducts(page);
    } catch (err) {
      showMessage(err.message || 'Lỗi khi đồng bộ!', 'error');
    } finally {
      setSyncLoading(false);
    }
  };

  const handleOpenDiscountDialog = (productId) => {
    setSelectedProductId(productId);
    setDiscountPercentage('');
    setOpenDiscountDialog(true);
  };

  const handleCloseDiscountDialog = () => {
    setOpenDiscountDialog(false);
    setSelectedProductId(null);
    setDiscountPercentage('');
  };

  const handleApplyDiscount = async () => {
    const percentage = parseFloat(discountPercentage);
    if (isNaN(percentage) || percentage < 0 || percentage > 50) {
      showMessage('Phần trăm giảm giá phải từ 0 đến 50!', 'error');
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/product/${selectedProductId}/discount`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
          },
          body: JSON.stringify({ discountPercentage: percentage }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Áp dụng giảm giá thất bại');
      }

      showMessage('Áp dụng giảm giá thành công!');
      fetchProducts(page);
      handleCloseDiscountDialog();
    } catch (err) {
      showMessage(err.message || 'Lỗi khi áp dụng giảm giá!', 'error');
    }
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      {/* Header */}
      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
          Quản Lý Sản Phẩm
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Tổng cộng: {products.length} sản phẩm (trang {page}/{totalPages || 1})
        </Typography>
      </Box>

      {/* Action Buttons */}
      {isAdmin && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4 }}>
          <Button
            variant="contained"
            size="large"
            component={Link}
            to="/products/new"
            startIcon={<AddIcon />}
            sx={{ px: 4 }}
          >
            Thêm Sản Phẩm
          </Button>

          <Button
            variant="contained"
            color="secondary"
            size="large"
            onClick={handleSync}
            disabled={syncLoading}
            startIcon={syncLoading ? <CircularProgress size={20} /> : <SyncIcon />}
            sx={{ px: 4 }}
          >
            {syncLoading ? 'Đang đồng bộ...' : 'Đồng bộ với Elasticsearch'}
          </Button>
        </Stack>
      )}

      {/* Loading */}
      {loading ? (
        <Grid container justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Grid>
      ) : products.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Chưa có sản phẩm nào
          </Typography>
          {isAdmin && (
            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/products/new"
              startIcon={<AddIcon />}
              sx={{ mt: 3 }}
            >
              Thêm sản phẩm đầu tiên
            </Button>
          )}
        </Paper>
      ) : (
        <>
          {/* Bảng sản phẩm */}
          <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 4, overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.main' }}>
                  {[
                    'Ảnh',
                    'Tên sản phẩm',
                    'Giá gốc',
                    'Giá bán',
                    '% Giảm',
                    'Giá nhập',
                    'Tồn kho',
                    'Hành động',
                  ].map((header) => (
                    <TableCell key={header} sx={{ color: 'white', fontWeight: 'bold' }}>
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product, index) => (
                  <TableRow
                    key={product.id}
                    hover
                    sx={{ bgcolor: index % 2 === 0 ? 'grey.50' : 'white' }}
                  >
                    <TableCell>
                      <Avatar
                        src={product.thumbnail}
                        alt={product.title}
                        variant="rounded"
                        sx={{
                          width: 100,
                          height: 120,
                          objectFit: 'cover',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" fontWeight="medium">
                        {product.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {product.description?.substring(0, 100)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {product.originalPrice ? (
                        <Typography>{product.originalPrice.toLocaleString()} ₫</Typography>
                      ) : (
                        <Chip label="N/A" size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold" color="error.main">
                        {product.price.toLocaleString()} ₫
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${product.discountPercentage}%`}
                        color={product.discountPercentage > 0 ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {product.importPrice ? (
                        <Typography>{product.importPrice.toLocaleString()} ₫</Typography>
                      ) : (
                        <Chip label="N/A" size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={product.stock}
                        color={product.stock > 0 ? 'primary' : 'error'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      {isAdmin && (
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Sửa sản phẩm">
                            <IconButton component={Link} to={`/products/edit/${product.id}`} color="primary">
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Xóa sản phẩm">
                            <IconButton color="error" onClick={() => handleDelete(product.id)}>
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Áp dụng giảm giá">
                            <IconButton color="success" onClick={() => handleOpenDiscountDialog(product.id)}>
                              <DiscountIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}

      {/* Dialog áp dụng giảm giá */}
      <Dialog open={openDiscountDialog} onClose={handleCloseDiscountDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Áp dụng giảm giá cho sản phẩm</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Phần trăm giảm giá (%)"
            type="number"
            value={discountPercentage}
            onChange={(e) => setDiscountPercentage(e.target.value)}
            inputProps={{ min: 0, max: 50, step: 1 }}
            helperText="Nhập từ 0 đến 50. Giá bán sẽ được cập nhật tự động."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDiscountDialog}>Hủy</Button>
          <Button onClick={handleApplyDiscount} variant="contained" color="primary">
            Áp dụng
          </Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  );
};

export default ProductList;