import { useCartStore } from '@app/store';
import { ProductType } from '@app/types';
import React from 'react';
import { FlatList, FlatListProps } from 'react-native';
import ProductCard from './ProductCard';

// Định nghĩa props cho ProductGridList
interface ProductGridListProps extends FlatListProps<ProductType> {
  productList: ProductType[];
  onAddToCart: (product: ProductType, isProductInCart: boolean) => void;
  onProductPress: (product: ProductType) => void;
}

// Dùng forwardRef để hỗ trợ ref
const ProductGridList = React.forwardRef<FlatList<ProductType>, Omit<ProductGridListProps, 'renderItem' | 'data'>>(
  (
    {
      productList,
      onAddToCart,
      onProductPress,
      ...remainingProps
    },
    ref
  ) => {
    const store = useCartStore();

    return (
      <FlatList
        ref={ref} // Chuyển ref vào FlatList
        {...remainingProps}
        contentContainerStyle={{ paddingBottom: 50 }}
        initialNumToRender={10}
        showsVerticalScrollIndicator={true}
        keyExtractor={product => product.id.toString()}
        numColumns={2}
        data={productList}
        renderItem={({ item: product }) => {
          const isProductInCart = store.cart.some(
            item => product.id === item?.product?.id // Đảm bảo truy cập đúng nếu cart có cấu trúc phức tạp
          );
          return (
            <ProductCard
              isProductAddedToCart={isProductInCart}
              onAddToCart={() => onAddToCart(product, isProductInCart)}
              onPress={() => onProductPress(product)}
              isFavorite={product.isFavorite || false}
              productDetails={product}
            />
          );
        }}
      />
    );
  }
);

export default ProductGridList;