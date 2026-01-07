import { API_URL } from '@app/api/apiService';
import {
  AppButton,
  AppText,
  CartButtonWithIndicator,
  ImageCarousel,
  QuickActionButton,
  Spacer,
  StarRatingViewer,
} from '@app/components';
import ProductRecommendations from '@app/components/product/ProductRecommendations';
import {FlexContainer, MainContainer, PaddingContainer} from '@app/containers';
import {useCartStore} from '@app/store';
import { useUserStore } from '@app/store/userStore';
import {AppScreensParamsList, ProductType} from '@app/types';
import {AppColors} from '@app/utils';
import {
  showOutOfStockToast,
  showProductAddedToast,
  showProductRemovedToast,
  showToast,
} from '@app/utils/functions';
import {ArrowIcon, HeartIcon} from '@assets/svg';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import React, {JSX, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Vibration,
  View,
  Image,
  Text,
  Alert,
} from 'react-native';

const PriceAndDiscountIndicator = ({
  price,
  discount,
  stock,
}: {
  price: string;
  discount?: number;
  stock: number;
}): JSX.Element => {
  return (
    <FlexContainer position="start" direction="row">
      <AppText color="PrimaryBlue" fontFamily="ManropeBold">{`${
        price || 0
      } đ`}</AppText>
      <Spacer space={10} between />
      <View style={styles.discountTextHolder}>
        <AppText color="PureWhite">{`Số lượng: ${stock}`}</AppText>
      </View>
      <Spacer space={10} between />
      <View style={styles.discountTextHolder}>
        <AppText color="PureWhite">{`Giảm ${discount}%`}</AppText>
      </View>
    </FlexContainer>
  );
};

const UserComment = ({ review }: { review: { id: number; rating: number; comment: string; reviewerName: string; reviewerEmail: string; avatar: string; date: string } }) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const { user, accessToken } = useUserStore(state => ({
    user: state.user,
    accessToken: state.accessToken,
  }));
  const userId = user?.id;

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!userId || !accessToken) {
        return;
      }
      try {
        const countRes = await fetch(`${API_URL}:8080/api/review/${review.id}/like-count`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
        if (!countRes.ok) {
          const errorText = await countRes.text();
          throw new Error(`Không thể lấy số lượt thích: ${countRes.status}, ${errorText}`);
        }
        const countData = await countRes.json();
        setLikeCount(countData);

        const likeStatusRes = await fetch(`${API_URL}:8080/api/review/${review.id}/is-liked?userId=${userId}`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        });
        if (!likeStatusRes.ok) {
          const errorText = await likeStatusRes.text();
          throw new Error(`Không thể lấy trạng thái: ${likeStatusRes.status}, ${errorText}`);
        }
        const likeStatusData = await likeStatusRes.json();
        setLiked(likeStatusData.liked);
      } catch (error) {
        console.error('Error fetching initial like data:', error);
      }
    };
    fetchInitialData();
  }, [review.id, userId, accessToken]);

  const handleLike = async () => {
    if (!userId || !accessToken) {
      showToast('Lỗi', 'Bạn cần đăng nhập để thích đánh giá này!');
      return;
    }
    try {
      const res = await fetch(`${API_URL}:8080/api/reviews/${review.id}/like?userId=${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to toggle like: ${res.status}, ${errorText}`);
      }
      const data = await res.json();
      setLikeCount(data.likeCount);
      setLiked(data.liked);
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      // console.error('Error toggling like:', error);
      showToast('Lỗi', 'Không thể thực hiện thao tác thích!');
    }
  };

  const renderProfileImage = () => {
      if (review.avatar) {
        if (review.avatar.includes('https')) {
          return (
            <Image source={{uri: review.avatar}} style={styles.avatar} />
          );
        }
        return (
          <Image
            source={{uri: `${API_URL}/images/${review.avatar}`}}
            style={styles.avatar}
          />
        );
      }
      return (
            <View style={styles.textAvatar}>
              <Text style={styles.avatarText}>
                {review.reviewerName ? review.reviewerName.charAt(0) : '?'}
              </Text>
            </View>
          );
    };

  return (
    <View style={styles.userComment} key={refreshKey}>
      <FlexContainer direction="row" position="rowBetween"> 
      <FlexContainer direction="row" position="start">
        {renderProfileImage()}
        <AppText style={{ marginLeft: 10 }}>{review.reviewerName}</AppText>
      </FlexContainer>
      <FlexContainer direction="row" position="end"> 
      <QuickActionButton onPress={handleLike}>
          <HeartIcon
            height={20}
            width={20}
            fill={liked ? AppColors.LightOrange : 'none'}
            stroke={liked ? 'none' : AppColors.GreyDark}
          />
        </QuickActionButton>
        <AppText style={{ marginLeft: 5 }}>{likeCount}</AppText>
        </FlexContainer>
      </FlexContainer>
      <Spacer space={5} />
      <StarRatingViewer rating={review.rating} />
      <Spacer space={5} />
      <AppText color="GreyDarkLight">{review.comment}</AppText>
    </View>
  );
};

type ProductDetailsScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'ProductDetails'
>;

export default ({navigation, route}: ProductDetailsScreenProps) => {
  const product = route.params?.product;
  const productId = product?.id;

  const store = useCartStore();
  const {accessToken, user, logout} = useUserStore();
  const [productDetails, setProductDetails] = useState<ProductType>();
  const [visibleCommentsCount, setVisibleCommentsCount] = useState<number>(5);
  const [recommendations, setRecommendations] = useState<ProductType[]>([]);

  const isProductInCart = store.cart.length
    ? store.cart.some(product => product.product.id === productDetails?.id)
    : false;

  const getProductDetails = async (productId: number) => {
    if (productId) {
      try {
        const res = await fetch(`${API_URL}:8080/api/products/${productId}`);
        const productData = await res.json();

        if (
          Object.keys(productData).length &&
          Object.hasOwn(productData, 'id')
        ) {
          const updatedProductDetails: ProductType = {
            ...productData,
            isFavorite: store.favorites.some(
              favorite => favorite.id === productData.id
            ),
          };
          setProductDetails(updatedProductDetails);
        }
      } catch (error) {
        // console.error('Failed to get product details!', error);
      }
    }
  };

  const handleAddToCart = () => {
    if (productDetails) {
      if (isProductInCart) {
        if (product.stock <= 0) {
          showOutOfStockToast(product.title);
          return;
        }
        store.removeFromCart(productDetails.id);
        showProductRemovedToast(productDetails.title);
      } else {
        showProductAddedToast(productDetails.title);
        store.addToCart(productDetails, 1);
      }
    }
  };

  const handleOnBuyNow = () => {
    if (productDetails) {
      if (product.stock <= 0) {
        showOutOfStockToast(product.title);
        return;
      }
      store.addToCart(productDetails, 1);
      navigation.navigate('Cart');
    }
  };

  const isProductLoaded =
    productDetails &&
    !!productDetails?.id &&
    !!productDetails.title &&
    !!productDetails.price;

  const isProductInFavorites = useMemo(() => {
    if (productDetails) {
      return store.favorites.some(product => product.id === productDetails.id);
    }
  }, [store.favorites.length, productDetails?.isFavorite]);

  const handleOnFavorite = () => {
    if (productDetails) {
      if (isProductInFavorites) {
        store.removeFromFavorites(productDetails.id);
      } else {
        store.addToFavorites(productDetails);
        Vibration.vibrate(5);
        showToast(
          'Đã thêm vào mục yêu thích',
          `${productDetails.title} đã được thêm vào mục yêu thích của bạn!`
        );
      }
    }
  };

  const handleShowMoreComments = () => {
    setVisibleCommentsCount(prev => prev + 5);
  };

  useEffect(() => {
  if (!productId) return;

  setProductDetails(undefined);
  setVisibleCommentsCount(5);
  getProductDetails(productId);
}, [productId]);


  useEffect(() => {
    if (!user?.id || !accessToken) return;
    const fetchRecommendations = async () => {
      if (user?.id && accessToken) {
        try {
          const response = await fetch(`${API_URL}:8080/api/product/recommendations?userId=${user.id}`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
          if (response.status === 401 || response.status === 403) {
            Alert.alert(
              'Xin lỗi',
              'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
              [
                {
                  text: 'OK',
                  onPress: async () => {
                    await logout();

                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'LoginScreen' }],
                    });
                  },
                },
              ]
            );
            return;
          }
          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch recommendations: ${errorText}`);
          }
          const data = await response.json();
          setRecommendations(data);
        } catch (error) {
          console.error('Error fetching recommendations:', error);
        }
      }
    };
    fetchRecommendations();
  }, [user?.id, accessToken]);

  const handleProductPress = (product: ProductType) => {
    navigation.navigate('ProductDetails', { product });
  };

  const isProductAddedToCart = (productId: number) => {
    return store.cart.some(item => item.product.id === productId);
  };

  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      <PaddingContainer style={{paddingVertical: 0}}>
        <FlexContainer direction="row" position="rowBetween">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText fontSize="large" fontFamily="ManropeBold">
            Chi tiết sản phẩm
          </AppText>
          <CartButtonWithIndicator
            quantity={store.cart.length || 0}
            onPress={() => navigation.navigate('Cart')}
            cartIconColor={AppColors.GreyDark}
          />
        </FlexContainer>
      </PaddingContainer>
      <Spacer space={10} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{flex: 1}}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => getProductDetails(productId)}
            tintColor={AppColors.PrimaryBlue}
          />
        }>
        {isProductLoaded ? (
          <View>
            <PaddingContainer>
              <AppText fontSize="extraLarge" fontFamily="ManropeBold">
                {productDetails?.title}
              </AppText>
              <Spacer space={10} />
              <StarRatingViewer rating={productDetails?.rating} />
              <Spacer space={15} />
            </PaddingContainer>

            <View>
              <View style={styles.favoriteButtonHolder}>
                <QuickActionButton
                  onPress={handleOnFavorite}
                  style={styles.favoriteButton}>
                  <HeartIcon
                    height={27}
                    width={27}
                    stroke={
                      productDetails.isFavorite ? 'none' : AppColors.GreyDark
                    }
                    fill={
                      productDetails.isFavorite ? AppColors.LightOrange : 'none'
                    }
                  />
                </QuickActionButton>
              </View>
              <ImageCarousel images={productDetails.images} />
            </View>
            <Spacer space={26} />
            <PaddingContainer>
              <PriceAndDiscountIndicator
                price={productDetails.price.toLocaleString()}
                discount={productDetails.discountPercentage}
                stock={productDetails.stock}
              />
              <Spacer space={26} />
              <FlexContainer direction="row" position="center">
                <AppButton
                  style={styles.addToCartButton}
                  onPress={handleAddToCart}
                  color="PrimaryBlue">
                  {isProductInCart ? 'Xoá khỏi giỏ' : 'Thêm vào giỏ'}
                </AppButton>
                <Spacer space={20} between />
                <AppButton onPress={handleOnBuyNow} style={{flex: 1}}>
                  Mua ngay
                </AppButton>
              </FlexContainer>
              <Spacer space={20} />
              <AppText>Mô tả</AppText>
              <Spacer space={6} />
              <AppText color="GreyLightest">
                {productDetails.description || ''}
              </AppText>
              <Spacer space={20} />
              <View>
                <FlexContainer direction="row" position="rowBetween">
                  <AppText fontSize="medium">
                    Đánh giá của khách hàng ({productDetails.reviews?.length || 0})
                  </AppText>
                </FlexContainer>
                <Spacer space={5} />
                <AppText fontSize="medium">
                  {productDetails.rating}
                  <AppText fontSize="small" color="GreyLightest">
                    {' '}
                    /5{' '}
                  </AppText>
                  <AppText
                    style={{marginRight: 3}}
                    color="PrimaryYellow"
                    fontSize="regular"
                    fontFamily="ManropeBold">
                    ★ ★ ★ ★ ★
                  </AppText>
                </AppText>
                <Spacer space={10} />
                {productDetails.reviews && productDetails.reviews.length > 0 ? (
                  <>
                    {productDetails.reviews.slice(0, visibleCommentsCount).map((review, index) => (
                      <UserComment key={index} review={review} />
                    ))}
                    {productDetails.reviews.length > visibleCommentsCount && (
                      <AppButton
                        style={styles.showMoreButton}
                        onPress={handleShowMoreComments}
                      >
                        Xem thêm
                      </AppButton>
                    )}
                  </>
                ) : (
                  <AppText color="GreyLightest">Chưa có đánh giá nào.</AppText>
                )}
                
              </View>
              
              <Spacer space={30} />
              {recommendations.length > 0 && (
                <>
                  <ProductRecommendations
                    recommendations={recommendations}
                    onPress={handleProductPress}
                    onAddToCart={(product) => {
                      store.addToCart(product, 1);
                      showProductAddedToast(product.title);
                      Vibration.vibrate(100);
                    }}
                    isProductAddedToCart={isProductAddedToCart}
                  />
                  <Spacer space={20} />
                </>
              )}
              <Spacer space={100} />
            </PaddingContainer>
          </View>
        ) : (
          <ActivityIndicator color={AppColors.PrimaryBlue} />
        )}
      </ScrollView>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  discountTextHolder: {
    paddingVertical: 4,
    paddingHorizontal: 15,
    borderRadius: 100,
    backgroundColor: AppColors.PrimaryBlue,
  },
  addToCartButton: {
    borderWidth: 1,
    borderColor: AppColors.PrimaryBlue,
    backgroundColor: undefined,
    flex: 1,
  },
  favoriteButton: {
    borderRadius: 20,
    backgroundColor: AppColors.PureWhite,
    height: 45,
    width: 45,
  },
  favoriteButtonHolder: {
    position: 'absolute',
    zIndex: 1,
    right: 15,
    top: 0,
  },
  userComment: {
    marginBottom: 10,
    borderWidth: 1,
    borderColor: AppColors.Grey,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: AppColors.PrimaryBlue,
  },
  textAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  showMoreButton: {
    backgroundColor: AppColors.PrimaryBlue,
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
});
