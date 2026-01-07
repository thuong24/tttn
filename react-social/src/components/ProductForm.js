// src/pages/products/ProductForm.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Card,
  CardMedia,
  Avatar,
  IconButton,
  Snackbar,
  Alert as MuiAlert,
  Grid,
  Stack,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { withRouter } from 'react-router-dom';
import { createProduct, updateProduct, getProductById } from '../util/APIUtils';
import { ACCESS_TOKEN } from '../constants';

const ProductForm = ({ match, history }) => {
  const { id } = match.params;
  const isEdit = !!id;

  const [product, setProduct] = useState({
    title: '',
    description: '',
    originalPrice: 0,
    price: 0,
    importPrice: 0,
    discountPercentage: 0,
    stock: 0,
    categoryId: '',
    brandId: '',
    thumbnail: '',
    images: [''],
  });

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);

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

  // Load categories, brands và product (nếu edit)
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes, brandRes, prodRes] = await Promise.all([
          fetch('http://localhost:8080/api/categories'),
          fetch('http://localhost:8080/api/brands'),
          isEdit ? getProductById(id) : Promise.resolve(null),
        ]);

        if (!catRes.ok || !brandRes.ok) throw new Error('Lỗi tải dữ liệu');
        const cats = await catRes.json();
        const brds = await brandRes.json();
        setCategories(cats || []);
        setBrands(brds || []);

        if (isEdit && prodRes) {
          setProduct({
            title: prodRes.title || '',
            description: prodRes.description || '',
            originalPrice: prodRes.originalPrice || 0,
            price: prodRes.price || 0,
            importPrice: prodRes.importPrice || 0,
            discountPercentage: prodRes.discountPercentage || 0,
            stock: prodRes.stock || 0,
            categoryId: prodRes.categoryId || '',
            brandId: prodRes.brandId || '',
            thumbnail: prodRes.thumbnail || '',
            images: prodRes.images?.length ? prodRes.images : [''],
          });
        }
      } catch (err) {
        showMessage('Lỗi khi tải dữ liệu!', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (index, value) => {
    const newImages = [...product.images];
    newImages[index] = value;
    setProduct(prev => ({ ...prev, images: newImages }));
  };

  const addImageField = () => {
    setProduct(prev => ({ ...prev, images: [...prev.images, ''] }));
  };

  const removeImageField = (index) => {
    if (product.images.length === 1) return;
    const newImages = product.images.filter((_, i) => i !== index);
    setProduct(prev => ({ ...prev, images: newImages }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    if (!product.title.trim()) return showMessage('Vui lòng nhập tiêu đề!', 'error');
    if (!product.categoryId) return showMessage('Vui lòng chọn danh mục!', 'error');
    if (!product.brandId) return showMessage('Vui lòng chọn thương hiệu!', 'error');
    if (Number(product.importPrice) > Number(product.price))
      return showMessage('Giá nhập không được lớn hơn giá bán!', 'error');
    if (Number(product.originalPrice) < Number(product.price))
      return showMessage('Giá gốc không được nhỏ hơn giá bán!', 'error');

    const payload = {
      title: product.title.trim(),
      description: product.description.trim(),
      originalPrice: Number(product.originalPrice),
      price: Number(product.price),
      importPrice: Number(product.importPrice),
      discountPercentage: Number(product.discountPercentage),
      stock: Number(product.stock),
      categoryId: Number(product.categoryId),
      brandId: Number(product.brandId),
      thumbnail: product.thumbnail.trim(),
      images: product.images.filter(url => url.trim() !== ''),
    };

    try {
      const request = isEdit ? updateProduct(id, payload) : createProduct(payload);
      await request;
      showMessage(isEdit ? 'Cập nhật sản phẩm thành công!' : 'Thêm sản phẩm thành công!');
      setTimeout(() => history.push('/products'), 1500);
    } catch (err) {
      showMessage(err.message || 'Lỗi khi lưu sản phẩm!', 'error');
    }
  };

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom color="primary" align="center">
        {isEdit ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
      </Typography>

      <Paper elevation={8} sx={{ p: { xs: 4, md: 6 }, borderRadius: 4 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" my={10}>
            <CircularProgress size={80} thickness={5} />
          </Box>
        ) : (
          <>
            {/* Preview Thumbnail */}
            {product.thumbnail && (
              <Box sx={{ mb: 5, textAlign: 'center' }}>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                  Thumbnail (Ảnh chính)
                </Typography>
                <Avatar
                  src={product.thumbnail}
                  alt="Thumbnail"
                  variant="rounded"
                  sx={{
                    width: { xs: 200, sm: 300 },
                    height: { xs: 200, sm: 300 },
                    mx: 'auto',
                    borderRadius: 3,
                    boxShadow: 6,
                  }}
                  imgProps={{ style: { objectFit: 'contain' } }}
                />
              </Box>
            )}

            {/* Form chính */}
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Tiêu đề sản phẩm"
                    name="title"
                    value={product.title}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="URL Thumbnail"
                    name="thumbnail"
                    value={product.thumbnail}
                    onChange={handleChange}
                    placeholder="https://example.com/thumbnail.jpg"
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Mô tả sản phẩm"
                    name="description"
                    value={product.description}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Giá gốc (VNĐ)"
                    name="originalPrice"
                    type="number"
                    value={product.originalPrice}
                    onChange={handleChange}
                    inputProps={{ min: 0 }}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Giá bán (VNĐ)"
                    name="price"
                    type="number"
                    value={product.price}
                    onChange={handleChange}
                    required
                    inputProps={{ min: 0 }}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Giá nhập (VNĐ)"
                    name="importPrice"
                    type="number"
                    value={product.importPrice}
                    onChange={handleChange}
                    required
                    inputProps={{ min: 0 }}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Tồn kho"
                    name="stock"
                    type="number"
                    value={product.stock}
                    onChange={handleChange}
                    inputProps={{ min: 0 }}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth variant="outlined">
                    <InputLabel>Danh mục</InputLabel>
                    <Select
                      name="categoryId"
                      value={product.categoryId}
                      onChange={handleChange}
                      required
                    >
                      <MenuItem value=""><em>Chọn danh mục</em></MenuItem>
                      {categories.map(cat => (
                        <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth variant="outlined">
                    <InputLabel>Thương hiệu</InputLabel>
                    <Select
                      name="brandId"
                      value={product.brandId}
                      onChange={handleChange}
                      required
                    >
                      <MenuItem value=""><em>Chọn thương hiệu</em></MenuItem>
                      {brands.map(brand => (
                        <MenuItem key={brand.id} value={brand.id}>{brand.name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Divider sx={{ my: 5 }} />

              {/* Danh sách ảnh phụ */}
              <Typography variant="h6" gutterBottom color="primary">
                Ảnh phụ của sản phẩm
              </Typography>

              <Grid container spacing={3}>
                {product.images.map((img, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <TextField
                        fullWidth
                        label={`URL ảnh ${index + 1}`}
                        value={img}
                        onChange={(e) => handleImageChange(index, e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        variant="outlined"
                      />
                      <IconButton
                        color="error"
                        onClick={() => removeImageField(index)}
                        disabled={product.images.length === 1}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Stack>

                    {/* Preview ảnh phụ */}
                    {img && (
                      <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <Avatar
                          src={img}
                          variant="rounded"
                          sx={{
                            width: '100%',
                            height: 200,
                            borderRadius: 2,
                            boxShadow: 3,
                          }}
                          imgProps={{ style: { objectFit: 'contain' } }}
                        />
                      </Box>
                    )}
                  </Grid>
                ))}
              </Grid>

              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={addImageField}
                >
                  Thêm ảnh
                </Button>
              </Box>

              <Box sx={{ mt: 5, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => history.push('/products')}
                  sx={{ px: 4 }}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  sx={{ px: 6, py: 1.5, fontSize: '1.1rem' }}
                >
                  {isEdit ? 'Cập Nhật Sản Phẩm' : 'Thêm Sản Phẩm'}
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Paper>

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

export default withRouter(ProductForm);