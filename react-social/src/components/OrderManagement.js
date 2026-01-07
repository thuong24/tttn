// src/components/OrderManagement.js
import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Chip,
  Stack,
  Divider,
  Card,
  CardContent,
  Avatar,
  Grid,
  Alert as MuiAlert,
  Snackbar,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { ACCESS_TOKEN } from '../constants';

// API functions giữ nguyên (giữ nguyên như cũ)
const getAllOrders = async () => {
  const response = await fetch(`http://localhost:8080/api/orders`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
    },
  });
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
};

const getOrderById = async (orderId) => {
  const response = await fetch(`http://localhost:8080/api/orders/${orderId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
    },
  });
  if (!response.ok) throw new Error('Failed to fetch order details');
  return response.json();
};

const updateOrderStatus = async (orderId, status) => {
  const response = await fetch(`http://localhost:8080/api/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update order status');
  return response.text();
};

const getOrderStatusHistory = async (orderId) => {
  const response = await fetch(`http://localhost:8080/api/orders/${orderId}/status-history`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
    },
  });
  if (!response.ok) throw new Error('Failed to fetch order status history');
  return response.json();
};

const OrderManagement = ({ currentUser }) => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]); // Danh sách đã lọc
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(''); // Từ khóa tìm kiếm

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusHistory, setStatusHistory] = useState([]);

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

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getAllOrders();
      setOrders(response || []);
      setFilteredOrders(response || []);
    } catch (error) {
      showMessage('Lỗi khi tải danh sách đơn hàng!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Real-time search theo mã đơn hoặc tên khách hàng
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter(order =>
      order.orderCode?.toLowerCase().includes(query) ||
      order.customerName?.toLowerCase().includes(query)
    );
    setFilteredOrders(filtered);
  }, [searchQuery, orders]);

  const handleOpenDialog = async (orderId) => {
    try {
      const orderDetails = await getOrderById(orderId);
      const history = await getOrderStatusHistory(orderId);

      let currentStatusEnum = orderDetails.status;
      const matched = orderStatuses.find(s => s.displayName === orderDetails.status);
      if (matched) {
        currentStatusEnum = matched.value;
      }

      setSelectedOrder({
        ...orderDetails,
        status: currentStatusEnum,
      });
      setStatusHistory(history || []);
      setNewStatus('');
      setOpenDialog(true);
    } catch (error) {
      showMessage('Lỗi khi tải chi tiết đơn hàng', 'error');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedOrder(null);
    setNewStatus('');
    setStatusHistory([]);
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) {
      showMessage('Vui lòng chọn trạng thái mới!', 'error');
      return;
    }

    try {
      await updateOrderStatus(selectedOrder.id, newStatus);
      showMessage('Cập nhật trạng thái thành công!', 'success');

      const newDisplayName = orderStatuses.find(s => s.value === newStatus)?.displayName || newStatus;

      setOrders(orders.map(order =>
        order.id === selectedOrder.id ? { ...order, status: newDisplayName } : order
      ));

      setSelectedOrder({ ...selectedOrder, status: newStatus });
      const history = await getOrderStatusHistory(selectedOrder.id);
      setStatusHistory(history || []);
      setNewStatus('');
    } catch (error) {
      showMessage('Lỗi khi cập nhật trạng thái!', 'error');
    }
  };

  const isAdmin = currentUser?.roles?.includes('ADMIN');
  if (!isAdmin) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          Bạn không có quyền truy cập trang này.
        </Typography>
      </Box>
    );
  }

  const orderStatuses = [
    { value: 'PENDING_CONFIRMATION', displayName: 'Đang chờ xác nhận', color: 'warning' },
    { value: 'PROCESSING', displayName: 'Đang xử lý', color: 'info' },
    { value: 'SHIPPED', displayName: 'Đang giao hàng', color: 'primary' },
    { value: 'DELIVERED', displayName: 'Đã giao', color: 'success' },
    { value: 'CANCELLED', displayName: 'Đã hủy', color: 'error' },
    { value: 'RETURNED', displayName: 'Đã hoàn tiền', color: 'default' },
    { value: 'RETURN_REQUESTED', displayName: 'Trả hàng', color: 'secondary' },
    { value: 'RETURNPED', displayName: 'Đã nhận hàng trả', color: 'default' },
  ];

  const allowedNextStatusMap = {
    PENDING_CONFIRMATION: ['PROCESSING'],
    PROCESSING: ['SHIPPED'],
    SHIPPED: ['DELIVERED'],
    RETURN_REQUESTED: ['RETURNPED'],
    RETURNPED: ['RETURNED'],
    CANCELLED: ['RETURNED'],
  };

  const getStatusChip = (status) => {
    const item = orderStatuses.find(s => s.displayName === status || s.value === status);
    return item ? (
      <Chip label={item.displayName} color={item.color} size="small" />
    ) : (
      <Chip label={status} variant="outlined" size="small" />
    );
  };

  const nextAllowedStatus = selectedOrder?.status
    ? (allowedNextStatusMap[selectedOrder.status] || [])
    : [];

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Quản Lý Đơn Hàng
      </Typography>

      {/* Ô tìm kiếm */}
      <Box sx={{ mb: 4, maxWidth: 500 }}>
        <TextField
          fullWidth
          label="Tìm kiếm theo mã đơn hoặc tên khách hàng"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          variant="outlined"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          placeholder="VD: PNT123 hoặc Nguyễn Văn A"
        />
        {searchQuery && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Đang hiển thị {filteredOrders.length} / {orders.length} đơn hàng
          </Typography>
        )}
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" my={8}>
          <CircularProgress size={60} />
        </Box>
      ) : filteredOrders.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h5" color="text.secondary">
            {searchQuery ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng nào'}
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#1976d2' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Mã đơn</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Khách hàng</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Tổng tiền</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Trạng thái</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Ngày tạo</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order, index) => (
                <TableRow key={order.id} hover sx={{ backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white' }}>
                  <TableCell><strong>{order.orderCode}</strong></TableCell>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
                        {order.customerName?.charAt(0)?.toUpperCase() || 'K'}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {order.customerName || `User ${order.userId}`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID: {order.userId}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold" color="error">
                      {order.totalPrice?.toLocaleString()} ₫
                    </Typography>
                  </TableCell>
                  <TableCell>{getStatusChip(order.status)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(order.createdDate).toLocaleString('vi-VN')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleOpenDialog(order.id)}
                    >
                      Chi tiết
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
              <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white', py: 3 }}>
                <Typography variant="h5" fontWeight="bold">
                  Chi Tiết Đơn Hàng: {selectedOrder?.orderCode}
                </Typography>
              </DialogTitle>
      
              <DialogContent dividers sx={{ py: 4 }}>
                {selectedOrder && (
                  <>
                    {/* Tổng tiền nổi bật */}
                    <Card sx={{ mb: 4, bgcolor: '#e3f2fd' }}>
                      <CardContent>
                        <Typography variant="h6" color="primary" gutterBottom>
                          Tổng giá trị đơn hàng
                        </Typography>
                        <Typography variant="h3" fontWeight="bold" color="error">
                          {selectedOrder.totalPrice?.toLocaleString()} ₫
                        </Typography>
                      </CardContent>
                    </Card>
      
                    <Divider sx={{ my: 4 }} />
      
                    {/* Thông tin khách hàng */}
                    <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">
                      Thông Tin Khách Hàng
                    </Typography>
                    <Paper elevation={3} sx={{ p: 4, mb: 4, bgcolor: '#f8f9fa' }}>
                      <Grid container spacing={4}>
                        <Grid item xs={12} md={6}>
                          <Stack spacing={2}>
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">Họ và tên</Typography>
                              <Typography variant="h6">{selectedOrder.customerName || 'Chưa có'}</Typography>
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                              <Typography variant="body1">{selectedOrder.customerEmail || 'Chưa có'}</Typography>
                            </Box>
                          </Stack>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Stack spacing={2}>
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">Số điện thoại</Typography>
                              <Typography variant="body1">{selectedOrder.customerPhone || 'Chưa có'}</Typography>
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">Địa chỉ giao hàng</Typography>
                              <Typography variant="body1">{selectedOrder.customerAddress || 'Chưa có'}</Typography>
                            </Box>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Paper>
      
                    <Divider sx={{ my: 4 }} />
      
                    {/* Danh sách sản phẩm */}
                    <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">
                      Danh Sách Sản Phẩm
                    </Typography>
                    <TableContainer component={Paper} elevation={3}>
                      <Table>
                        <TableHead>
                          <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                            <TableCell><strong>Sản phẩm</strong></TableCell>
                            <TableCell align="center"><strong>Hình ảnh</strong></TableCell>
                            <TableCell align="center"><strong>SL</strong></TableCell>
                            <TableCell align="right"><strong>Giá</strong></TableCell>
                            <TableCell align="right"><strong>Thành tiền</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedOrder.orderItems?.map(item => (
                            <TableRow key={item.id} hover>
                              <TableCell>{item.title}</TableCell>
                              <TableCell align="center">
                                <img
                                  src={item.thumbnail}
                                  alt={item.title}
                                  style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 8 }}
                                />
                              </TableCell>
                              <TableCell align="center">{item.quantity}</TableCell>
                              <TableCell align="right">{item.price.toLocaleString()} ₫</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                {(item.price * item.quantity).toLocaleString()} ₫
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
      
                    <Divider sx={{ my: 4 }} />
      
                    {/* Cập nhật trạng thái */}
                    <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">
                      Cập Nhật Trạng Thái
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                      <FormControl sx={{ minWidth: 300 }}>
                        <InputLabel>Chọn trạng thái mới</InputLabel>
                        <Select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          label="Chọn trạng thái mới"
                          disabled={nextAllowedStatus.length === 0}
                        >
                          {nextAllowedStatus.map(value => {
                            const statusItem = orderStatuses.find(s => s.value === value);
                            return (
                              <MenuItem key={value} value={value}>
                                <Chip label={statusItem?.displayName} color={statusItem?.color} size="small" />
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                      {nextAllowedStatus.length > 0 ? (
                        <Button
                          variant="contained"
                          size="large"
                          onClick={handleUpdateStatus}
                          disabled={!newStatus}
                          sx={{ px: 6 }}
                        >
                          Cập nhật
                        </Button>
                      ) : (
                        <Typography color="text.secondary" fontStyle="italic">
                          Đơn hàng đã hoàn tất, không thể thay đổi trạng thái.
                        </Typography>
                      )}
                    </Stack>
      
                    <Divider sx={{ my: 4 }} />
      
                    {/* Lịch sử trạng thái */}
                    <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">
                      Lịch Sử Trạng Thái
                    </Typography>
                    {statusHistory.length > 0 ? (
                      <TableContainer component={Paper} elevation={2}>
                        <Table>
                          <TableHead>
                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                              <TableCell><strong>Trạng thái</strong></TableCell>
                              <TableCell><strong>Thời gian</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {statusHistory.map((h, i) => (
                              <TableRow key={h.id} sx={{ bgcolor: i % 2 === 0 ? '#fafafa' : 'white' }}>
                                <TableCell>{getStatusChip(h.status)}</TableCell>
                                <TableCell>{new Date(h.timestamp).toLocaleString('vi-VN')}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography color="text.secondary">Chưa có lịch sử thay đổi.</Typography>
                    )}
                  </>
                )}
              </DialogContent>
      
              <DialogActions sx={{ p: 3, bgcolor: '#f5f5f5' }}>
                <Button onClick={handleCloseDialog} variant="contained" size="large">
                  Đóng
                </Button>
              </DialogActions>
            </Dialog>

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
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default OrderManagement;