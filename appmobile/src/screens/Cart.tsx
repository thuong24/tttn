import {
  AppButton,
  AppText,
  CartProductQuantitySelector,
  QuickActionButton,
  Spacer,
} from '@app/components';
// import { ACTIVE_BUTTON_OPACITY } from '@app/constants';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { useCartStore } from '@app/store';
import { AppScreensParamsList } from '@app/types';
import { AppColors } from '@app/utils';
import { ArrowIcon } from '@assets/svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { JSX, useCallback, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  // TouchableOpacity,
  View,
  Dimensions,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { useUserStore } from '@app/store/userStore';
import {
  API_URL,
  OrderQRResponse,
  VerifyPaymentResponse,
} from '@app/api/apiService';
import Icon from 'react-native-vector-icons/FontAwesome';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

const RenderOrderDetailsText = ({
  title,
  value,
}: {
  title: string;
  value: string;
}): JSX.Element => {
  return (
    <>
      <FlexContainer direction="row" position="rowBetween">
        <AppText color="LightGrey">{title}</AppText>
        <AppText color="GreyDark" fontFamily="ManropeMedium">
          {`${value || 0} đ`}
        </AppText>
      </FlexContainer>
      <Spacer space={13} />
    </>
  );
};

type CartScreenProps = BottomTabScreenProps<AppScreensParamsList, 'Cart'>;

