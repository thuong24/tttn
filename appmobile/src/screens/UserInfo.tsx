import { AppButton, AppText, QuickActionButton } from '@app/components';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { AppScreensParamsList } from '@app/types';
import { AppColors } from '@app/utils';
import { ArrowIcon } from '@assets/svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { JSX, useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Image,
  Text,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useUserStore } from '@app/store/userStore';
import { getCurrentUser, updateUser, updateImage } from '@app/utils/Api';
import Modal from 'react-native-modal';
import AppInput from '@app/components/AppInput';
import Icon from 'react-native-vector-icons/FontAwesome5';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '@app/api/apiService';
import LoadingSpinner from '../components/LoadingSpinner';
import { Picker } from '@react-native-picker/picker';

type UserInfoScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'UserInfoScreen'
>;

export default ({ navigation }: UserInfoScreenProps): JSX.Element => {
  const { user, isLoggedIn, logout, clearUser } = useUserStore();
  const [isModalVisible, setModalVisible] = useState(false);

  const convertToDDMMYYYY = (date: string): string => {
    if (!date) return '';
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  };

  const [formData, setFormData] = useState({
    name: user.name || '',
    phone: user.phone || '',
    address: user.address || '',
    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null as Date | null,
  });
  const isLocalAccount = !user?.provider || user?.provider.toLowerCase() === 'local';
  const [isLoading, setIsLoading] = useState(false);

  const handlePresentModalPress = useCallback(() => {
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogIn = () => {
    navigation.navigate({ name: 'LoginScreen', params: { key: 'LoginScreen' } });
  };

  const handleLogout = () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc chắn muốn đăng xuất không?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Đồng ý',
          style: 'destructive',
          onPress: async () => {
            await logout();
            Alert.alert('Đăng xuất thành công!');
            navigation.navigate('HomeScreen');
          },
        },
      ]
    );
  };

  const handleUpdateUser = async () => {
    // Kiểm tra tính hợp lệ của số điện thoại
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!formData.phone || !phoneRegex.test(formData.phone)) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ! Vui lòng nhập số điện thoại có 10 chữ số.');
      return;
    }
  
    // Kiểm tra độ dài của địa chỉ
    if (!formData.address || formData.address.trim().length <= 10) {
      Alert.alert('Lỗi', 'Địa chỉ không hợp lệ! Vui lòng nhập địa chỉ chi tiết (hơn 10 ký tự).');
      return;
    }

    // Kiểm tra ngày sinh
    if (formData.dateOfBirth) {
    if (formData.dateOfBirth > new Date()) {
      Alert.alert('Lỗi', 'Ngày sinh không được trong tương lai!');
      return;
    }
    // Các validation khác nếu cần (tuổi tối thiểu, etc.)
  }
    setIsLoading(true);
    try {
      // Chuyển đổi ngày sinh về định dạng YYYY-MM-DD trước khi gửi
      const updatedFormData = {
        ...formData,
        dateOfBirth: formData.dateOfBirth ? formatDateForServer(formData.dateOfBirth) : '',
      };
      await updateUser(updatedFormData);
      await clearUser();
      const userData = await getCurrentUser();
      const userInfo = {
        id: userData.id || 0,
        name: userData.name || 'Người dùng',
        email: userData.email || '',
        imageUrl: userData.imageUrl || '',
        provider: userData.provider || '',
        phone: userData.phone || '',
        address: userData.address || '',
        dateOfBirth: userData.dateOfBirth || '',
      };
      await useUserStore.getState().updatedUser(userInfo);
      Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
      handleCloseModal();
    } catch (error) {
      Alert.alert('Cảnh báo', 'Số điện thoại đã được người khác đăng ký!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateImage = async (imageUri: string) => {
    setIsLoading(true);
    try {
      await updateImage(imageUri);
      await clearUser();
      const userData = await getCurrentUser();
      const userInfo = {
        id: userData.id || 0,
        name: userData.name || 'Người dùng',
        email: userData.email || '',
        imageUrl: userData.imageUrl || '',
        provider: userData.provider || '',
        phone: userData.phone || '',
        address: userData.address || '',
        dateOfBirth: userData.dateOfBirth || '',
      };
      await useUserStore.getState().updatedUser(userInfo);
      Alert.alert('Thành công', 'Cập nhật ảnh thành công!');
    } catch (error) {
      Alert.alert('Lỗi', 'Cập nhật ảnh thất bại');
      console.error('Lỗi cập nhật ảnh:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImagePick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Quyền bị từ chối', 'Cần cấp quyền truy cập thư viện ảnh.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;
      if (imageUri) {
        handleUpdateImage(imageUri);
      }
    }
  };

  const renderProfileImage = () => {
    if (user.imageUrl) {
      if (user.imageUrl.includes('https')) {
        return <Image source={{ uri: user.imageUrl }} style={styles.profileImage} />;
      }
      return <Image source={{ uri: `${API_URL}/images/${user.imageUrl}` }} style={styles.profileImage} />;
    }
    return (
      <View style={styles.textAvatar}>
        <Text style={styles.avatarText}>
          {user.name ? user.name.charAt(0) : '?'}
        </Text>
      </View>
    );
  };

  const handleDeleteAccount = async (password?: string) => {
    const { accessToken } = useUserStore.getState();
    setIsLoading(true);
    try {
        const response = await fetch(`${API_URL}:8080/user/delete`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: accessToken ? `Bearer ${accessToken}` : '',
            },
            body: JSON.stringify(password ? { password } : {}), // Chỉ gửi password nếu có
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Không thể xóa tài khoản');
        }

        Alert.alert('Thành công', 'Tài khoản của bạn đã được xóa!', [
            {
                text: 'OK',
                onPress: () => {
                    useUserStore.getState().logout();
                    navigation.navigate('HomeScreen');
                },
            },
        ]);
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        Alert.alert('Lỗi', errorMessage);
    } finally {
        setIsLoading(false);
    }
};

const formatDateForDisplay = (date: Date | null): string => {
  if (!date) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatDateForServer = (date: Date | null): string => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

  return (
    <MainContainer style={{ paddingHorizontal: 0 }} fillHeight>
        <View style={{ flex: 1 }}>
          <PaddingContainer>
            <FlexContainer direction="row" position="start">
              <QuickActionButton onPress={navigation.goBack}>
                <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
              </QuickActionButton>
              <AppText
                fontSize="large"
                fontFamily="ManropeBold"
                style={{ marginLeft: 15 }}>
                Thông tin cá nhân
              </AppText>
            </FlexContainer>
          </PaddingContainer>

          <PaddingContainer>
            <View style={styles.profileContainer}>
              <View style={styles.imageWrapper}>
                {renderProfileImage()}
                {isLoggedIn && ( 
                <TouchableOpacity
                  style={styles.editIconContainer}
                  onPress={handleImagePick}>
                    <Icon name="camera" size={14} />
                </TouchableOpacity>
                )}
              </View>

              <View style={styles.infoRow}>
                <AppText style={styles.label}>Họ và tên</AppText>
                <AppText style={styles.value}>{user.name || 'Chưa cập nhật'}</AppText>
              </View>
              <View style={styles.infoRow}>
                <AppText style={styles.label}>Số điện thoại</AppText>
                <AppText style={styles.value}>{user.phone || 'Chưa cập nhật'}</AppText>
              </View>
              <View style={styles.infoRow}>
                <AppText style={styles.label}>Email</AppText>
                <AppText style={styles.value}>{user.email || 'Chưa cập nhật'}</AppText>
              </View>
              <View style={styles.infoRow}>
                <AppText style={styles.label}>Ngày sinh</AppText>
                <AppText style={styles.value}>
                  {user.dateOfBirth ? convertToDDMMYYYY(user.dateOfBirth) : 'Chưa cập nhật'}
                </AppText>
              </View>
              <View style={styles.infoRow}>
                <AppText style={styles.label}>Địa chỉ</AppText>
                <AppText style={styles.value}>{user.address || 'Chưa cập nhật'}</AppText>
            </View>
            </View>
          </PaddingContainer>

          {isLoggedIn && (
            <AppButton
              color="PureWhite"
              style={styles.footerUpdate}
              onPress={handlePresentModalPress}>
              <Text>Cập nhật thông tin</Text>
            </AppButton>
          )}
          {isLoggedIn && user.provider == 'local' && (
            <AppButton
              color="PureWhite"
              style={styles.footerChange}
              onPress={() => navigation.navigate('ChangePassScreen')}>
              <Text>Đổi mật khẩu</Text>
            </AppButton>
          )}
          {isLoggedIn && (
            <AppButton
              backgroundColor="Danger"
              color="PureWhite"
              style={styles.footerLogout}
              onPress={handleLogout}>
              <Text>Đăng xuất</Text>
            </AppButton>
          )}
          {isLoggedIn && (
            <FlexContainer direction="column" position="center">
            <AppButton
                onPress={() => {
                    if (isLocalAccount) {
                        Alert.prompt(
                            'Xóa tài khoản',
                            'Vui lòng nhập mật khẩu hiện tại để xác nhận xóa tài khoản:',
                            [
                                {
                                    text: 'Hủy',
                                    style: 'cancel',
                                },
                                {
                                    text: 'Xác nhận',
                                    onPress: (password: string | undefined) => {
                                        if (password) {
                                            handleDeleteAccount(password);
                                        } else {
                                            Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu');
                                        }
                                    },
                                },
                            ],
                            'secure-text'
                        );
                    } else {
                        Alert.alert(
                            'Xóa tài khoản',
                            'Bạn có chắc chắn muốn xóa tài khoản không? Hành động này không thể hoàn tác.',
                            [
                                {
                                    text: 'Hủy',
                                    style: 'cancel',
                                },
                                {
                                    text: 'Xác nhận',
                                    onPress: () => handleDeleteAccount(),
                                },
                            ]
                        );
                    }
                }}
                style={{ backgroundColor: AppColors.Danger }}
            >
                <AppText color="White">Xóa tài khoản</AppText>
            </AppButton>
        </FlexContainer>
          )}
          {!isLoggedIn && (
            <AppButton
              backgroundColor="PrimaryBlue"
              color="PureWhite"
              style={styles.footerLogout}
              onPress={handleLogIn}>
              <Text>Đăng nhập</Text>
            </AppButton>
          )}
        </View>

      <Modal
  isVisible={isModalVisible}
  // Tắt swipe hoàn toàn để tránh xung đột với Picker
  swipeDirection={[]} 
  onBackdropPress={handleCloseModal} // Nhấn ngoài để đóng
  style={styles.modal}
  animationIn="slideInUp"
  animationOut="slideOutDown"
  backdropOpacity={0.5}
>
          <View style={styles.modalContent}>
            <TouchableOpacity 
      style={styles.closeButton} 
      onPress={handleCloseModal}
    >
      <Icon name="times" size={24} color={AppColors.GreyDark} />
    </TouchableOpacity>
            <View style={styles.handle} />
            <AppText
              fontSize="large"
              fontFamily="ManropeBold"
              style={{ marginBottom: 20 }}>
              Cập nhật thông tin
            </AppText>
            <AppInput
              label="Họ và tên:"
              placeholder="Nhập họ và tên"
              value={formData.name}
              onChangeText={text => handleInputChange('name', text)}
              returnKeyType="done"
            />
            <AppInput
              label="Số điện thoại:"
              placeholder="Nhập số điện thoại"
              keyboardType="number-pad"
              value={formData.phone}
              onChangeText={text => handleInputChange('phone', text)}
              returnKeyType="done"
            />
            <AppInput
              label="Địa chỉ:"
              placeholder="Nhập địa chỉ"
              value={formData.address}
              onChangeText={text => handleInputChange('address', text)}
              returnKeyType="done"
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 }}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <AppText style={{ marginBottom: 5 }}>Ngày</AppText>
                <Picker
                  selectedValue={formData.dateOfBirth ? formData.dateOfBirth.getDate() : 1}
                  onValueChange={(value) => {
                    const newDate = formData.dateOfBirth || new Date();
                    newDate.setDate(value);
                    setFormData(prev => ({ ...prev, dateOfBirth: newDate }));
                  }}
                  style={{ backgroundColor: '#020202ff' }}
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                    <Picker.Item key={day} label={`${day}`} value={day} />
                  ))}
                </Picker>
              </View>

              <View style={{ flex: 1, marginHorizontal: 5 }}>
                <AppText style={{ marginBottom: 5 }}>Tháng</AppText>
                <Picker
                  selectedValue={formData.dateOfBirth ? formData.dateOfBirth.getMonth() + 1 : 1}
                  onValueChange={(value) => {
                    const newDate = formData.dateOfBirth ? new Date(formData.dateOfBirth) : new Date();
                    newDate.setMonth(value - 1);
                    const maxDay = new Date(newDate.getFullYear(), newDate.getMonth() + 1, 0).getDate();
                          if (newDate.getDate() > maxDay) newDate.setDate(maxDay);
                          setFormData(prev => ({ ...prev, dateOfBirth: newDate }));
                        }}
                  style={{ backgroundColor: '#020202ff' }}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                    <Picker.Item key={month} label={`${month}`} value={month} />
                  ))}
                </Picker>
              </View>

              <View style={{ flex: 1, marginLeft: 10 }}>
                <AppText style={{ marginBottom: 5 }}>Năm</AppText>
                <Picker
                  mode="dialog"
                  selectedValue={formData.dateOfBirth ? formData.dateOfBirth.getFullYear() : new Date().getFullYear() - 18}
                  onValueChange={(value) => {
                    const newDate = formData.dateOfBirth || new Date();
                    newDate.setFullYear(value);
                    setFormData(prev => ({ ...prev, dateOfBirth: newDate }));
                  }}
                  style={{ backgroundColor: '#020202ff' }}
                >
                  {Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <Picker.Item key={year} label={`${year}`} value={year} />
                  ))}
                </Picker>
              </View>
            </View>

            <AppInput
              label="Ngày sinh đã chọn:"
              value={formData.dateOfBirth ? formatDateForDisplay(formData.dateOfBirth) : 'Chưa chọn'}
              editable={false}
            />
            <AppButton
              color="PureWhite"
              style={styles.saveButton}
              onPress={handleUpdateUser}>
              <Text>Cập nhật</Text>
            </AppButton>
          </View>
      </Modal>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner size={80} />
        </View>
      )}
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  profileContainer: {
    marginVertical: 20,
  },
  imageWrapper: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  textAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  editIconContainer: {
    position: 'absolute',
    right: 130,
    bottom: -5,
    backgroundColor: AppColors.PureWhite,
    borderRadius: 15,
    padding: 5,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'grey',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.GreyLight,
    paddingBottom: 5,
  },
  label: {
    fontSize: 16,
    color: AppColors.GreyDark,
    fontFamily: 'ManropeBold',
  },
  value: {
    fontSize: 16,
    color: AppColors.GreyDarkLight,
    flex: 1,
    textAlign: 'right',
  },
  footerLogout: {
    marginTop: 30,
    marginHorizontal: 80,
    borderRadius: 20,
    marginBottom: 30,
  },
  footerUpdate: {
    marginTop: 30,
    marginHorizontal: 80,
    borderRadius: 20,
  },
  footerChange: {
    marginTop: 30,
    marginHorizontal: 80,
    borderRadius: 20,
    backgroundColor: AppColors.PrimaryYellow,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: AppColors.PureWhite,
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: 'center',
    height: '90%',
    width: '100%',
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: '#666',
    borderRadius: 3,
    marginBottom: 10,
  },
  saveButton: {
    marginTop: 20,
    width: '100%',
    borderRadius: 20,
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
  closeButton: {
  position: 'absolute',
  top: 10,
  right: 20,
  zIndex: 10,
  padding: 10,
},
});