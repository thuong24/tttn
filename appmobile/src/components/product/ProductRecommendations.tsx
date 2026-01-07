import { FlatList, StyleSheet, View } from 'react-native';
import { AppText, Spacer } from '@app/components';
import { ProductType } from '@app/types';
import ProductCard from './ProductCard';
import { JSX } from 'react';

type ProductRecommendationsProps = {
  recommendations: ProductType[];
  onPress: (product: ProductType) => void;
  onAddToCart: (product: ProductType) => void;
  isProductAddedToCart?: (productId: number) => boolean;
};

export default ({
  recommendations,
  onPress,
  onAddToCart,
  isProductAddedToCart,
}: ProductRecommendationsProps): JSX.Element => {
  const renderRecommendationItem = ({ item }: { item: ProductType }) => (
    <ProductCard
      productDetails={item}
      isFavorite={false}
      onPress={onPress}
      onAddToCart={onAddToCart}
      isProductAddedToCart={isProductAddedToCart?.(item.id)}
      style={styles.recommendationItem}
    />
  );

  return (
    <View style={styles.container}>
      <AppText fontSize="medium" fontFamily="ManropeBold">
        Sản phẩm bạn có thể thích
      </AppText>
      <Spacer space={10} />
      <FlatList
        data={recommendations}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={renderRecommendationItem}
        keyExtractor={(item) => item.id.toString()}
        ItemSeparatorComponent={() => <Spacer space={10} between />}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  flatListContent: {
    paddingHorizontal: 10,
  },
  recommendationItem: {
    width: 150, // Giữ chiều rộng cố định
    height: 300, // Tăng chiều cao để có đủ không gian cho tên sản phẩm
  },
});