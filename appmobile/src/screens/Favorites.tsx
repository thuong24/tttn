import {AppText, ProductGridList} from '@app/components';
import {MainContainer, PaddingContainer} from '@app/containers';
import {useCartStore} from '@app/store';
import {AppScreensParamsList, ProductType} from '@app/types';
import {AppColors} from '@app/utils';
import {
  showOutOfStockToast,
  showProductAddedToast,
  showProductRemovedToast,
} from '@app/utils/functions';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import React, { JSX } from 'react';
import {StyleSheet, View} from 'react-native';

type FavoritesScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'FavoritesScreen'
>;

export default ({navigation}: FavoritesScreenProps): JSX.Element => {
  const store = useCartStore();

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

  const areFavoritesEmpty = store.favorites.length === 0;

  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      {areFavoritesEmpty ? (
        <View style={styles.noItemsIndicator}>
          <PaddingContainer style={styles.noItems}>
            <AppText fontSize="extraLarge">
              Có vẻ như bạn chưa thích gì cả!
            </AppText>
          </PaddingContainer>
        </View>
      ) : (
        <ProductGridList
          style={{paddingTop: 20}}
          productList={
            store.favorites?.length
              ? store.favorites.map(favorite => ({
                  ...favorite,
                  isFavorite: true,
                }))
              : []
          }
          onAddToCart={handleOnAddToCart}
          onProductPress={navigateToProductDetails}
        />
      )}
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  noItemsIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noItems: {
    paddingHorizontal: 10,
    backgroundColor: AppColors.LightWhite,
    borderRadius: 30,
  },
});
