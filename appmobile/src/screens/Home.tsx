import React, {useEffect, useState, useRef, JSX} from 'react';
import {
  // Alert,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  Image,
  View,
  Text,
} from 'react-native';
import {
  AppText,
  CartButtonWithIndicator,
  HorizontalBannerList,
  Spacer,
  ProductGridList,
} from '@app/components';
import Banner from '@app/components/banner/Banner';
import SearchBar from '@app/components/search/SearchBar';
import {FlexContainer, MainContainer, PaddingContainer} from '@app/containers';
import {useCartStore} from '@app/store';
import {AppScreensParamsList, ProductType} from '@app/types';
import {AppColors} from '@app/utils';
import {
  showOutOfStockToast,
  showProductAddedToast,
  showProductRemovedToast,
} from '@app/utils/functions';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {useIsFocused} from '@react-navigation/native';
import { useUserStore } from '@app/store/userStore';
import {API_URL} from '@app/api/apiService';

type HomeScreenProps = BottomTabScreenProps<AppScreensParamsList, 'HomeScreen'>;

export default ({navigation}: HomeScreenProps): JSX.Element => {
  const [productList, setProductList] = useState<ProductType[]>([]);
  const [latestProducts, setLatestProducts] = useState<ProductType[]>([]);
  const [page, setPage] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const flatListRef = useRef<FlatList<ProductType>>(null);
  const store = useCartStore();
  const isFocused = useIsFocused();
  const user = useUserStore(state => state.user);
  const createWaveAnimation = (text: string) => {
    return text.split('').map(() => new Animated.Value(0));
  };
  const startWaveAnimation = (charAnims: Animated.Value[]) => {
    const waveDuration = 300;
    const staggerTime = 100;
    const totalChars = charAnims.length;
    const totalAnimationTime = totalChars * staggerTime + waveDuration * 2;

    const runAnimation = () => {
      Animated.stagger(
        staggerTime,
        charAnims.map(anim =>
          Animated.sequence([
            Animated.timing(anim, {
              toValue: -10,
              duration: waveDuration,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: waveDuration,
              useNativeDriver: true,
            }),
          ])
        )
      ).start(() => {
        setTimeout(runAnimation, 4000 - totalAnimationTime);
      });
    };

    runAnimation();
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

  const WaveText = ({text}: {text: string}) => {
    const charAnims = useRef(createWaveAnimation(text)).current;

    useEffect(() => {
      startWaveAnimation(charAnims);
    }, []);

    return (
      <FlexContainer direction="row" position="center">
        {text.split('').map((char, index) => (
          <Animated.Text
            key={index}
            style={{
              transform: [{translateY: charAnims[index]}],
              fontSize: 22,
              fontWeight: 'bold',
              color: AppColors.PrimaryBlue,
            }}>
            {char}
          </Animated.Text>
        ))}
      </FlexContainer>
    );
  };

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [170, 110],
    extrapolate: 'clamp',
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    let greeting = '';

    if (hour >= 5 && hour < 12) greeting = 'Chào buổi sáng';
    else if (hour >= 12 && hour < 18) greeting = 'Chào buổi chiều';
    else greeting = 'Chào buổi tối';

    return `${greeting},`;
  };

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

  const getLatestProducts = async () => {
    try {
      const res = await fetch(`${API_URL}:8080/api/products/latest`);
      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      const data = await res.json();
      setLatestProducts(data);
    } catch (error) {
      console.error('Không lấy được danh sách sản phẩm mới nhất!', error);
    }
  };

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

  const handleSelectProduct = (product: ProductType) => {
    navigateToProductDetails(product);
  };

  useEffect(() => {
    getProductsList();
    getLatestProducts();
  }, [isFocused]);

  const renderProfileImage = () => {
    if (user.imageUrl) {
      if (user.imageUrl.includes('https')) {
        return (
          <Image source={{uri: user.imageUrl}} style={styles.profileImage} />
        );
      }
      return (
        <Image
          source={{uri: `${API_URL}/images/${user.imageUrl}`}}
          style={styles.profileImage}
        />
      );
    }
    return (
      <View style={styles.textAvatar}>
        <Text style={styles.avatarText}>
          {user.name ? user.name.charAt(0) : '?'}
        </Text>
      </View>
    );
  };

  return (
    <MainContainer
      style={styles.container}
      backgroundColor={AppColors.PureWhite}
      fillHeight>
      <Animated.View style={[styles.extendedHeader, {height: headerHeight}]}>
        <FlexContainer position="rowBetween" direction="row">
          <AppText
            style={styles.textHeader}
            color="PureWhite"
            fontFamily="ManropeRegular">
            {getGreeting()}
          </AppText>
          <AppText
            style={styles.textName}
            color="Yellow"
            fontFamily="ItaliannoRegular">
            {user.name}
          </AppText>
          <CartButtonWithIndicator
            quantity={store.cart.length || 0}
            onPress={() => navigation.navigate('Cart')}
          />
        </FlexContainer>
        {renderProfileImage()}

        <Spacer space={10} />

        <SearchBar scrollY={scrollY} onSelectProduct={handleSelectProduct} />
      </Animated.View>
      <ProductGridList
        ref={flatListRef}
        ListHeaderComponent={
          <>
            <Animated.View style={{height: 120}} />
            <Banner />
            <Spacer space={10} />
            {productList?.length ? (
              <PaddingContainer style={{paddingVertical: 0}}>
                <FlexContainer direction="row" position="center">
                  <PaddingContainer style={{paddingVertical: 0}}>
                    <WaveText text="Sản phẩm mới" />
                  </PaddingContainer>
                </FlexContainer>
                <Spacer space={20} />
              </PaddingContainer>
            ) : null}
            <HorizontalBannerList
              list={latestProducts}
              onPress={navigateToProductDetails}
            />
            <Spacer space={27} />
            {productList?.length ? (
              <PaddingContainer style={{paddingVertical: 0}}>
                <FlexContainer direction="row" position="center">
                  <PaddingContainer style={{paddingVertical: 0}}>
                    <WaveText text="Tất cả sản phẩm" />
                  </PaddingContainer>
                </FlexContainer>
                <Spacer space={20} />
              </PaddingContainer>
            ) : null}
          </>
        }
        productList={productList}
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
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false}
        )}
        onEndReached={() => getProductsList()}
        onEndReachedThreshold={0.5}
      />
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  extendedHeader: {
    backgroundColor: AppColors.PrimaryBlue,
    paddingHorizontal: 15,
    paddingTop: 60,
    zIndex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  container: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  textHeader: {
    fontSize: 14,
    top: -25,
    position: 'absolute',
  },
  textName: {
    fontSize: 30,
    marginLeft: 50,
  },
  profileImage: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'white',
    position: 'absolute',
    top: 60,
    left: 15,
    right: 0,
    bottom: 0,
  },
  textAvatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -35,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
