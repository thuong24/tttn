// src/pages/coupons/CouponList.js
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
  TextField,
  CircularProgress,
  Snackbar,
  Alert as MuiAlert,
  Card,
  CardContent,
  Grid,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import { ACCESS_TOKEN } from '../constants';

const CouponList = ({ currentUser }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userIdToDelete, setUserIdToDelete] = useState('');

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

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  if (!isAdmin) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          Bạn không có quyền truy cập trang này. Vui lòng đăng nhập với tài khoản admin.
        </Typography>
      </Box>
    );
  }

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/coupons', {
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Không thể tải danh sách mã giảm giá');
      const data = await response.json();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách mã giảm giá!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const deleteAutoCoupons = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/test/delete-auto-coupons', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa tất cả mã giảm giá tự động thành công!');
      fetchCoupons();
    } catch (err) {
      showMessage('Lỗi khi xóa mã giảm giá tự động!', 'error');
    }
  };

  const deleteAllUserSpecificCoupons = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/user-specific', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa tất cả mã giảm giá UserSpecific thành công!');
      fetchCoupons();
    } catch (err) {
      showMessage('Lỗi khi xóa tất cả mã UserSpecific!', 'error');
    }
  };

  const deleteUserSpecificCoupons = async () => {
    const userId = Number(userIdToDelete);
    if (!userId || isNaN(userId)) {
      showMessage('Vui lòng nhập User ID hợp lệ!', 'error');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8080/api/coupons/user-specific/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage(`Xóa mã giảm giá của User ID ${userId} thành công!`);
      setUserIdToDelete('');
      fetchCoupons();
    } catch (err) {
      showMessage('Lỗi khi xóa mã theo User ID!', 'error');
    }
  };

  const generateCoupon = async (type, label) => {
    try {
      const response = await fetch(`http://localhost:8080/api/coupons/test/generate-${type}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Tạo thất bại');
      showMessage(`Tạo mã giảm giá "${label}" thành công!`);
      fetchCoupons();
    } catch (err) {
      showMessage(`Lỗi khi tạo mã "${label}"!`, 'error');
    }
  };

  const couponTypes = [
    { type: 'new-user', label: 'Người dùng mới' },
    { type: 'spending-threshold', label: 'Chi tiêu đạt ngưỡng' },
    { type: 'first-order', label: 'Đơn hàng đầu tiên' },
    { type: 'loyal-customer', label: 'Khách hàng thân thiết' },
    { type: 'birthday', label: 'Sinh nhật' },
    { type: 'holiday', label: 'Ngày lễ' },
    { type: 'end-of-month', label: 'Cuối tháng' },
    { type: 'inactive-user', label: 'Khách không hoạt động' },
    { type: 'special-day', label: 'Ngày đặc biệt' },
    { type: 'monthly-spending', label: 'Doanh số hàng tháng' },
    { type: 'referral', label: 'Giới thiệu bạn bè' },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom align="center" sx={{ mb: 5 }}>
        Quản Lý Mã Giảm Giá
      </Typography>

      {/* Card các nút tạo mã giảm giá */}
      <Paper elevation={6} sx={{ p: 4, borderRadius: 4, mb: 5 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom color="primary">
          Tạo Mã Giảm Giá Thử Nghiệm
        </Typography>
        <Grid container spacing={2}>
          {couponTypes.map(({ type, label }) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={type}>
              <Button
                fullWidth
                variant="outlined"
                color="primary"
                onClick={() => generateCoupon(type, label)}
                sx={{ py: 1.5 }}
              >
                {label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Card xóa mã giảm giá */}
      <Paper elevation={6} sx={{ p: 4, borderRadius: 4, mb: 5 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom color="error.main">
          Xóa Mã Giảm Giá
        </Typography>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center" sx={{ mb: 3 }}>
          <TextField
            label="User ID để xóa mã"
            value={userIdToDelete}
            onChange={(e) => setUserIdToDelete(e.target.value)}
            placeholder="Nhập ID người dùng"
            size="small"
            sx={{ width: { xs: '100%', md: 300 } }}
          />
          <Button
            variant="contained"
            color="error"
            onClick={deleteUserSpecificCoupons}
          >
            Xóa mã theo User ID
          </Button>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button
            variant="contained"
            color="secondary"
            onClick={deleteAutoCoupons}
            fullWidth
          >
            Xóa tất cả mã tự động
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={deleteAllUserSpecificCoupons}
            fullWidth
          >
            Xóa tất cả mã UserSpecific
          </Button>
        </Stack>
      </Paper>

      {/* Bảng danh sách mã giảm giá */}
      {loading ? (
        <Box display="flex" justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Box>
      ) : coupons.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h5" color="text.secondary">
            Chưa có mã giảm giá nào
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 4, overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {[
                  'Mã',
                  'Loại',
                  '% Giảm',
                  'Min đơn',
                  'Max giảm',
                  'Hết hạn',
                  'Max lượt',
                  'Đã dùng',
                  'User ID',
                ].map((header) => (
                  <TableCell key={header} sx={{ color: 'white', fontWeight: 'bold' }}>
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {coupons.map((coupon, index) => (
                <TableRow
                  key={coupon.id}
                  hover
                  sx={{ bgcolor: index % 2 === 0 ? 'grey.50' : 'white' }}
                >
                  <TableCell>
                    <Chip label={coupon.code} color="primary" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {coupon.couponType}
                    </Typography>
                  </TableCell>
                  <TableCell>{coupon.discountPercentage}%</TableCell>
                  <TableCell>{coupon.minOrderValue.toLocaleString()} ₫</TableCell>
                  <TableCell>{coupon.maxDiscountValue.toLocaleString()} ₫</TableCell>
                  <TableCell>
                    {new Date(coupon.expiresAt).toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell>{coupon.maxUsage}</TableCell>
                  <TableCell>{coupon.usedCount}</TableCell>
                  <TableCell>
                    {coupon.userId ? (
                      <Chip label={coupon.userId} variant="outlined" size="small" />
                    ) : (
                      <Typography color="text.secondary">N/A</Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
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
          sx={{ width: '100%', fontSize: '1rem' }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default CouponList;