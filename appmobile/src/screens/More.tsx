import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/FontAwesome5';
import {AppScreensParamsList} from '@app/types';
import {FlexContainer, MainContainer} from '@app/containers';
import {AppColors, isAndroid} from '@app/utils';
import {AppText, AppButton} from '@app/components';
import { useUserStore } from '@app/store/userStore';
import {API_URL} from '@app/api/apiService';
import {JSX, useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ACCESS_TOKEN} from '../constants';
import LoadingSpinner from '../components/LoadingSpinner';

type MoreScreenProps = BottomTabScreenProps<AppScreensParamsList, 'MoreScreen'>;

export default ({navigation}: MoreScreenProps): JSX.Element => {
  const {user, logout} = useUserStore();
  const [accumulate, setAccumulate] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useFocusEffect(
    useCallback(() => {
      const fetchUserAccumulate = async () => {
        setIsLoading(true);
        try {
          const token = await AsyncStorage.getItem(ACCESS_TOKEN);
          if (!token) {
            setAccumulate(0);
            // Có thể hiển thị thông báo hoặc chuyển hướng
            // Ví dụ: navigation.navigate('LoginScreen');
            return;
          }

          const response = await fetch(`${API_URL}:8080/user/accumulate`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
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
          const data = await response.json();
          setAccumulate(data.accumulate || 0);
        } catch (err: unknown) {
          // console.error('Error fetching accumulate:', err);
        } finally {
          setIsLoading(false);
        }
      };

      const fetchUnreadNotifications = async () => {
        try {
          const token = await AsyncStorage.getItem(ACCESS_TOKEN);
          if (!token || !user?.id) return;

          const response = await fetch(`${API_URL}:8080/api/notifications/user/${user.id}/unread`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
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
            throw new Error('Failed to fetch unread notifications');
          }

          const data = await response.json();
          setUnreadCount(data.length);
        } catch (error) {
          // console.error('Error fetching unread notifications:', error);
        }
      };

      fetchUserAccumulate();
      fetchUnreadNotifications();
    }, [user?.id])
  );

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

  const getMembershipLevel = (points: number) => {
    if (points < 500) {
      return { level: 'Thành viên mới', icon: 'user', color: AppColors.GreyLight };
    } else if (points < 2000) {
      return { level: 'Đồng', icon: 'medal', color: AppColors.Bronze };
    } else if (points < 5000) {
      return { level: 'Bạc', icon: 'medal', color: AppColors.Silver };
    } else if (points < 10000) {
      return { level: 'Vàng', icon: 'trophy', color: AppColors.Gold };
    } else if (points < 20000) {
      return { level: 'Bạch Kim', icon: 'chess-queen', color: AppColors.Platinum };
    } else if (points < 60000) {
      return { level: 'Kim Cương', icon: 'gem', color: AppColors.Diamond };
    } else {
      return { level: 'VIP Elite', icon: 'crown', color: AppColors.VIP };
    }
  };

  const membership = getMembershipLevel(accumulate);
  const openZalo = async () => {
  const zaloUrl = 'zalo://chat?phone=0702775390';
    const webUrl = 'https://zalo.me/0702775390';

    const supported = await Linking.canOpenURL(zaloUrl);
    if (supported) {
      Linking.openURL(zaloUrl);
    } else {
      Linking.openURL(webUrl);
    }
  };


  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      <ScrollView style={styles.container}>
        <View style={styles.footer}>
          <View style={styles.profileContainer}>
            <FlexContainer
              direction="row"
              position="rowBetween"
              style={{alignItems: 'center', marginTop: 20, marginBottom: 20}}>
              <View style={styles.profileTop}>
              <FlexContainer
              direction="row"
              position="rowBetween">
                <TouchableOpacity
                  onPress={() => navigation.navigate('UserInfoScreen')}>
                  {renderProfileImage()}
                  <AppText
                    color="LightWhite"
                    fontFamily="ManropeSemiBold"
                    fontSize="large"
                    style={{marginLeft: 60}}>
                    {user.name || 'Chưa đăng nhập'}
                  </AppText>
                </TouchableOpacity>
                </FlexContainer>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('NotificationScreen')}>
                <Icon
                    name="bell"
                    size={30}
                    color="white"
                    style={{marginRight: 20}}
                  />
                {unreadCount > 0 && (
                  <View style={styles.quantityNumber}>
                    <AppText
                      color="PureWhite"
                      fontFamily="ManropeSemiBold"
                      style={{
                        marginTop: isAndroid ? -3 : undefined,
                      }}
                    >
                      {unreadCount}
                    </AppText>
                  </View>
                )}
              </TouchableOpacity>
            </FlexContainer>

            <View style={styles.divider} />

            <View style={styles.profileBottom}>
              <FlexContainer
                position="rowBetween"
                style={{alignItems: 'center'}}>
                {isLoading ? (
                  <AppText fontSize="medium" fontFamily="ManropeBold">
                    Đang tải điểm tích lũy...
                  </AppText>
                ) : (
                  <TouchableOpacity onPress={() => navigation.navigate('MembershipScreen')}>
                  <AppText
                    fontSize="medium"
                    fontFamily="ManropeBold"
                    color="PrimaryYellow">
                    Điểm: {accumulate.toString().length > 9 ? accumulate.toString().slice(0, 9) + '...' : accumulate.toLocaleString()}
                  </AppText>
                  </TouchableOpacity>
                )}

                <View style={styles.dividerVertical} />
                <TouchableOpacity onPress={() => navigation.navigate('MembershipScreen')}>
                <FlexContainer
                  direction="row"
                  position="center"
                  style={{alignItems: 'center'}}>
                  <Icon
                    name={membership.icon}
                    size={20}
                    color={membership.color}
                    style={{marginRight: 10}}
                  />
                  <AppText
                    fontSize="medium"
                    fontFamily="ManropeBold"
                    style={{flexWrap: 'wrap',}}
                    color="PureWhite">
                    {membership.level}
                  </AppText>
                </FlexContainer>
                </TouchableOpacity>
              </FlexContainer>
            </View>
          </View>
          <View style={styles.footerContainer}>
            <AppButton
              backgroundColor="LightFill"
              color="GreyDark"
              style={styles.footerMain}
              onPress={() => navigation.navigate('OrderScreen')}>
              <View style={styles.footerItem}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icon name="shipping-fast" size={25} color="#4CAF50" />
                  <Text style={{paddingLeft: 20}}>Lịch sử mua hàng</Text>
                </View>
                <Icon name="angle-right" size={20} />
              </View>
            </AppButton>

            <AppButton
              backgroundColor="LightFill"
              color="GreyDark"
              style={styles.footerMain}
              onPress={() => navigation.navigate('CouponScreen')}>
              <View style={styles.footerItem}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icon name="ticket-alt" size={25} color="#FF9800" />
                  <Text style={{paddingLeft: 20}}>Ưu đãi</Text>
                </View>
                <Icon name="angle-right" size={20} />
              </View>
            </AppButton>

            <AppButton
              backgroundColor="LightFill"
              color="GreyDark"
              style={styles.footerMain}
              onPress={() => Linking.openURL('tel:0702775390')}>
              <View style={styles.footerItem}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icon name="phone" size={25} color="#2196F3" />
                  <Text style={{paddingLeft: 20}}>Tổng đài hỗ trợ</Text>
                </View>
                <Icon name="angle-right" size={20} />
              </View>
            </AppButton>
            <AppButton
              backgroundColor="LightFill"
              color="GreyDark"
              style={styles.footerMain}
              onPress={openZalo}>
              <View style={styles.footerItem}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icon name="comment-dots" size={25} color="#0068FF" />
                  <Text style={{paddingLeft: 20}}>Liên hệ shop</Text>
                </View>
                <Icon name="angle-right" size={20} />
              </View>
            </AppButton>
            <AppButton
              backgroundColor="LightFill"
              color="GreyDark"
              style={styles.footerMain}
              onPress={() => navigation.navigate('ChatBoxScreen')}>
              <View style={styles.footerItem}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icon name="comments" size={25} color="#9C27B0" />
                  <Text style={{paddingLeft: 20}}>Bot hỗ trợ</Text>
                </View>
                <Icon name="angle-right" size={20} />
              </View>
            </AppButton>
          </View>
        </View>
      </ScrollView>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner size={80} />
        </View>
      )}
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  footer: {
    marginTop: 10,
  },
  footerContainer: {
    marginHorizontal: 10,
  },
  footerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomColor: '#CCC',
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  profileContainer: {
    backgroundColor: AppColors.PrimaryBlue,
    height: 150,
    marginHorizontal: 10,
    borderRadius: 15,
    marginBottom: 10,
  },
  profileTop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  profileBottom: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: AppColors.PureWhite,
    marginHorizontal: 10,
  },
  dividerVertical: {
    position: 'absolute',
    left: '50%',
    transform: [{translateX: -0.5}],
    width: 1,
    height: 50,
    backgroundColor: AppColors.PureWhite,
  },
  profileImage: {
    width: 45,
    height: 45,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'white',
    position: 'absolute',
    top: -10,
    left: 5,
    right: 0,
    bottom: 0,
  },
  textAvatar: {
    width: 45,
    height: 45,
    borderRadius: 30,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: -10,
    left: 5,
    right: 0,
    bottom: 0,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  quantityNumber: {
    height: 22,
    width: 22,
    borderRadius: 100,
    backgroundColor: AppColors.Danger,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: 9,
    top: -7,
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
