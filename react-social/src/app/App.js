// src/App.js
import React, { useState, useEffect } from 'react';
import { Route, Switch } from 'react-router-dom';
import {
  Container,
  Box,
  CircularProgress,
  Backdrop,
  CssBaseline,
  Typography,
} from '@mui/material';
import AppHeader from '../common/AppHeader';
import Home from '../home/Home';
import Login from '../user/login/Login';
import Signup from '../user/signup/Signup';
import Profile from '../user/profile/Profile';
import OAuth2RedirectHandler from '../user/oauth2/OAuth2RedirectHandler';
import NotFound from '../common/NotFound';
import ProductList from '../components/ProductList';
import ProductForm from '../components/ProductForm';
import BannerList from '../components/BannerList';
import BannerForm from '../components/BannerForm';
import BrandList from '../components/BrandList';
import BrandForm from '../components/BrandForm';
import CategoryList from '../components/CategoryList';
import CategoryForm from '../components/CategoryForm';
import CouponList from '../components/CouponList';
import OrderManagement from '../components/OrderManagement';
import UserManagement from '../components/UserManagement';
import RevenueDashboard from '../components/RevenueDashboard';
import { getCurrentUser } from '../util/APIUtils';
import { ACCESS_TOKEN } from '../constants';
import PrivateRoute from '../common/PrivateRoute';

const App = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentlyLoggedInUser = () => {
    getCurrentUser()
      .then(response => {
        setCurrentUser(response);
        setAuthenticated(true);
      })
      .catch(() => {
        setAuthenticated(false);
        setCurrentUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleLogout = () => {
    localStorage.removeItem(ACCESS_TOKEN);
    setAuthenticated(false);
    setCurrentUser(null);
    window.location.href = '/login';
  };

  useEffect(() => {
    loadCurrentlyLoggedInUser();
  }, []);

  const isAdmin = currentUser?.roles?.includes('ADMIN');

  if (loading) {
    return (
      <Backdrop open sx={{ zIndex: 9999, bgcolor: 'background.default' }}>
        <Box textAlign="center">
          <CircularProgress size={80} thickness={5} color="primary" />
          <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>
            Đang tải ứng dụng...
          </Typography>
        </Box>
      </Backdrop>
    );
  }

  const AdminRoute = ({ component: Component, ...rest }) => (
    <Route
      {...rest}
      render={(props) =>
        authenticated && isAdmin ? (
          <Component {...props} currentUser={currentUser} />
        ) : (
          <Login onLogin={loadCurrentlyLoggedInUser} />
        )
      }
    />
  );

  const AuthRoute = ({ component: Component, ...rest }) => (
    <Route
      {...rest}
      render={(props) =>
        authenticated ? (
          <Component {...props} currentUser={currentUser} />
        ) : (
          <Login onLogin={loadCurrentlyLoggedInUser} />
        )
      }
    />
  );

  return (
    <>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'grey.50' }}>
        <AppHeader
          authenticated={authenticated}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        <Box component="main" sx={{ flexGrow: 1, py: 3 }}>
          <Container maxWidth="xl">
            <Switch>
              <Route exact path="/" component={Home} />
              <Route path="/login" render={() => <Login onLogin={loadCurrentlyLoggedInUser} />} />
              <Route path="/signup" component={Signup} />
              <Route path="/oauth2/redirect" render={() => <OAuth2RedirectHandler onLogin={loadCurrentlyLoggedInUser} />} />

              <PrivateRoute
                path="/profile"
                authenticated={authenticated}
                component={Profile}
                currentUser={currentUser}
              />

              {/* Admin only */}
              <AdminRoute path="/reports/revenue" component={RevenueDashboard} />
              <AdminRoute path="/products/new" component={ProductForm} />
              <AdminRoute path="/products/edit/:id" component={ProductForm} />
              <AdminRoute path="/banners/new" component={BannerForm} />
              <AdminRoute path="/banners/edit/:id" component={BannerForm} />
              <AdminRoute path="/brands/new" component={BrandForm} />
              <AdminRoute path="/brands/edit/:id" component={BrandForm} />
              <AdminRoute path="/categories/new" component={CategoryForm} />
              <AdminRoute path="/categories/edit/:id" component={CategoryForm} />
              <AdminRoute path="/coupons" component={CouponList} />
              <AdminRoute path="/orders" component={OrderManagement} />
              <AdminRoute path="/users" component={UserManagement} />

              {/* Authenticated only */}
              <AuthRoute path="/products" component={ProductList} />
              <AuthRoute path="/banners" component={BannerList} />
              <AuthRoute path="/brands" component={BrandList} />
              <AuthRoute path="/categories" component={CategoryList} />

              <Route component={NotFound} />
            </Switch>
          </Container>
        </Box>
      </Box>
    </>
  );
};

export default App;