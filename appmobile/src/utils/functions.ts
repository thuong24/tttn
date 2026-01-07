import Toast from 'react-native-toast-message';

const showToast = (text1: string, text2?: string) => {
  Toast.show({
    type: 'info',
    text1: text1,
    text2: text2,
    autoHide: true,
    visibilityTime: 2000,
    topOffset: 60,
    position: 'top',
  });
};

const showProductRemovedToast = (productName: string) => {
  showToast(
    'Sản phẩm đã bị xóa',
    `${productName} đã bị xóa khỏi giỏ hàng của bạn!`
  );
};

const showProductAddedToast = (productName: string) => {
  showToast('Đã thêm sản phẩm', `${productName} đã được thêm vào giỏ hàng của bạn!`);
};

const showOutOfStockToast = (productName: string) => {
  showToast(
    'Hết hàng',
    `Rất tiếc, ${productName} hiện đã hết hàng!`
  );
};
export {showToast, showProductAddedToast, showProductRemovedToast, showOutOfStockToast};