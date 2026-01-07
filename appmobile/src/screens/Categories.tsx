import React, {JSX, useEffect, useRef, useState} from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import {API_URL, GET_ALL} from '@app/api/apiService';
import {AppText, ProductGridList} from '@app/components';
import {MainContainer} from '@app/containers';
import {AppColors} from '@app/utils';
import {
  AppScreensParamsList,
  CategoryType,
  BrandType,
  ProductType,
} from '@app/types';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {useCartStore} from '@app/store';
import {useIsFocused} from '@react-navigation/native';
import {
  showOutOfStockToast,
  showProductAddedToast,
  showProductRemovedToast,
} from '@app/utils/functions';
import LoadingSpinner from '../components/LoadingSpinner';

type CategoriesScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'CategoriesScreen'
>;

export default ({navigation}: CategoriesScreenProps): JSX.Element => {
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [brands, setBrands] = useState<BrandType[]>([]);
  const [productList, setProductList] = useState<ProductType[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const store = useCartStore();
  const isFocused = useIsFocused();
  const flatListRef = useRef<FlatList<ProductType>>(null);
  const [filterVisible, setFilterVisible] = useState(false);

  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<string>('');
  const [sort, setSort] = useState<string>('relevance');


  const getProductsList = async (reset = false) => {
      if (isFetching || !hasMore) return;
      setIsFetching(true);
      try {
        const res = await fetch(
          `${API_URL}:8080/api/products?limit=10&skip=${reset ? 0 : (page - 1) * 10}`
        );
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        const data = await res.json();
  
        if (Array.isArray(data.content) && data.content.length) {
          const uniqueProducts = (products: ProductType[]) => {
            const seen = new Set<number>();
            return products.filter(product => {
              if (seen.has(product.id)) return false;
              seen.add(product.id);
              return true;
            });
          };
  
          if (reset) {
            setProductList(uniqueProducts(data.content));
          } else {
            setProductList(prev => uniqueProducts([...prev, ...data.content]));
          }
          setPage(prev => prev + 1);
  
          // Nếu số lượng sản phẩm trả về nhỏ hơn limit, nghĩa là không còn dữ liệu
          if (data.content.length < 10 || data.last) {
            setHasMore(false);
          }
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error('Không lấy được danh sách sản phẩm!', error);
      } finally {
        setIsFetching(false);
      }
    };

  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', e => {
      const eventData = e.data as {scrollToTop?: boolean} | undefined;
      if (navigation.isFocused() && eventData?.scrollToTop) {
        flatListRef.current?.scrollToOffset({offset: 0, animated: true});
      }
    });
    return unsubscribe;
  }, [navigation]);

  const navigateToProductDetails = (product: ProductType) => {
    navigation.navigate('ProductDetails', {product});
  };

  const handleOnAddToCart = (
    product: ProductType,
    isProductInCart: boolean
  ) => {
    if (isProductInCart) {
      if (product.stock <= 0) {
        showOutOfStockToast(product.title);
        return;
      }
      store.removeFromCart(product.id);
      showProductRemovedToast(product.title);
    } else {
      showProductAddedToast(product.title);
      store.addToCart(product, 1);
    }
  };

  useEffect(() => {
    getProductsList();
  }, [isFocused]);

  useEffect(() => {
    const fetchCategories = async () => {
      setIsFetching(true);
      try {
        const response = await GET_ALL<CategoryType[]>('categories');
        setCategories(response);
      } catch (error) {
        // console.error('Lỗi lấy danh mục:', error);
      } finally {
        setIsFetching(false);
      }
    };
    fetchCategories();
    const fetchBrand = async () => {
      setIsFetching(true);
      try {
        const response = await GET_ALL<BrandType[]>('brands');
        setBrands(response);
      } catch (error) {
        // console.error('Lỗi lấy thương hiệu:', error);
      } finally {
        setIsFetching(false);
      }
    };
    fetchBrand();
  }, []);

  const handlePressCategory = (id: number) => {
    setSelectedCategoryId(prev => (prev === id ? null : id)); // Bỏ chọn nếu nhấn lần nữa
  };

  const handlePressBrand = (id: number) => {
    setSelectedBrandId(prev => (prev === id ? null : id)); // Bỏ chọn nếu nhấn lần nữa
  };

  const filteredProducts = productList.filter(product => {
    const matchesCategory = selectedCategoryId
      ? product.categoryId === selectedCategoryId
      : true;
    const matchesBrand = selectedBrandId
      ? product.brandId === selectedBrandId
      : true;
    return matchesCategory && matchesBrand;
  });

  const renderItemCategory = ({item}: {item: CategoryType}) => (
    <TouchableOpacity
      style={[
        styles.card,
        selectedCategoryId === item.id
          ? {backgroundColor: AppColors.PrimaryYellow}
          : {},
      ]}
      onPress={() => handlePressCategory(item.id)}>
      <View style={styles.textContainer}>
        <AppText fontSize="large" style={styles.categoryName}>
          {item.name}
        </AppText>
      </View>
    </TouchableOpacity>
  );
  const renderItemBrand = ({item}: {item: BrandType}) => (
    <TouchableOpacity
      style={[
        styles.card,
        selectedBrandId === item.id
          ? {backgroundColor: AppColors.PrimaryYellow}
          : {},
      ]}
      onPress={() => handlePressBrand(item.id)}>
      <View style={styles.textContainer}>
        <AppText fontSize="large" style={styles.categoryName}>
          {item.name}
        </AppText>
      </View>
    </TouchableOpacity>
  );

  const applyFilter = async () => {
  try {
    setIsFetching(true);

    setProductList([]);
    setPage(1);
    setHasMore(false); // filter => không infinite scroll
    setSelectedCategoryId(null);
    setSelectedBrandId(null);

    const params = new URLSearchParams();

    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (minRating) params.append('minRating', minRating);
    if (sort && sort !== 'relevance') params.append('sort', sort);

    const res = await fetch(
      `${API_URL}:8080/api/products/filter?${params.toString()}`
    );

    if (!res.ok) throw new Error('Lỗi lọc sản phẩm');

    const data = await res.json();
    setProductList(data);
    setHasMore(false); // vì filter không phân trang
    setFilterVisible(false);
  } catch (err) {
    console.error(err);
  } finally {
    setIsFetching(false);
  }
};

  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      {isFetching && (
                <View style={styles.loadingContainer}>
                  <LoadingSpinner size={80} />
                </View>
              )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 10 }}>
      <AppText fontSize="large">Lọc sản phẩm</AppText>

      <TouchableOpacity onPress={() => setFilterVisible(true)}>
        <AppText fontSize="huge">☰</AppText>
      </TouchableOpacity>
    </View>

      {filteredProducts.length > 0 ? (
        <ProductGridList
          ref={flatListRef}
          ListHeaderComponent={
            <>
              
              <View style={{height: 90, backgroundColor: AppColors.Grey, margin: 5, borderRadius: 15}}>
                <AppText style={{textAlign: 'center'}}>Danh mục</AppText>
                <FlatList
                  data={categories}
                  renderItem={renderItemCategory}
                  keyExtractor={item => item.id.toString()}
                  numColumns={1}
                  horizontal={true}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.grid}
                />
              </View>
              <View style={{height: 90, backgroundColor: AppColors.Grey, margin: 5, borderRadius: 15}}>
                <AppText style={{textAlign: 'center'}}>Thương hiệu</AppText>
                <FlatList
                  data={brands}
                  renderItem={renderItemBrand}
                  keyExtractor={item => item.id.toString()}
                  numColumns={1}
                  horizontal={true}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.grid}
                />
              </View>
            </>
          }
          productList={filteredProducts}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={() => {
                setPage(1);
                setHasMore(true);
                getProductsList(true);
              }}
              tintColor={AppColors.PrimaryBlue}
            />
          }
          onAddToCart={handleOnAddToCart}
          onProductPress={navigateToProductDetails}
          onEndReached={() => getProductsList()}
          onEndReachedThreshold={0.5}
        />
      ) : (
        <View>
          <View style={{height: 90, backgroundColor: AppColors.Grey, margin: 5, borderRadius: 15}}>
            <AppText style={{textAlign: 'center'}}>Danh mục</AppText>
            <FlatList
              data={categories}
              renderItem={renderItemCategory}
              keyExtractor={item => item.id.toString()}
              numColumns={1}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.grid}
            />
          </View>
          <View style={{height: 90, backgroundColor: AppColors.Grey, margin: 5, borderRadius: 15}}>
            <AppText style={{textAlign: 'center'}}>Thương hiệu</AppText>
            <FlatList
              data={brands}
              renderItem={renderItemBrand}
              keyExtractor={item => item.id.toString()}
              numColumns={1}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.grid}
            />
          </View>
          <View style={styles.divider} />
          <AppText fontSize="large" style={{textAlign: 'center'}}>Không có sản phẩm nào</AppText>
        </View>
      )}
      <Modal visible={filterVisible} animationType="slide">
  <MainContainer>
    <AppText fontSize="large" style={{ textAlign: 'center', marginBottom: 20 }}>
      Lọc sản phẩm
    </AppText>

    <AppText>Giá từ</AppText>
    <TextInput
      style={styles.input}
      keyboardType="numeric"
      value={minPrice}
      onChangeText={setMinPrice}
      placeholder="VD: 100.000đ"
      returnKeyType="done"
    />

    <AppText>Giá đến</AppText>
    <TextInput
      style={styles.input}
      keyboardType="numeric"
      value={maxPrice}
      onChangeText={setMaxPrice}
      placeholder="VD: 500.000đ"
      returnKeyType="done"
    />

    <AppText>Rating tối thiểu</AppText>
    <TextInput
      style={styles.input}
      keyboardType="numeric"
      value={minRating}
      onChangeText={setMinRating}
      placeholder="VD: 4"
      returnKeyType="done"
    />

    <AppText>Lọc theo</AppText>
    <View style={styles.sortRow}>
      {[
        { label: 'Giá ↑', value: 'price_asc' },
        { label: 'Giá ↓', value: 'price_desc' },
        { label: 'Rating', value: 'rating' },
        { label: 'Khuyến mãi', value: 'discount' },
        { label: 'Bán chạy', value: 'best_seller' },
      ].map(item => (
        <TouchableOpacity
          key={item.value}
          onPress={() => setSort(item.value)}
          style={[
            styles.sortButton,
            sort === item.value && { backgroundColor: AppColors.PrimaryBlue },
          ]}
        >
          <AppText color="LightWhite">{item.label}</AppText>
        </TouchableOpacity>
      ))}
    </View>

    {/* BUTTON */}
    <TouchableOpacity style={styles.applyButton} onPress={() => applyFilter()}>
      <AppText color="LightWhite">Áp dụng lọc</AppText>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.cancelButton}
      onPress={() => setFilterVisible(false)}
    >
      <AppText>Huỷ</AppText>
    </TouchableOpacity>
  </MainContainer>
</Modal>

    </MainContainer>
  );
};

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: 10,
  },
  card: {
    flex: 1,
    margin: 10,
    backgroundColor: AppColors.PrimaryBlue,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  textContainer: {
    alignItems: 'center',
  },
  categoryName: {
    fontWeight: 'bold',
    color: AppColors.LightWhite,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    marginHorizontal: 10,
    marginBottom: 10,
  },
  loadingContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -40 }],
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  input: {
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 10,
  padding: 10,
  marginBottom: 15,
},

sortRow: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  marginBottom: 20,
},

sortButton: {
  padding: 10,
  borderRadius: 10,
  backgroundColor: AppColors.Grey,
  margin: 5,
},

applyButton: {
  backgroundColor: AppColors.PrimaryBlue,
  padding: 15,
  borderRadius: 15,
  alignItems: 'center',
  marginBottom: 10,
},

cancelButton: {
  alignItems: 'center',
  padding: 10,
},

});
