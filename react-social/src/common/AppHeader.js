import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  useMediaQuery,
  useTheme,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircle from '@mui/icons-material/AccountCircle';
import { Link, withRouter } from 'react-router-dom'; // withRouter thay vì useNavigate

const AppHeader = ({ authenticated, currentUser, onLogout, history }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = React.useState(null);

  const handleUserMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  const handleLogout = () => {
    onLogout();
    handleUserMenuClose();
    handleMobileMenuClose();
    history.push('/login'); // Dùng history.push thay vì navigate
  };

  const adminMenuItems = [
    { label: 'Doanh thu', path: '/reports/revenue' },
    { label: 'Banner', path: '/banners' },
    { label: 'Thương hiệu', path: '/brands' },
    { label: 'Danh mục', path: '/categories' },
    { label: 'Sản phẩm', path: '/products' },
    { label: 'Voucher', path: '/coupons' },
    { label: 'Đơn hàng', path: '/orders' },
    { label: 'Người dùng', path: '/users' },
  ];

  const renderDesktopMenu = () => (
    <>
      {adminMenuItems.map((item) => (
        <Button
          key={item.path}
          color="inherit"
          component={Link}
          to={item.path}
          sx={{
            mx: 0.5,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
          }}
        >
          {item.label}
        </Button>
      ))}

      <IconButton onClick={handleUserMenuOpen} color="inherit" sx={{ ml: 2 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: 'secondary.main' }}>
          {currentUser?.name?.charAt(0)?.toUpperCase() || <AccountCircle />}
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleUserMenuClose}
        PaperProps={{ sx: { mt: 1, minWidth: 180 } }}
      >
        <MenuItem disabled sx={{ opacity: '1 !important', fontWeight: 'bold' }}>
          {currentUser?.name || 'Admin'}
        </MenuItem>
        <MenuItem disabled>{currentUser?.email}</MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={() => history.push('/profile')}>Profile</MenuItem>
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          Đăng xuất
        </MenuItem>
      </Menu>
    </>
  );

  const renderMobileMenu = () => (
    <>
      <IconButton color="inherit" edge="start" onClick={handleMobileMenuOpen}>
        <MenuIcon />
      </IconButton>

      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={handleMobileMenuClose}
        PaperProps={{ sx: { width: 240 } }}
      >
        {adminMenuItems.map((item) => (
          <MenuItem
            key={item.path}
            onClick={() => {
              history.push(item.path);
              handleMobileMenuClose();
            }}
          >
            {item.label}
          </MenuItem>
        ))}
        <Divider sx={{ my: 1 }} />
        <MenuItem onClick={() => history.push('/profile')}>Profile</MenuItem>
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          Đăng xuất
        </MenuItem>
      </Menu>
    </>
  );

  const renderGuestMenu = () => (
    <>
      <Button color="inherit" component={Link} to="/login" sx={{ mx: 1 }}>
        Đăng nhập
      </Button>
      <Button
        variant="contained"
        color="secondary"
        component={Link}
        to="/signup"
        sx={{ mx: 1 }}
      >
        Đăng ký
      </Button>
    </>
  );

  return (
    <AppBar position="sticky" color="primary" elevation={4}>
      <Toolbar sx={{ minHeight: { xs: 64, md: 70 }, py: 1 }}>
        <Typography
          variant="h5"
          component={Link}
          to="/"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 'bold',
            letterSpacing: 1,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          PNTShop
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {authenticated ? (
            isMobile ? renderMobileMenu() : renderDesktopMenu()
          ) : (
            renderGuestMenu()
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

// Bọc với withRouter để có access đến history
export default withRouter(AppHeader);