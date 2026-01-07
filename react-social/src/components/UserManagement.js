// src/pages/users/UserManagement.js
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
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Snackbar,
  Alert as MuiAlert,
  Stack,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import NotificationsIcon from '@mui/icons-material/Notifications';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { ACCESS_TOKEN } from '../constants';

const UserManagement = ({ currentUser }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Edit dialog
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({
    email: '',
    name: '',
    phone: '',
    address: '',
    role: 'USER',
    password: '',
  });

  // Notification dialogs
  const [openSingleNotifDialog, setOpenSingleNotifDialog] = useState(false);
  const [openAllNotifDialog, setOpenAllNotifDialog] = useState(false);
  const [notifData, setNotifData] = useState({ title: '', body: '' });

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

  if (!isAdmin) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error">
          Bạn không có quyền truy cập trang này.
        </Typography>
      </Box>
    );
  }

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/users', {
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Không thể tải danh sách người dùng');
      const data = await response.json();
      setUsers(data || []);
      setFilteredUsers(data || []);
    } catch (err) {
      showMessage('Lỗi khi tải danh sách người dùng!', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Real-time search
  useEffect(() => {
    const query = searchQuery.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.email?.toLowerCase().includes(query) ||
        user.phone?.toLowerCase().includes(query) ||
        user.name?.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleOpenEditDialog = (user) => {
    setSelectedUser(user);
    setEditForm({
      email: user.email || '',
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
      role: user.role || 'USER',
      password: '',
    });
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setSelectedUser(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateUser = async () => {
    try {
      const updates = {
        email: editForm.email,
        name: editForm.name,
        phone: editForm.phone,
        address: editForm.address,
        role: editForm.role,
      };
      if (editForm.password) updates.password = editForm.password;

      const response = await fetch(`http://localhost:8080/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Cập nhật thất bại');
      }

      showMessage('Cập nhật người dùng thành công!');
      fetchUsers();
      handleCloseEditDialog();
    } catch (err) {
      showMessage(err.message || 'Lỗi khi cập nhật!', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;

    try {
      const response = await fetch(`http://localhost:8080/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}` },
      });
      if (!response.ok) throw new Error('Xóa thất bại');
      showMessage('Xóa người dùng thành công!');
      fetchUsers();
    } catch (err) {
      showMessage('Lỗi khi xóa người dùng!', 'error');
    }
  };

  const handleOpenSingleNotif = (user) => {
    setSelectedUser(user);
    setNotifData({ title: '', body: '' });
    setOpenSingleNotifDialog(true);
  };

  const handleOpenAllNotif = () => {
    setNotifData({ title: '', body: '' });
    setOpenAllNotifDialog(true);
  };

  const handleNotifChange = (e) => {
    const { name, value } = e.target;
    setNotifData(prev => ({ ...prev, [name]: value }));
  };

  const sendNotification = async (endpoint, successMsg) => {
    if (!notifData.title.trim() || !notifData.body.trim()) {
      showMessage('Vui lòng nhập tiêu đề và nội dung!', 'error');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8080${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
        },
        body: JSON.stringify(notifData),
      });
      if (!response.ok) throw new Error('Gửi thất bại');
      showMessage(successMsg);
      setOpenSingleNotifDialog(false);
      setOpenAllNotifDialog(false);
      setNotifData({ title: '', body: '' });
    } catch (err) {
      showMessage('Lỗi khi gửi thông báo!', 'error');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
      <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom align="center" sx={{ mb: 5 }}>
        Quản Lý Người Dùng
      </Typography>

      {/* Search + Send All Notification */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 4 }}
      >
        <TextField
          label="Tìm kiếm theo email, tên hoặc số điện thoại"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          variant="outlined"
          sx={{ minWidth: 300 }}
          size="medium"
        />

        <Button
          variant="contained"
          color="success"
          size="large"
          startIcon={<NotificationsActiveIcon />}
          onClick={handleOpenAllNotif}
          sx={{ px: 4 }}
        >
          Gửi thông báo đến tất cả
        </Button>
      </Stack>

      {/* Loading */}
      {loading ? (
        <Box display="flex" justifyContent="center" my={10}>
          <CircularProgress size={80} thickness={5} />
        </Box>
      ) : filteredUsers.length === 0 ? (
        <Paper elevation={6} sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h5" color="text.secondary">
            {searchQuery ? 'Không tìm thấy người dùng phù hợp' : 'Chưa có người dùng nào'}
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={6} sx={{ borderRadius: 4, overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {['Avatar', 'ID', 'Email', 'Tên', 'SĐT', 'Địa chỉ', 'Quyền', 'Hành động'].map((h) => (
                  <TableCell key={h} sx={{ color: 'white', fontWeight: 'bold' }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user, index) => (
                <TableRow key={user.id} hover sx={{ bgcolor: index % 2 === 0 ? 'grey.50' : 'white' }}>
                  <TableCell>
                    <Avatar sx={{ width: 50, height: 50 }}>
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                  </TableCell>
                  <TableCell>{user.id}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.name || 'Chưa có'}</TableCell>
                  <TableCell>{user.phone || 'Chưa có'}</TableCell>
                  <TableCell>{user.address || 'Chưa có'}</TableCell>
                  <TableCell>
                    <Chip
                      label={user.role || 'USER'}
                      color={user.role === 'ADMIN' ? 'error' : 'primary'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Tooltip title="Sửa thông tin">
                        <IconButton color="primary" onClick={() => handleOpenEditDialog(user)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xóa người dùng">
                        <IconButton color="error" onClick={() => handleDeleteUser(user.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Gửi thông báo">
                        <IconButton color="success" onClick={() => handleOpenSingleNotif(user)}>
                          <NotificationsIcon />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialog chỉnh sửa người dùng */}
      <Dialog open={openEditDialog} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Chỉnh sửa người dùng - ID: {selectedUser?.id}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField fullWidth label="Email" name="email" value={editForm.email} onChange={handleEditChange} margin="normal" />
            <TextField fullWidth label="Tên" name="name" value={editForm.name} onChange={handleEditChange} margin="normal" />
            <TextField fullWidth label="Số điện thoại" name="phone" value={editForm.phone} onChange={handleEditChange} margin="normal" />
            <TextField fullWidth label="Địa chỉ" name="address" value={editForm.address} onChange={handleEditChange} margin="normal" />
            <FormControl fullWidth margin="normal">
              <InputLabel>Quyền</InputLabel>
              <Select name="role" value={editForm.role} onChange={handleEditChange}>
                <MenuItem value="USER">USER</MenuItem>
                <MenuItem value="ADMIN">ADMIN</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Mật khẩu mới (để trống nếu không đổi)"
              name="password"
              type="password"
              value={editForm.password}
              onChange={handleEditChange}
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEditDialog}>Hủy</Button>
          <Button onClick={handleUpdateUser} variant="contained" color="primary">
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog gửi thông báo riêng */}
      <Dialog open={openSingleNotifDialog} onClose={() => setOpenSingleNotifDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Gửi thông báo đến {selectedUser?.name || 'người dùng'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField fullWidth label="Tiêu đề" name="title" value={notifData.title} onChange={handleNotifChange} margin="normal" required />
            <TextField
              fullWidth
              label="Nội dung"
              name="body"
              value={notifData.body}
              onChange={handleNotifChange}
              margin="normal"
              multiline
              rows={4}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSingleNotifDialog(false)}>Hủy</Button>
          <Button
            onClick={() => sendNotification(`/api/notifications/user/${selectedUser.id}`, 'Gửi thông báo thành công!')}
            variant="contained"
            color="success"
          >
            Gửi
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog gửi thông báo tất cả */}
      <Dialog open={openAllNotifDialog} onClose={() => setOpenAllNotifDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Gửi thông báo đến tất cả người dùng</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField fullWidth label="Tiêu đề" name="title" value={notifData.title} onChange={handleNotifChange} margin="normal" required />
            <TextField
              fullWidth
              label="Nội dung"
              name="body"
              value={notifData.body}
              onChange={handleNotifChange}
              margin="normal"
              multiline
              rows={4}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAllNotifDialog(false)}>Hủy</Button>
          <Button
            onClick={() => sendNotification('/api/notifications/all', 'Gửi thông báo đến tất cả thành công!')}
            variant="contained"
            color="success"
          >
            Gửi
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <MuiAlert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" elevation={6}>
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default UserManagement;