export default ({ navigation }: CartScreenProps) => {
  const store = useCartStore();
  const { accessToken, user } = useUserStore();

  const isCartEmpty = store.cart.length === 0;
  const DELIVERY_COST = 20;

  const [couponCode, setCouponCode] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState<boolean>(false);

  const getTotalCartPrice = (): number => {
    const totalCartPrice = store.cart.reduce((total, item) => {
      return total + item.quantity * item.product.price;
    }, 0);
    return totalCartPrice;
  };

  const getFinalPrice = (): number => {
    const total = getTotalCartPrice() + DELIVERY_COST;
    return total - discountAmount; // Tổng tiền sau khi giảm giá
  };

  const [isModalVisible, setModalVisible] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [orderCode, setOrderCode] = useState<string>('');
  const [isCheckingPayment, setIsCheckingPayment] = useState<boolean>(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState<boolean>(false);
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);

  const handleApplyCoupon = useCallback(async () => {
    if (!couponCode) {
      Alert.alert('Lỗi', 'Vui lòng nhập mã giảm giá!');
      return;
    }
    setIsApplyingCoupon(true);
    try {
      const totalPrice = getTotalCartPrice() + DELIVERY_COST;
  
      const response = await fetch(`${API_URL}:8080/api/coupons/apply-auto`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: accessToken ? `Bearer ${accessToken}` : '',
        },
        body: JSON.stringify({
          code: couponCode,
          totalPrice: totalPrice,
          userId: user?.id,
        }),
      });
  
      // Kiểm tra xem response body đã được đọc chưa
      if (response.bodyUsed) {
        throw new Error('Response body has already been consumed');
      }
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || 'Không thể áp dụng mã giảm giá');
      }
  
      const discount: number = data;
      setDiscountAmount(discount);
      Alert.alert('Thành công', `Mã giảm giá đã được áp dụng! Bạn được giảm ${discount.toLocaleString()} đ.`);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      Alert.alert('Lỗi', errorMessage || 'Không thể áp dụng mã giảm giá. Vui lòng thử lại.');
      setDiscountAmount(0); // Reset số tiền giảm nếu lỗi
    } finally {
      setIsApplyingCoupon(false);
    }
  }, [couponCode, accessToken, getTotalCartPrice, user?.id]);

  const handlePresentModalPress = async () => {
    if (isCartEmpty) {
      Alert.alert('Lỗi', 'Giỏ hàng trống!');
      return;
    }
    if (!user.address || user.address.trim() === '' || !user.phone || user.phone.trim() === '') {
      Alert.alert('Lỗi', 'Vui lòng cập nhật đầy đủ thông tin địa chỉ và số điện thoại trước khi đặt hàng!');
      navigation.navigate('UserInfoScreen');
      return;
    }

    let responseText = '';
    let responseStatus: number | null = null;

    try {
      const totalPrice = getFinalPrice();
      const orderDTO = {
        orderItems: store.cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
        })),
      };

      const requestData = {
        totalPrice,
        orderDTO,
      };

      const response = await fetch(`${API_URL}:8080/api/orders/qr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: accessToken ? `Bearer ${accessToken}` : '',
        },
        body: JSON.stringify(requestData),
      });

      responseStatus = response.status;
      responseText = await response.text();

      if (!response.ok) {
        throw new Error(
          `HTTP error! Status: ${responseStatus}, Message: ${responseText}`
        );
      }

      const data: OrderQRResponse = JSON.parse(responseText);
      const { qrCodeUrl: newQrCodeUrl, orderCode: newOrderCode } = data;

      setQrCodeUrl(newQrCodeUrl);
      setOrderCode(newOrderCode);
      setModalVisible(true);
    } catch (error: unknown) {

      const errorMessage =
        error instanceof Error ? error.message : String(error);

      if (
        errorMessage.includes('401') ||
        errorMessage.includes('Unauthorized')
      ) {
        Alert.alert(
          'Lỗi',
          'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
          [
            {
              text: 'OK',
              onPress: async () => {
                await useUserStore.getState().logout();
                navigation.navigate({
                  name: 'LoginScreen',
                  params: { key: 'LoginScreen' },
                });
              },
            },
          ]
        );
      } else if (responseText.includes('<')) {
        Alert.alert(
          'Lỗi',
          'Server không phản hồi đúng. Vui lòng kiểm tra kết nối hoặc liên hệ hỗ trợ.'
        );
      } else {
        Alert.alert('Lỗi', 'Không thể tạo mã QR. Vui lòng thử lại.');
      }
    }
  };

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setQrCodeUrl('');
    setOrderCode('');
    setIsCheckingPayment(false);
    setIsPaymentSuccess(false);
    setIsSendingEmail(false);
  }, []);

  const handlePaymentSuccessConfirm = async () => {
    setIsSendingEmail(true);

    try {
      // Chuẩn bị dữ liệu để gửi email
      const orderDetails = store.cart.map(item => ({
        productName: item.product.title,
        quantity: item.quantity,
        price: item.product.price.toString(),
      }));

      const finalPriceValue = getFinalPrice();
      const emailRequest = {
        userEmail: user.email,
        customerName: user.name,
        customerPhone: user.phone,
        customerAddress: user.address,
        orderCode: orderCode,
        orderDetailRequests: orderDetails,
        finalPrice: finalPriceValue.toString(),
        couponCode: couponCode || '',
        discountAmount: discountAmount.toString(),
      };

      // Gọi API gửi email xác nhận đơn hàng
      const response = await fetch(`${API_URL}:8080/api/orders/send-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: accessToken ? `Bearer ${accessToken}` : '',
        },
        body: JSON.stringify(emailRequest),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Không thể gửi email xác nhận đơn hàng.');
      }

      Alert.alert('Thành công', 'Email xác nhận đơn hàng đã được gửi!');
    } catch (error: unknown) {
      // const errorMessage = error instanceof Error ? error.message : String(error);
      Alert.alert('Thông báo', 'Không thể gửi email xác nhận đơn hàng. Vui lòng kiểm tra lại email.');
      // console.error('Error sending confirmation email:', errorMessage);
    } finally {
      setIsSendingEmail(false);
      handleCloseModal();
      store.clearCart();
      setDiscountAmount(0); // Reset mã giảm giá sau khi thanh toán thành công
      setCouponCode(''); // Reset mã nhập
      navigation.navigate('HomeScreen');
    }
  };

  const requestStoragePermission = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    return status === 'granted';
  };

  const handleSaveQRCode = async () => {
    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        Alert.alert('Lỗi', 'Không thể truy cập thư viện ảnh!');
        return;
      }

      const fileName = 'QRCode.png';
      const path = `${FileSystem.documentDirectory}${fileName}`;

      const downloadRes = await FileSystem.downloadAsync(qrCodeUrl, path);
      if (downloadRes.status === 200) {
        await MediaLibrary.createAssetAsync(path);
        Alert.alert('Thành công', 'Mã QR đã được lưu vào thư viện ảnh!');
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      console.error('Error saving QR code:', error);
      Alert.alert('Lỗi', 'Không thể lưu mã QR. Vui lòng thử lại.');
    }
  };

  const handleCheckPayment = useCallback(async () => {
    if (!orderCode) {
      Alert.alert('Lỗi', 'Không tìm thấy mã đơn hàng. Vui lòng thử lại.');
      return;
    }

    setIsCheckingPayment(true);

    try {
      const response = await fetch(
        `${API_URL}:8080/api/orders/verify-payment-async`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: accessToken ? `Bearer ${accessToken}` : '',
          },
          body: JSON.stringify({ orderCode }),
        }
      );

      const data: VerifyPaymentResponse = await response.json();

      if (data.status === 'PENDING' && data.taskId) {
        checkPaymentStatus(data.taskId);
      } else {
        setIsCheckingPayment(false);
        Alert.alert('Thông báo', data.message);
      }
    } catch (error: unknown) {
      console.error('Error starting payment verification:', error);
      setIsCheckingPayment(false);
      Alert.alert('Lỗi', 'Không thể khởi tạo kiểm tra thanh toán.');
    }
  }, [orderCode, accessToken]);

  const checkPaymentStatus = async (taskId: string) => {
    if (!taskId) {
      setIsCheckingPayment(false);
      Alert.alert('Lỗi', 'Task ID không hợp lệ.');
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}:8080/api/orders/check-payment-status/${taskId}`
      );
      const data: VerifyPaymentResponse = await response.json();

      if (data.status === 'SUCCESS') {
        setIsCheckingPayment(false);
        setIsPaymentSuccess(true);
      } else if (data.status === 'ERROR') {
        setIsCheckingPayment(false);
        Alert.alert('Thông báo', data.message);
      } else {
        setTimeout(() => checkPaymentStatus(taskId), 3000);
      }
    } catch (error: unknown) {
      console.error('Error checking payment status:', error);
      setIsCheckingPayment(false);
      Alert.alert('Lỗi', 'Không thể kiểm tra trạng thái thanh toán.');
    }
  };

  return (
    <MainContainer style={{ paddingHorizontal: 0 }} fillHeight>
      <PaddingContainer>
        <FlexContainer direction="row" position="start">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText
            fontSize="large"
            fontFamily="ManropeBold"
            style={{ marginLeft: 15 }}>
            Giỏ hàng
          </AppText>
          <Spacer space={17} between />
        </FlexContainer>
      </PaddingContainer>
      {isCartEmpty ? (
        <View style={styles.noItemsIndicator}>
          <PaddingContainer style={styles.noItems}>
            <AppText fontSize="extraLarge" style={{ textAlign: 'center' }}>
              Ôi không, bạn chưa mua sắm gì cả!
            </AppText>
          </PaddingContainer>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <PaddingContainer style={{ paddingVertical: 0 }}>
            <Spacer space={30} />
            {store.cart.map(({ product }, index) => {
              const isLastProduct = store.cart.length - 1 === index;
              return (
                <CartProductQuantitySelector
                  isLastProduct={isLastProduct}
                  key={product.id}
                  productDetails={product}
                />
              );
            })}
            {/* <Spacer space={10} />
            {!isCartEmpty ? (
              <FlexContainer position="end">
                <TouchableOpacity
                  activeOpacity={ACTIVE_BUTTON_OPACITY}
                  onPress={() => alert('Handle edit!')}>
                  <AppText color="PrimaryBlue">Edit</AppText>
                </TouchableOpacity>
              </FlexContainer>
            ) : null} */}
            <Spacer space={30} />
          </PaddingContainer>
        </ScrollView>
      )}

      {!isCartEmpty ? (
        <PaddingContainer style={styles.checkoutView}>
          <Spacer space={10} />
          <RenderOrderDetailsText
            title={`Tạm tính (${store.cart.length || 0}) sản phẩm`}
            value={getTotalCartPrice().toLocaleString()}
          />
          {/* Phần nhập mã giảm giá */}
          <FlexContainer direction="row" position="rowBetween">
            <TextInput
              style={styles.couponInput}
              placeholder="Nhập mã giảm giá nếu có"
              placeholderTextColor={AppColors.Grey}
              value={couponCode}
              onChangeText={setCouponCode}
            />
            <AppButton
              onPress={handleApplyCoupon}
              disabled={isApplyingCoupon}
              style={styles.applyButton}>
              {isApplyingCoupon ? (
                <ActivityIndicator size="small" color={AppColors.White} />
              ) : (
                <AppText color="White" fontSize="small">
                  Áp dụng
                </AppText>
              )}
            </AppButton>
          </FlexContainer>
          <Spacer space={10} />
          <RenderOrderDetailsText title="Vận chuyển" value={DELIVERY_COST.toLocaleString()} />
          {discountAmount > 0 && (
            <RenderOrderDetailsText
              title="Giảm giá"
              value={`-${discountAmount.toLocaleString()}`}
            />
          )}
          <RenderOrderDetailsText
            title="Tổng cộng"
            value={getFinalPrice().toLocaleString()}
          />
          <Spacer space={30} />
          <AppButton onPress={handlePresentModalPress}>Thanh toán</AppButton>
          <Spacer space={10} />
        </PaddingContainer>
      ) : null}

      <Modal
        visible={isModalVisible}
        onRequestClose={handleCloseModal}
        transparent={true}
        animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {isPaymentSuccess ? (
              // Modal xác nhận giao dịch thành công
              <>
                <Animatable.View
                  animation="zoomIn"
                  duration={1000}
                  style={styles.checkmarkContainer}>
                  <Icon name="check-circle" size={80} color={AppColors.Green} />
                </Animatable.View>
                <Spacer space={20} />
                <AppText
                  fontSize="large"
                  fontFamily="ManropeBold"
                  style={styles.modalTitle}>
                  Thanh toán thành công!
                </AppText>
                <AppText fontSize="medium" style={styles.successMessage}>
                  Cảm ơn bạn đã mua sắm! Đơn hàng của bạn đã được xác nhận.
                </AppText>
                <Spacer space={20} />
                <AppButton onPress={handlePaymentSuccessConfirm} disabled={isSendingEmail}>
                  {isSendingEmail ? (
                    <ActivityIndicator size="small" color={AppColors.White} />
                  ) : (
                    <AppText color="White">Quay về trang chủ</AppText>
                  )}
                </AppButton>
              </>
            ) : (
              // Modal mã QR và kiểm tra giao dịch
              <>
                <AppText
                  fontSize="large"
                  fontFamily="ManropeBold"
                  style={styles.modalTitle}>
                  Quét mã QR để thanh toán
                </AppText>
                {qrCodeUrl ? (
                  <Image
                    source={{
                      uri: qrCodeUrl,
                    }}
                    style={styles.qrImage}
                    resizeMode="contain"
                  />
                ) : (
                  <AppText>Đang tải mã QR...</AppText>
                )}
                <Spacer space={20} />
                {isCheckingPayment ? (
                  <FlexContainer direction="column" position="center">
                    <ActivityIndicator size="large" color={AppColors.PrimaryBlue} />
                    <Spacer space={10} />
                    <AppText fontSize="medium" fontFamily="ManropeBold">
                      Đang kiểm tra giao dịch...
                    </AppText>
                  </FlexContainer>
                ) : (
                  <>
                    <FlexContainer direction="row" position="rowBetween">
                      <AppButton onPress={handleSaveQRCode} disabled={!qrCodeUrl}>
                        Lưu QR
                      </AppButton>
                      <AppButton onPress={handleCloseModal} style={styles.closeButton}>
                        Huỷ
                      </AppButton>
                    </FlexContainer>
                    <Spacer space={10} />
                    <AppButton onPress={handleCheckPayment} disabled={isCheckingPayment}>
                      Xác nhận thanh toán
                    </AppButton>
                  </>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  checkoutView: {
    backgroundColor: AppColors.LightWhite,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: width * 0.9,
    backgroundColor: AppColors.White,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    marginBottom: 20,
    textAlign: 'center',
  },
  qrImage: {
    width: width * 0.7,
    height: width * 0.7,
  },
  closeButton: {
    backgroundColor: AppColors.GreyDark,
    marginLeft: 20,
  },
  successMessage: {
    textAlign: 'center',
    color: AppColors.GreyDark,
  },
  checkmarkContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  couponInput: {
    flex: 1,
    height: 40,
    borderColor: AppColors.GreyLight,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginRight: 10,
    color: AppColors.GreyDark,
  },
  applyButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
