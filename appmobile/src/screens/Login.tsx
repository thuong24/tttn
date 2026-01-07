import React, { useState, useEffect, JSX } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { AppScreensParamsList } from '@app/types';
import { MainContainer } from '@app/containers';
import { AppButton } from '@app/components';
import { FacebookIcon, GoogleIcon } from '@assets/svg';
import { getCurrentUser, login } from '@app/utils/Api';
import * as WebBrowser from 'expo-web-browser';
import {
  GOOGLE_AUTH_URL,
  FACEBOOK_AUTH_URL,
  ACCESS_TOKEN,
} from '@app/constants/index';
import { useUserStore } from '@app/store/userStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppColors } from '@app/utils';
import Icon from 'react-native-vector-icons/FontAwesome';
import { API_URL } from '@app/api/apiService';
import Toast from 'react-native-toast-message';
import LoadingSpinner from '../components/LoadingSpinner'; // Import LoadingSpinner

type LoginScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'LoginScreen'
>;

export default ({ navigation, route }: LoginScreenProps): JSX.Element => {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Thêm trạng thái isLoading

  useEffect(() => {
    if (route.params?.error) {
      Alert.alert('Login Error', route.params.error);
    }
  }, [route.params]);

  const handleLogin = async () => {
    setIsLoading(true); // Bật loading
    try {
      const response = await login({ email, password });

      if (response.accessToken) {
        await AsyncStorage.setItem(ACCESS_TOKEN, response.accessToken);
        try {
          const userData = await getCurrentUser();
          const userInfo = {
            id: userData.id || 0,
            name: userData.name || 'Người dùng',
            email: userData.email || '',
            imageUrl: userData.imageUrl || '',
            provider: userData.provider || '',
            phone: userData.phone || '',
            address: userData.address || '',
          };
          await useUserStore.getState().setUser(userInfo, response.accessToken);
        } catch (error) {
          console.error('Lỗi lấy thông tin người dùng:', error);
        }

        Alert.alert('Thành công', 'Đăng nhập thành công!');
        navigation.navigate('BottomNavBar');
      } else {
        Alert.alert('Lỗi', 'Đăng nhập thất bại, vui lòng thử lại.');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Sai email hoặc mật khẩu.');
    } finally {
      setIsLoading(false); // Tắt loading
    }
  };

  WebBrowser.maybeCompleteAuthSession();

  const handleSocialLogin = async (authUrl: string) => {
    setIsLoading(true); // Bật loading
    try {
      const redirectUri = 'shopzy://oauth2/redirect';
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      if (result.type === 'success' && result.url) {
        const params = new URLSearchParams(result.url.split('?')[1]);
        const token = params.get('token');

        if (token) {
          await AsyncStorage.setItem(ACCESS_TOKEN, token);
          try {
            const userData = await getCurrentUser();
            const userInfo = {
              id: userData.id || 0,
              name: userData.name || 'Người dùng',
              email: userData.email || '',
              imageUrl: userData.imageUrl || '',
              provider: userData.provider || '',
              phone: userData.phone || '',
              address: userData.address || '',
            };
            await useUserStore.getState().setUser(userInfo, token);
          } catch (error) {
            console.error('Lỗi lấy thông tin người dùng:', error);
          }

          Alert.alert('Đăng nhập thành công!', 'Bạn đã đăng nhập bằng Google.');
          WebBrowser.dismissBrowser();
          navigation.navigate('BottomNavBar');
        } else {
          Alert.alert('Lỗi', 'Không nhận được token từ server.');
        }
      } else {
        Alert.alert('Lỗi', 'Đăng nhập thất bại, vui lòng thử lại.');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mở liên kết đăng nhập.');
    } finally {
      setIsLoading(false); // Tắt loading
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Bạn chưa nhập email' });
      return;
    }

    setIsLoading(true); // Bật loading
    try {
      const response = await fetch(`${API_URL}:8080/users/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) {
        Toast.show({ type: 'error', text1: 'Lỗi', text2: data.message });
        return;
      }

      Toast.show({
        type: 'success',
        text1: 'Thành công',
        text2: 'Mật khẩu mới đã được gửi qua email!',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Không thể reset mật khẩu.',
      });
    } finally {
      setIsLoading(false); // Tắt loading
    }
  };

  return (
    <MainContainer style={{ paddingHorizontal: 0 }} fillHeight>
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom },
        ]}>
        <View style={styles.headingContainer}>
          <Text style={styles.label}>Đăng nhập tài khoản</Text>
          <Text style={styles.description}>
            Vui lòng đăng nhập để tiếp tục sử dụng ứng dụng
          </Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.inputPass}
            placeholder="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showOldPassword}
          />
          <TouchableOpacity
            onPress={() => setShowOldPassword(!showOldPassword)}
            style={styles.eyeIcon}>
            <Icon
              name={showOldPassword ? 'eye' : 'eye-slash'}
              size={20}
              color={AppColors.GreyDark}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleResetPassword}>
          <Text
            style={{
              fontSize: 12,
              color: AppColors.GreyDarkLight,
              fontWeight: 'bold',
              alignSelf: 'flex-end',
            }}>
            Quên mật khẩu?
          </Text>
        </TouchableOpacity>
        <AppButton
          backgroundColor="PrimaryBlue"
          color="LightWhite"
          onPress={handleLogin}>
          <Text>Đăng nhập</Text>
        </AppButton>

        {/* Hiển thị LoadingSpinner khi isLoading */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <LoadingSpinner size={80} />
          </View>
        )}

        <Text style={{ textAlign: 'center', marginTop: 20 }}>
          ------- Hoặc đăng nhập bằng -------
        </Text>

        <View style={styles.socialButtonsContainer}>
          <AppButton
            backgroundColor="White"
            color="GreyDark"
            style={styles.googleButton}
            onPress={() => handleSocialLogin(GOOGLE_AUTH_URL)}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start',
              }}>
              <GoogleIcon height={28} width={28} />
              <Text style={[styles.socialButtonText, { marginLeft: 10 }]}>
                Đăng nhập Google
              </Text>
            </View>
          </AppButton>
          <AppButton
            backgroundColor="White"
            color="GreyDark"
            style={styles.facebookButton}
            onPress={() => handleSocialLogin(FACEBOOK_AUTH_URL)}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start',
              }}>
              <FacebookIcon height={28} width={28} />
              <Text style={[styles.socialButtonText, { marginLeft: 10 }]}>
                Đăng nhập Facebook
              </Text>
            </View>
          </AppButton>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            marginTop: 10,
          }}>
          <Text style={{ fontSize: 16 }}>Bạn chưa có tài khoản? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('RegisterScreen')}>
            <Text style={{ fontSize: 16, color: '#3399FF', fontWeight: 'bold' }}>
              Đăng ký ngay
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    gap: 20,
  },
  headingContainer: {
    width: '100%',
    gap: 5,
  },
  label: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: 'gray',
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
  },
  socialButtonsContainer: {
    width: '100%',
    marginTop: 20,
    gap: 10,
  },
  googleButton: {
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
  },
  facebookButton: {
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
  },
  socialButtonText: {
    color: 'dark',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.GreyLight,
    borderRadius: 8,
    backgroundColor: AppColors.PureWhite,
  },
  eyeIcon: {
    padding: 10,
  },
  inputPass: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: AppColors.GreyDark,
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