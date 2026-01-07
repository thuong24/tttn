// src/pages/reports/RevenueDashboard.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Snackbar,
  Alert as MuiAlert,
  Fade,
  Button,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/vi'; // Hỗ trợ tiếng Việt cho DatePicker
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ACCESS_TOKEN } from '../constants';

dayjs.locale('vi'); // Kích hoạt tiếng Việt cho dayjs

const RevenueDashboard = () => {
  const [originalData, setOriginalData] = useState(null);
  const [filteredData, setFilteredData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const showMessage = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:8080/api/reports/dashboard', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(ACCESS_TOKEN)}`,
          },
        });

        if (!response.ok) throw new Error('Không thể tải dữ liệu báo cáo');
        const result = await response.json();
        setOriginalData(result);
        setFilteredData(result);
      } catch (err) {
        console.error(err);
        showMessage('Lỗi khi tải dữ liệu báo cáo! Vui lòng thử lại.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Lọc dữ liệu theo khoảng thời gian
  useEffect(() => {
    if (!originalData || (!fromDate && !toDate)) {
      setFilteredData(originalData);
      return;
    }

    const from = fromDate ? dayjs(fromDate).startOf('day') : null;
    const to = toDate ? dayjs(toDate).endOf('day') : null;

    const filterMapEntries = (map) => {
      return Object.entries(map || {})
        .filter(([dateKey]) => {
          const date = dayjs(dateKey);
          return (!from || date.isAfter(from) || date.isSame(from)) &&
                 (!to || date.isBefore(to) || date.isSame(to));
        })
        .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {});
    };

    const filterYearly = (map) => {
      return Object.entries(map || {})
        .filter(([year]) => {
          const y = parseInt(year);
          const yearStart = dayjs().year(y).startOf('year');
          const yearEnd = dayjs().year(y).endOf('year');
          return (!from || yearEnd.isAfter(from)) && (!to || yearStart.isBefore(to));
        })
        .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {});
    };

    setFilteredData({
      ...originalData,
      revenue: {
        weeklyRevenue: filterMapEntries(originalData.revenue?.weeklyRevenue),
        monthlyRevenue: filterMapEntries(originalData.revenue?.monthlyRevenue),
        yearlyRevenue: filterYearly(originalData.revenue?.yearlyRevenue),
      },
      profit: {
        weeklyProfit: filterMapEntries(originalData.profit?.weeklyProfit),
        monthlyProfit: filterMapEntries(originalData.profit?.monthlyProfit),
        yearlyProfit: filterYearly(originalData.profit?.yearlyProfit),
      },
    });
  }, [fromDate, toDate, originalData]);

  const handleReset = () => {
    setFromDate(null);
    setToDate(null);
    showMessage('Đã xóa bộ lọc thời gian', 'info');
  };

  if (loading) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="primary" mb={4}>Đang tải báo cáo...</Typography>
        <Grid container spacing={3}>
          {[...Array(12)].map((_, i) => (
            <Grid item xs={12} md={6} lg={4} key={i}>
              <Paper elevation={3} sx={{ p: 3, borderRadius: 3, height: 400 }}>
                <Box height="100%" bgcolor="grey.200" borderRadius={2} />
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (!filteredData) {
    return <Typography color="error" align="center" variant="h5">Không có dữ liệu để hiển thị.</Typography>;
  }

  // Chuẩn bị dữ liệu biểu đồ
  const weeklyRevenueData = Object.entries(filteredData.revenue?.weeklyRevenue || {})
    .map(([date, revenue]) => ({ date: new Date(date).toLocaleDateString('vi-VN'), revenue }))
    .slice(-12);

  const monthlyRevenueData = Object.entries(filteredData.revenue?.monthlyRevenue || {})
    .map(([date, revenue]) => ({
      month: new Date(date).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' }),
      revenue,
    }))
    .slice(-12);

  const yearlyRevenueData = Object.entries(filteredData.revenue?.yearlyRevenue || {})
    .map(([year, revenue]) => ({ year: parseInt(year), revenue }));

  const topProductsData = Object.entries(filteredData.productStats?.topSellingProducts || {})
    .map(([name, quantity]) => ({
      name: name.length > 30 ? name.substring(0, 27) + '...' : name,
      quantity,
    }))
    .slice(0, 10);

  const categoryRevenueData = Object.entries(filteredData.categoryRevenue?.revenueByCategory || {})
    .map(([category, revenue]) => ({ category, revenue }));

  const loyalCustomersData = Object.entries(filteredData.loyalCustomers?.topCustomers || {})
    .map(([name, info]) => ({ name, totalSpent: info.totalSpent }))
    .slice(0, 10);

  const weeklyProfitData = Object.entries(filteredData.profit?.weeklyProfit || {})
    .map(([date, profit]) => ({ date: new Date(date).toLocaleDateString('vi-VN'), profit }))
    .slice(-12);

  const monthlyProfitData = Object.entries(filteredData.profit?.monthlyProfit || {})
    .map(([date, profit]) => ({
      month: new Date(date).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' }),
      profit,
    }))
    .slice(-12);

  const yearlyProfitData = Object.entries(filteredData.profit?.yearlyProfit || {})
    .map(([year, profit]) => ({ year: parseInt(year), profit }));

  const inventoryData = Object.entries(filteredData.inventory?.inventorySummary || {})
    .map(([product, summary]) => ({
      product: product.length > 35 ? product.substring(0, 32) + '...' : product,
      stock: summary.stock,
      sold: summary.sold,
      turnoverRate: summary.turnoverRate,
    }))
    .slice(0, 10);

  const totalRevenue = monthlyRevenueData.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = monthlyProfitData.reduce((sum, item) => sum + item.profit, 0);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#a28eff'];

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: 'background.default', minHeight: '100vh' }}>
        <Fade in timeout={800}>
          <Typography variant="h4" fontWeight="bold" color="primary" align="center" gutterBottom sx={{ mb: 4 }}>
            Báo Cáo Thống Kê Doanh Thu & Hoạt Động
          </Typography>
        </Fade>

        {/* Bộ lọc khoảng thời gian */}
        <Paper elevation={3} sx={{ p: 3, mb: 5, borderRadius: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center" justifyContent="center">
            <DatePicker
              label="Từ ngày"
              value={fromDate}
              onChange={(newValue) => setFromDate(newValue)}
              slotProps={{ textField: { size: 'medium', fullWidth: true } }}
              maxDate={toDate || dayjs()}
            />
            <DatePicker
              label="Đến ngày"
              value={toDate}
              onChange={(newValue) => setToDate(newValue)}
              slotProps={{ textField: { size: 'medium', fullWidth: true } }}
              minDate={fromDate}
              maxDate={dayjs()}
            />
            <Button variant="contained" color="secondary" onClick={handleReset} size="large">
              Xóa bộ lọc
            </Button>
          </Stack>
          {(fromDate || toDate) && (
            <Typography variant="body2" color="text.secondary" align="center" mt={2}>
              Đang hiển thị dữ liệu từ{' '}
              <strong>{fromDate ? dayjs(fromDate).format('DD/MM/YYYY') : 'đầu'}</strong> đến{' '}
              <strong>{toDate ? dayjs(toDate).format('DD/MM/YYYY') : 'hiện tại'}</strong>
            </Typography>
          )}
        </Paper>

        {/* Các thẻ tổng quan */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {[
            { label: 'Tổng Người Dùng', value: filteredData.userStats?.totalUsers?.toLocaleString() || 0 },
            { label: 'Tổng Đơn Hàng', value: filteredData.orderStats?.totalOrders?.toLocaleString() || 0 },
            { label: 'Giá Trị Trung Bình Đơn Hàng', value: (filteredData.orderStats?.averageOrderValue || 0).toLocaleString() + ' ₫', color: 'error.main' },
            { label: 'Tổng Sản Phẩm', value: filteredData.productStats?.totalProducts?.toLocaleString() || 0 },
            { label: 'Tổng Doanh Thu', value: totalRevenue.toLocaleString() + ' ₫', color: 'success.main' },
            { label: 'Tổng Lợi Nhuận', value: totalProfit.toLocaleString() + ' ₫', color: 'info.main' },
          ].map((item, idx) => (
            <Grid item xs={12} sm={6} md={2} key={idx}>
              <Fade in timeout={800 + idx * 100}>
                <Paper
                  elevation={5}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    borderRadius: 3,
                    height: '100%',
                    transition: 'all 0.3s',
                    '&:hover': { transform: 'translateY(-10px)', boxShadow: 10 },
                  }}
                >
                  <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                    {item.label}
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color={item.color || 'primary'}>
                    {item.value}
                  </Typography>
                </Paper>
              </Fade>
            </Grid>
          ))}
        </Grid>

        {/* Các biểu đồ */}
        <Grid container spacing={3}>
        {/* Doanh thu */}
        <Grid item xs={12} lg={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Doanh Thu 12 Tuần Gần Nhất</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={weeklyRevenueData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Doanh Thu 12 Tháng Gần Nhất</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={monthlyRevenueData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Line type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Doanh Thu Theo Năm</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={yearlyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Bar dataKey="revenue" fill="#8884d8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Lợi nhuận */}
        <Grid item xs={12} lg={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Lợi Nhuận 12 Tuần Gần Nhất</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={weeklyProfitData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Line type="monotone" dataKey="profit" stroke="#ff8042" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Lợi Nhuận 12 Tháng Gần Nhất</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={monthlyProfitData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Line type="monotone" dataKey="profit" stroke="#00c49f" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Lợi Nhuận Theo Năm</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={yearlyProfitData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Bar dataKey="profit" fill="#ff8042" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Top Charts */}
        <Grid item xs={12} md={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Top 10 Sản Phẩm Bán Chạy</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={topProductsData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={180} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Bar dataKey="quantity" fill="#82ca9d" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Doanh Thu Theo Danh Mục</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={categoryRevenueData}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={3}
                  label={false} // Tắt label để tránh tràn
                >
                  {categoryRevenueData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Legend verticalAlign="bottom" height={50} formatter={(value) => value} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3, height: 420 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Top 10 Khách Hàng Trung Thành</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={loyalCustomersData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={90} tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} ₫`} />
                <Bar dataKey="totalSpent" fill="#ff8042" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Bảng tồn kho */}
        <Grid item xs={12}>
          <Paper elevation={4} sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom mb={2}>
              Top 10 Sản Phẩm Tồn Kho Nhiều Nhất
            </Typography>
            <TableContainer sx={{ maxHeight: 500 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'primary.main' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sản Phẩm</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Tồn Kho</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Đã Bán</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Tỷ Lệ Luân Chuyển</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventoryData.map((item, idx) => (
                    <TableRow key={idx} hover>
                      <TableCell component="th" scope="row" sx={{ maxWidth: 300 }}>
                        <Typography noWrap title={item.product}>{item.product}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Chip label={item.stock.toLocaleString()} color="primary" />
                      </TableCell>
                      <TableCell align="right">{item.sold.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={`${(item.turnoverRate * 100).toFixed(1)}%`}
                          color={item.turnoverRate > 0.5 ? 'success' : item.turnoverRate > 0.2 ? 'warning' : 'error'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
          <MuiAlert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" elevation={6}>
            {snackbar.message}
          </MuiAlert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
};

export default RevenueDashboard;

