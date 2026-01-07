import { API_URL } from '@app/api/apiService';
import { AppButton, AppText, QuickActionButton, Spacer } from '@app/components';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { useUserStore } from '@app/store/userStore';
import { AppScreensParamsList } from '@app/types';
import { AppColors } from '@app/utils';
import { ArrowIcon } from '@assets/svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { JSX, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/FontAwesome';
import LoadingSpinner from '../components/LoadingSpinner';

type ChangePassScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'ChangePassScreen'
>;

export default ({ navigation }: ChangePassScreenProps): JSX.Element => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false); // State để toggle ẩn/hiện mật khẩu cũ
  const [showNewPassword, setShowNewPassword] = useState(false); // State để toggle ẩn/hiện mật khẩu mới
  const { user, accessToken } = useUserStore();

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Vui lòng nhập đầy đủ thông tin.' });
      return;
    }
    if (user.provider === 'google') {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Tài khoản Google không thể đổi mật khẩu.' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}:8080/user/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        Toast.show({ type: 'error', text1: 'Lỗi', text2: data.message });
        return;
      }

      Toast.show({ type: 'success', text1: 'Thành công', text2: 'Đổi mật khẩu thành công!' });
      setOldPassword('');
      setNewPassword('');
      navigation.navigate('HomeScreen');
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Không thể đổi mật khẩu.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainContainer style={styles.container} fillHeight>
      {/* Header */}
      <PaddingContainer>
        <FlexContainer direction="row" position="start">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText
            fontSize="large"
            fontFamily="ManropeBold"
            style={{ marginLeft: 15 }}>
            Đổi mật khẩu
          </AppText>
          <Spacer space={17} between />
        </FlexContainer>
      </PaddingContainer>

      {/* Form đổi mật khẩu */}
      <PaddingContainer style={styles.formContainer}>
        <AppText fontSize="medium" fontFamily="ManropeMedium" style={styles.label}>
          Mật khẩu cũ
        </AppText>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Nhập mật khẩu cũ"
            secureTextEntry={!showOldPassword} // Toggle ẩn/hiện mật khẩu
            value={oldPassword}
            onChangeText={setOldPassword}
            style={styles.input}
            placeholderTextColor={AppColors.GreyLight}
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
        <Spacer space={15} />

        <AppText fontSize="medium" fontFamily="ManropeMedium" style={styles.label}>
          Mật khẩu mới
        </AppText>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Nhập mật khẩu mới"
            secureTextEntry={!showNewPassword} // Toggle ẩn/hiện mật khẩu
            value={newPassword}
            onChangeText={setNewPassword}
            style={styles.input}
            placeholderTextColor={AppColors.GreyLight}
          />
          <TouchableOpacity
            onPress={() => setShowNewPassword(!showNewPassword)}
            style={styles.eyeIcon}>
            <Icon
              name={showNewPassword ? 'eye' : 'eye-slash'}
              size={20}
              color={AppColors.GreyDark}
            />
          </TouchableOpacity>
        </View>
        <Spacer space={30} />

        <AppButton
          onPress={handleChangePassword}
          disabled={isLoading}
          style={styles.submitButton}>
          {isLoading ? (
            <ActivityIndicator size="small" color={AppColors.PureWhite} />
          ) : (
            <AppText fontSize="medium" fontFamily="ManropeBold" color="PureWhite">
              Xác nhận
            </AppText>
          )}
        </AppButton>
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
  container: {
    paddingHorizontal: 0,
    backgroundColor: AppColors.PureWhite,
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: AppColors.GreyDark,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.GreyLight,
    borderRadius: 8,
    backgroundColor: AppColors.PureWhite,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: AppColors.GreyDark,
  },
  eyeIcon: {
    padding: 10,
  },
  submitButton: {
    alignSelf: 'center',
    width: '60%',
    paddingVertical: 15,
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