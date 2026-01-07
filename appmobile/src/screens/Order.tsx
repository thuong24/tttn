import {API_URL} from '@app/api/apiService';
import {
  AppButton,
  AppInput,
  AppText,
  QuickActionButton,
  Spacer,
} from '@app/components';
import {FlexContainer, MainContainer, PaddingContainer} from '@app/containers';
import { useUserStore } from '@app/store/userStore';
import {AppScreensParamsList, ProductType} from '@app/types';
import {AppColors} from '@app/utils';
import {ArrowIcon} from '@assets/svg';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import React, {JSX, useEffect, useState} from 'react';
import {
  StyleSheet,
  FlatList,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  Keyboard,
  Alert,
} from 'react-native';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import ProductFallbackImage from '@assets/images/ProductFallbackImage.png';
import Icon from 'react-native-vector-icons/FontAwesome5';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCartStore } from '@app/store';

type OrderScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'OrderScreen'
>;

type OrderItemDTO = {
  id: number;
  title: string;
  thumbnail: string;
  productId: number;
  quantity: number;
  price: number;
  reviewed: boolean;
};

type OrderDTO = {
  id: number;
  userId: number;
  orderItems: OrderItemDTO[];
  totalPrice: number;
  orderCode: string;
  status: string;
  createdDate: string;
};

type OrderStatusHistory = {
  id: number;
  orderId: number;
  status: string;
  timestamp: string;
};

const statusData = [
  {key: 'PENDING_CONFIRMATION', label: 'Đang chờ xác nhận'},
  {key: 'PROCESSING', label: 'Đang xử lý'},
  {key: 'SHIPPED', label: 'Đang giao hàng'},
  {key: 'DELIVERED', label: 'Đã giao'},
  {key: 'CANCELLED', label: 'Đã hủy'},
  {key: 'RETURN_REQUESTED', label: 'Trả hàng'},
  {key: 'RETURNED', label: 'Đã hoàn tiền'},
];

