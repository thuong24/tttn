import {Alert, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {AppScreensParamsList} from '@app/types';
import {MainContainer} from '@app/containers';
import {AppButton} from '@app/components';
import {FacebookIcon, GoogleIcon} from '@assets/svg';
import {JSX, useState} from 'react';
import {signup} from '@app/utils/Api';
import {getCurrentUser} from '@app/utils/Api';
import * as WebBrowser from 'expo-web-browser';
import {
  ACCESS_TOKEN,
  FACEBOOK_AUTH_URL,
  GOOGLE_AUTH_URL,
} from '@app/constants/index';
import { useUserStore } from '@app/store/userStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoadingSpinner from '../components/LoadingSpinner';

type RegisterScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'RegisterScreen'
>;

export default ({navigation}: RegisterScreenProps): JSX.Element => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin.');
      return;
    }
    setIsLoading(true);
    try {
      const response = await signup({name, email, password});

      if (response) {
        Alert.alert('Thành công', 'Đăng ký thành công, vui lòng đăng nhập.');
        navigation.navigate({
          name: 'LoginScreen',
          params: {key: 'LoginScreen'},
        });
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Đăng ký thất bại, vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  WebBrowser.maybeCompleteAuthSession();

  const handleSocialLogin = async (authUrl: string) => {
    setIsLoading(true);
    try {
      const redirectUri = 'shopzy://oauth2/redirect';
      // eslint-disable-next-line no-console
      // console.log('Redirect URI:', redirectUri);
      // eslint-disable-next-line no-console
      // console.log('Auth URL:', authUrl);

      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        redirectUri
      );

      if (result.type === 'success' && result.url) {
        // eslint-disable-next-line no-console
        // console.log('Response URL:', result.url);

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
            };

            await useUserStore.getState().setUser(userInfo, token);
          } catch (error) {
            console.error('Lỗi lấy thông tin người dùng:', error);
          } 

          Alert.alert(
            'Đăng ký thành công!',
            'Bạn đã đăng ký tài khoản bằng Google.'
          );
          WebBrowser.dismissBrowser();
          navigation.navigate('BottomNavBar');
        } else {
          Alert.alert('Lỗi', 'Không nhận được token từ server.');
        }
      } else {
        Alert.alert('Lỗi', 'Đăng ký thất bại, vui lòng thử lại.');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mở liên kết đăng nhập.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainContainer style={{paddingHorizontal: 0}} fillHeight>
      <View
        style={[
          styles.container,
          {paddingTop: insets.top + 40, paddingBottom: insets.bottom},
        ]}>
        <View style={styles.headingContainer}>
          <Text style={styles.label}>Đăng ký tài khoản</Text>
          <Text style={styles.description}>
            Vui lòng đăng ký để tiếp tục sử dụng ứng dụng
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tên đầy đủ"
            value={name}
            onChangeText={setName}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
        <AppButton
          backgroundColor="PrimaryBlue"
          color="LightWhite"
          onPress={handleRegister}>
          <Text>Đăng ký</Text>
        </AppButton>
        <Text style={{textAlign: 'center', marginTop: 20}}>
          ------- Hoặc đăng ký tài khoản -------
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
              <Text style={[styles.socialButtonText, {marginLeft: 10}]}>
                Google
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
              <Text style={[styles.socialButtonText, {marginLeft: 10}]}>
                Facebook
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
          <Text style={{fontSize: 16}}>Bạn đã có tài khoản? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate({ name: 'LoginScreen', params: {key: 'LoginScreen'}})}>
            <Text style={{fontSize: 16, color: '#3399FF', fontWeight: 'bold'}}>
              Đăng nhập ngay
            </Text>
          </TouchableOpacity>
        </View>
      </View>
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
    backgroundColor: 'white',
    padding: 20,
    gap: 20,
  },
  headingContainer: {
    width: '100%',
    gap: 5,
    marginBottom: 20,
  },
  label: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: 'gray',
    marginBottom: 20,
  },
  socialButtonsContainer: {
    width: '100%',
    marginTop: 20,
    gap: 10,
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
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
