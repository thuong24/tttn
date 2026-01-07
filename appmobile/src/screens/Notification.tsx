import { API_URL } from '@app/api/apiService';
import { AppButton, AppText, QuickActionButton, Spacer } from '@app/components';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { useUserStore } from '@app/store/userStore';
import { AppScreensParamsList, Notification } from '@app/types';
import { AppColors } from '@app/utils';
import { ArrowIcon } from '@assets/svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import React, { JSX, useCallback, useState } from 'react';
import { Alert, FlatList, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Toast from 'react-native-toast-message';
import LoadingSpinner from '../components/LoadingSpinner';

type NotificationScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'NotificationScreen'
>;

export default ({ navigation }: NotificationScreenProps): JSX.Element => {
  const { user, accessToken } = useUserStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}:8080/api/notifications/user/${user?.id}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách thông báo.');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (user?.id) fetchNotifications();
    }, [user?.id, accessToken])
  );

  const markAsRead = async (notificationId: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}:8080/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }
      const data = await response.json();
      await fetchNotifications();
      Toast.show({
        type: 'success',
        text1: 'Thông báo',
        text2: data.message,
      });
    } catch (error) {
      // console.error('Error marking notification as read:', error);
      Alert.alert('Lỗi', 'Không thể đánh dấu thông báo là đã đọc.');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}:8080/api/notifications/user/${user?.id}/delete-all`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to delete notifications');
      }
      const data = await response.json();
      await fetchNotifications();
      Toast.show({
        type: 'success',
        text1: 'Thông báo',
        text2: data.message || 'Đã xóa tất cả thông báo.',
      });
    } catch (error) {
      // console.error('Error deleting notifications:', error);
      Alert.alert('Lỗi', 'Không thể xóa thông báo.');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteNotification = async (notificationId: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}:8080/api/notifications/${notificationId}/delete`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }
      const data = await response.json();
      await fetchNotifications();
      Toast.show({
        type: 'success',
        text1: 'Thông báo',
        text2: data.message || 'Đã xóa thông báo.',
      });
    } catch (error) {
      // console.error('Error deleting notification:', error);
      Alert.alert('Lỗi', 'Không thể xóa thông báo.');
    } finally {
      setIsLoading(false);
    }
  };

  const extractCouponCode = (body: string): string | null => {
    const match = body.match(/mã giảm giá.*?: (\w+-\w+)/);
    return match ? match[1] : null;
  };

  // Render item thông báo
  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const couponCode = extractCouponCode(item.body);

    return (
      <View
        style={[
          styles.notificationItem,
          item.read ? styles.read : styles.unread,
        ]}
      >
        <FlexContainer direction="row" position="start">
          {/* Icon bên trái */}
          <Icon
            name={couponCode ? 'ticket-alt' : 'bell'}
            size={40}
            color={item.read ? AppColors.GreyDark : AppColors.PrimaryBlue}
            style={styles.icon}
          />
          <View style={styles.content}>
            {/* Tiêu đề */}
            <AppText fontFamily="ManropeBold" color={item.read ? 'GreyDark' : 'PureBlack'}>
              {item.title}
            </AppText>
            <Spacer space={5} />
            {/* Nội dung */}
            <AppText color={item.read ? 'GreyDark' : 'PureBlack'}>{item.body}</AppText>
            {/* Thời gian */}
            <AppText fontSize="small" color="GreyDark">
              {new Date(item.createdAt).toLocaleString()}
            </AppText>
            {/* Nút hành động */}
            <Spacer space={10} />
            <FlexContainer direction="row" position="rowBetween">
              {/* Nút đánh dấu đã đọc */}
              {!item.read && (
                <AppButton
                  onPress={() => markAsRead(item.id)}
                  style={styles.readButton}
                >
                  <AppText color="PureWhite" fontSize="small">
                    Đánh dấu đã đọc
                  </AppText>
                </AppButton>
              )}
              {/* Nút xóa thông báo */}
              <Spacer space={10} />
              <AppButton
                onPress={() => deleteNotification(item.id)}
                style={styles.deleteButton}
              >
                <AppText color="PureWhite" fontSize="small">
                  Xóa
                </AppText>
              </AppButton>
            </FlexContainer>
          </View>
        </FlexContainer>
      </View>
    );
  };

  return (
    <MainContainer style={{ paddingHorizontal: 0 }} fillHeight>
      <PaddingContainer>
        <FlexContainer direction="row" position="rowBetween">
          <FlexContainer direction="row" position="start">
            <QuickActionButton onPress={navigation.goBack}>
              <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
            </QuickActionButton>
            <AppText
              fontSize="large"
              fontFamily="ManropeBold"
              style={{ marginLeft: 15 }}
            >
              Thông báo
            </AppText>
          </FlexContainer>
          {notifications.length > 0 && (
            <AppButton
              onPress={deleteAllNotifications}
              style={styles.deleteAllButton}
            >
              <AppText color="PureWhite" fontSize="small">
                Xóa tất cả
              </AppText>
            </AppButton>
          )}
        </FlexContainer>
      </PaddingContainer>
      <PaddingContainer>
        {notifications.length === 0 ? (
          <View style={styles.noItemsIndicator}>
                    <AppText fontSize="medium" fontFamily="ManropeMedium">
                      Chưa có thông báo nào!
                    </AppText>
                  </View>
        ) : (
          <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 50 }}
          />
        )}
      </PaddingContainer>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner size={80} />
        </View>
      )}
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  noItemsIndicator: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '50%',
  },
  notificationItem: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: AppColors.PureWhite,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  read: {
    backgroundColor: AppColors.LightFill,
  },
  unread: {
    backgroundColor: AppColors.Diamond,
  },
  icon: {
    marginRight: 15,
    marginTop: 5,
  },
  content: {
    flex: 1,
  },
  readButton: {
    backgroundColor: AppColors.PrimaryBlue,
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
  deleteButton: {
    backgroundColor: AppColors.Danger,
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
  deleteAllButton: {
    backgroundColor: AppColors.Danger,
    paddingVertical: 5,
    paddingHorizontal: 10,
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
});