export default ({navigation}: OrderScreenProps): JSX.Element => {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [error, setError] = useState<string | null>(null);
  const {accessToken, user} = useUserStore();
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>(
    'PENDING_CONFIRMATION'
  );
  const [statusHistory, setStatusHistory] = useState<OrderStatusHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const cartStore = useCartStore();

  const fetchOrders = async () => {
    setIsLoading(true); 
    try {
      // setLoading(true);
      setError(null);

      const userId = user.id;
      const response = await fetch(
        `${API_URL}:8080/api/orders/user/${userId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Không thể lấy danh sách đơn hàng');
      }

      const data: OrderDTO[] = await response.json();
      const filteredOrders = data.filter(
        order =>
          order.status === statusData.find(s => s.key === selectedStatus)?.label
      );
      setOrders(filteredOrders);
    } catch (err: unknown) {
      console.error('Error fetching orders:', err);
      if (err instanceof Error) {
        setError(err.message || 'Đã xảy ra lỗi khi lấy danh sách đơn hàng');
      } else {
        setError('Đã xảy ra lỗi khi lấy danh sách đơn hàng');
      }
    } finally {
      setIsLoading(false); 
    }
  };

  const fetchStatusHistory = async (orderId: number) => {
    setIsLoading(true); 
    try {
      const response = await fetch(`${API_URL}:8080/api/orders/${orderId}/status-history`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch status history');
      }
      const data = await response.json();
      setStatusHistory(data);
    } catch (error) {
      console.error('Error fetching status history:', error);
      Alert.alert('Lỗi', 'Không thể tải lịch sử trạng thái.');
    }finally {
      setIsLoading(false); 
    }
  };

  // Gọi API để gửi đánh giá
  const submitReview = async () => {
    if (!selectedProductId || rating === 0 || !comment) {
      alert('Vui lòng chọn rating và nhập bình luận!');
      return;
    }

    const reviewData = {
      product: {
        id: selectedProductId,
      },
      user: {
        id: user?.id,
      },
      rating: rating,
      comment: comment,
      orderId: selectedOrder?.id,
    };
    setIsLoading(true); 
    try {
      const response = await fetch(`${API_URL}:8080/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Không thể gửi đánh giá: ${errorText}`);
      }

      const result = await response.json();
      setOrders(prevOrders =>
        prevOrders.map(order => {
          if (order.id === selectedOrder?.id) {
            return {
              ...order,
              orderItems: order.orderItems.map(item =>
                item.productId === selectedProductId
                  ? {...item, reviewed: true}
                  : item
              ),
            };
          }
          return order;
        })
      );

      setShowReviewModal(false);
      setRating(0);
      setComment('');
      setSelectedProductId(null);
      alert(
        `Đánh giá đã được gửi thành công! Bạn nhận được ${result.accumulate || 0} điểm tích lũy.`
      );
      fetchOrders();
    } catch (err: unknown) {
      console.error('Error submitting review:', err);
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert('Đã xảy ra lỗi không xác định khi gửi đánh giá');
      }
    }
    finally {
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    if (user?.id) fetchOrders();
  }, [selectedStatus]);

  const renderStatusItem = ({item}: {item: {key: string; label: string}}) => {
    const isSelected = selectedStatus === item.key;
    return (
      <TouchableOpacity
        style={[styles.statusButton, isSelected && styles.statusButtonSelected]}
        onPress={() => setSelectedStatus(item.key)}>
        <AppText
          fontSize="medium"
          fontFamily="ManropeBold"
          color={isSelected ? 'PureWhite' : 'GreyDark'}>
          {item.label}
        </AppText>
      </TouchableOpacity>
    );
  };

  const renderOrderItem = ({item}: {item: OrderDTO}) => {
    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => { fetchStatusHistory(item.id); setSelectedOrder(item);}}>
        <FlexContainer
          direction="column"
          position="start"
          style={styles.orderHeader}>
          <AppText fontSize="medium" fontFamily="ManropeBold">
            Mã đơn hàng: {item.orderCode}
          </AppText>
        </FlexContainer>

        <AppText fontSize="small" color="GreyDark">
          Ngày mua: {new Date(item.createdDate).toLocaleString()}
        </AppText>

        <FlexContainer
          direction="row"
          position="end"
          style={styles.orderFooter}>
          <AppText fontSize="medium" fontFamily="ManropeBold">
            Tổng tiền: {item.totalPrice.toLocaleString()} VNĐ
          </AppText>
        </FlexContainer>
      </TouchableOpacity>
    );
  };

  const handleDeleteOrder = async () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc chắn muốn huỷ đơn hàng này không?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Đồng ý',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true); 
            try {
              const response = await fetch(
                `${API_URL}:8080/api/orders/${selectedOrder?.id}/cancel`,
                {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                  },
                }
              );
  
              if (!response.ok) {
                throw new Error('Có lỗi xảy ra khi huỷ đơn hàng!');
              }
  
              Alert.alert('Huỷ thành công!', 'Đơn hàng của bạn đã được huỷ. Vui lòng chờ xử lý hoàn tiền');
              
              // Gọi hàm cập nhật danh sách đơn hàng
              fetchOrders(); 
  
              // Đóng modal chi tiết đơn hàng nếu có
              setSelectedOrder(null);
            } catch (error) {
              if (error instanceof Error) {
                Alert.alert('Lỗi!', error.message);
              } else {
                Alert.alert('Lỗi!', 'Đã xảy ra lỗi không xác định!');
              }
            } finally {
              setIsLoading(false); 
            }
          },
        },
      ]
    );
  };
  
  const handleReturnRequest = async () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc chắn muốn gửi yêu cầu trả hàng cho đơn hàng này không?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Đồng ý',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              const response = await fetch(
                `${API_URL}:8080/api/orders/${selectedOrder?.id}/request-return`,
                {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                  },
                }
              );

              if (!response.ok) {
                throw new Error('Có lỗi xảy ra khi yêu cầu trả hàng!');
              }

              Alert.alert('Yêu cầu trả hàng thành công!', 'Đơn hàng của bạn đã được gửi yêu cầu trả hàng. Vui lòng chờ xử lý.');

              // Gọi hàm cập nhật danh sách đơn hàng
              fetchOrders();

              // Đóng modal chi tiết đơn hàng nếu có
              setSelectedOrder(null);
            } catch (error) {
              if (error instanceof Error) {
                Alert.alert('Lỗi!', error.message);
              } else {
                Alert.alert('Lỗi!', 'Đã xảy ra lỗi không xác định!');
              }
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleReorder = async (order: OrderDTO) => {
    try {
      setIsLoading(true);

      for (const item of order.orderItems) {
        const product: ProductType = {
          id: item.productId,
          title: item.title,
          thumbnail: item.thumbnail,
          price: item.price,
        } as ProductType;

        cartStore.addToCart(product, item.quantity);
      }

      setSelectedOrder(null);
      navigation.navigate('Cart');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mua lại đơn hàng');
    } finally {
      setIsLoading(false);
    }
  };

  const renderOrderDetail = (order: OrderDTO) => {
    const statusLabels = {
      PENDING_CONFIRMATION: 'Đang chờ xác nhận',
      PROCESSING: 'Đang xử lý',
      SHIPPED: 'Đang giao hàng',
      DELIVERED: 'Đã giao',
      CANCELLED: 'Đã hủy',
      RETURN_REQUESTED: 'Trả hàng',
      RETURNED: 'Đã hoàn tiền',
    };
  
    const timelineData = statusHistory.map(item => {
      const rawDate = item.timestamp;
      const formattedTime = new Date(item.timestamp).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const statusLabel = statusLabels[item.status as keyof typeof statusLabels] || item.status;
      const description = `Cập nhật lúc ${new Date(item.timestamp).toLocaleTimeString('vi-VN')}`;
      return {
        rawTime: rawDate,
        time: formattedTime,
        title: statusLabel,
        description: description,
      };
    });

    //set thời gian trả hàng 7d
    const isWithin7Days = (date?: string | Date): boolean => {
      if (!date) return false;
      const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
      const targetTime = new Date(date).getTime();
      if (isNaN(targetTime)) return false;
      return Date.now() - targetTime <= SEVEN_DAYS;
    };

    return (
      <ScrollView style={styles.modalContent}>
        <FlexContainer direction="column" position="columnBetween">
          <AppText
            fontSize="large"
            fontFamily="ManropeBold"
            style={styles.modalTitle}>
            Chi tiết đơn hàng
          </AppText>
          <AppText fontSize="medium" style={{marginBottom: 10}}>
            Mã đơn hàng: {order.orderCode}
          </AppText>
          <AppText
            fontSize="medium"
            fontFamily="ManropeBold"
            style={{textAlign: 'center'}}>
            Danh sách sản phẩm:
          </AppText>
          {order.orderItems.map(orderItem => (
            <FlexContainer
              key={orderItem.id}
              direction="row"
              position="rowBetween"
              style={styles.orderItem}>
              <Image
                source={
                  orderItem.thumbnail
                    ? {uri: orderItem.thumbnail}
                    : ProductFallbackImage
                }
                style={{height: 40, width: 40, marginRight: 10}}
                borderRadius={10}
              />
              <FlexContainer position="start" style={{flex: 1}}>
                <AppText
                  fontSize="small"
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  Sản phẩm: {orderItem.title}
                </AppText>
                <AppText fontSize="small">
                  Số lượng: {orderItem.quantity}
                </AppText>
                <AppText fontSize="small">
                  Giá: {orderItem.price.toLocaleString()} VNĐ
                </AppText>
              </FlexContainer>
              {order.status === 'Đã giao' && !orderItem.reviewed && (
                <QuickActionButton
                  onPress={() => {
                    setSelectedProductId(orderItem.productId);
                    setSelectedOrder(null);
                    setShowReviewModal(true);
                  }}
                  style={{padding: 0, marginLeft: 10}}>
                  <Icon name="edit" size={16} color={AppColors.PrimaryBlue} />
                </QuickActionButton>
              )}
            </FlexContainer>
          ))}

          <FlexContainer
            direction="row"
            position="end"
            style={styles.orderFooter}>
            <AppText fontSize="medium" fontFamily="ManropeBold">
              Tổng tiền: {order.totalPrice.toLocaleString()} VNĐ
            </AppText>
          </FlexContainer>

          <AppText
          fontSize="medium"
          fontFamily="ManropeBold"
          style={{ textAlign: 'center', marginTop: 20 }}>
          Trạng thái đơn hàng:
        </AppText>
        {timelineData.length > 0 ? (
          <FlatList
            data={timelineData}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View style={styles.timelineItem}>
                <View style={styles.timelineConnector}>
                  <View style={styles.timelineCircle}>
                    <Icon name="check" size={12} color={AppColors.Green} />
                  </View>
                  {index < timelineData.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timeStyle}>{item.time}</AppText>
                  <AppText style={styles.titleStyle}>{item.title}</AppText>
                  <AppText style={styles.descriptionStyle}>{item.description}</AppText>
                </View>
                {item.title === 'Đã giao' && isWithin7Days(item.rawTime) && (
                  <AppButton
                    style={styles.closeOrder}
                    onPress={handleReturnRequest}>
                    Trả hàng
                  </AppButton>
                )}
              </View>             
            )}
            style={styles.timeline}
            scrollEnabled={false}
          />
        ) : (
          <AppText style={{ textAlign: 'center', marginVertical: 10 }}>
            Chưa có cập nhật trạng thái.
          </AppText>
        )}

          {order.status === 'Đang chờ xác nhận' && (
            <AppButton
              style={styles.closeOrder}
              onPress={handleDeleteOrder}>
              Huỷ đơn hàng
            </AppButton>
          )}

          {order.status === 'Đang xử lý' && (
            <AppButton
              style={styles.closeOrder}
              onPress={handleDeleteOrder}>
              Huỷ đơn hàng
            </AppButton>
          )}

          {order.status === 'Đã giao' && (
            <AppButton
              onPress={() => handleReorder(order)}>
              Mua lại
            </AppButton>
          )}

          {order.status === 'Đang giao hàng' && (
          <AppButton
            onPress={() => {setSelectedOrder(null), navigation.navigate('OrderTrackingScreen')}}>
            Vị trí
          </AppButton>
          )}

          <AppButton
            style={styles.closeButton}
            onPress={() => setSelectedOrder(null)}>
            Đóng
          </AppButton>
        </FlexContainer>
        <Spacer space={30} />
      </ScrollView>
    );
  };

  const ratingTexts = {
    1: 'Rất tệ',
    2: 'Tệ',
    3: 'Tạm được',
    4: 'Tốt',
    5: 'Rất tốt',
  };

  const renderReviewModal = () => {
    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={showReviewModal}
        onRequestClose={() => {
          setShowReviewModal(false);
          setSelectedProductId(null);
        }}>
        <View style={styles.reviewModalContainer}>
          <View style={styles.reviewModalContent}>
            <AppText
              fontSize="large"
              fontFamily="ManropeBold"
              style={styles.modalTitle}>
              Đánh giá sản phẩm
            </AppText>

            <AppText fontSize="medium">
              Chọn mức độ hài lòng:{' '}
              {rating > 0
                ? ratingTexts[rating as keyof typeof ratingTexts]
                : ''}
            </AppText>
            <FlexContainer
              direction="row"
              position="center"
              style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}>
                  <AppText
                    fontSize="extraLarge"
                    color={star <= rating ? 'Yellow' : 'GreyLight'}>
                    ★
                  </AppText>
                </TouchableOpacity>
              ))}
            </FlexContainer>

            <AppInput
              label="Bình luận"
              value={comment}
              returnKeyType="done"
              onChangeText={setComment}
              placeholder="Nhập bình luận của bạn..."
              multiline
              blurOnSubmit={true}
              onSubmitEditing={() => Keyboard.dismiss()}
              style={styles.commentInput}
            />

            <AppButton onPress={submitReview} style={styles.submitButton}>
              Gửi đánh giá
            </AppButton>
            <AppButton
              onPress={() => {
                setShowReviewModal(false);
                setSelectedProductId(null);
              }}
              style={styles.cancelButton}>
              Hủy
            </AppButton>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      <PaddingContainer>
        <FlexContainer direction="row" position="start">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText
            fontSize="large"
            fontFamily="ManropeBold"
            style={{marginLeft: 15}}>
            Đơn hàng
          </AppText>
        </FlexContainer>
      </PaddingContainer>
      <View>
        <FlatList
          data={statusData}
          renderItem={renderStatusItem}
          keyExtractor={item => item.key}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={styles.statusList}
        />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
            <LoadingSpinner size={80} />
          </View>
      ) : error ? (
        <View style={styles.noItemsIndicator}>
          <AppText fontSize="medium">{error}</AppText>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.noItemsIndicator}>
          <AppText fontSize="medium" fontFamily="ManropeMedium">
            Không có đơn hàng nào!
          </AppText>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.orderList}
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={selectedOrder !== null}
        onRequestClose={() => setSelectedOrder(null)}>
        <View style={styles.modalContainer}>
          {selectedOrder && renderOrderDetail(selectedOrder)}
        </View>
      </Modal>

      {renderReviewModal()}
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  noItemsIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  orderCard: {
    backgroundColor: AppColors.GreyLight,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: AppColors.GreyDark,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderHeader: {
    marginBottom: 10,
  },
  orderItem: {
    marginVertical: 5,
    paddingVertical: 5,
    borderBottomWidth: 1,
    width: '100%',
    borderBottomColor: AppColors.GreyLight,
  },
  orderFooter: {
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: AppColors.White,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: hp('60%'),
    maxHeight: hp('80%'),
  },
  modalTitle: {
    marginBottom: 15,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: AppColors.PrimaryBlue,
    padding: 10,
    marginTop: 20,
    alignItems: 'center',
  },
  closeOrder: {
    backgroundColor: AppColors.Danger,
    padding: 10,
    marginTop: 20,
    alignItems: 'center',
  },
  reviewModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  reviewModalContent: {
    backgroundColor: AppColors.White,
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: hp('60%'),
  },
  ratingContainer: {
    marginVertical: 10,
  },
  starButton: {
    marginHorizontal: 5,
  },
  commentInput: {
    height: 100,
    textAlignVertical: 'top',
    marginVertical: 10,
  },
  submitButton: {
    backgroundColor: AppColors.PrimaryBlue,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  cancelButton: {
    backgroundColor: AppColors.GreyDark,
    padding: 10,
    borderRadius: 10,
  },
  statusList: {
    marginVertical: 10,
    paddingHorizontal: 10,
  },
  statusButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: AppColors.LightFill,
    height: 50,
  },
  statusButtonSelected: {
    backgroundColor: AppColors.PrimaryBlue,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineConnector: {
    alignItems: 'center',
    width: 30,
  },
  timelineCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center', // Căn giữa biểu tượng
    alignItems: 'center', // Căn giữa biểu tượng
    backgroundColor: AppColors.PrimaryBlue,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: AppColors.GreyLight,
    marginTop: 5,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 10,
  },
  timeStyle: {
    fontSize: 12,
    color: AppColors.PrimaryBlue,
    fontFamily: 'ManropeMedium',
  },
  titleStyle: {
    fontFamily: 'ManropeBold',
    fontSize: 16,
    color: AppColors.GreyDark,
    marginTop: 5,
  },
  descriptionStyle: {
    color: AppColors.GreyLightest,
    fontSize: 12,
    marginTop: 2,
  },
  timeline: {
    marginVertical: 20,
  },
  loadingContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -40 }], // Căn giữa với size=80
    justifyContent: 'center',
    alignItems: 'center',
  },
});
