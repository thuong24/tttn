import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Modal,
  TextInput,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { AppScreensParamsList } from '@app/types';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { AppColors } from '@app/utils';
import { AppButton, AppText, QuickActionButton, Spacer } from '@app/components';
import { ArrowIcon } from '@assets/svg';
import { useUserStore } from '@app/store/userStore';
import { API_URL } from '@app/api/apiService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCESS_TOKEN } from '../constants';
import LoadingSpinner from '../components/LoadingSpinner';
import { LinearGradient } from 'expo-linear-gradient';

type MembershipScreenProps = BottomTabScreenProps<AppScreensParamsList, 'MembershipScreen'>;

export default ({ navigation }: MembershipScreenProps) => {
  const { user, logout } = useUserStore();
  const [accumulate, setAccumulate] = useState<number>(0);
  const [last30DaysSpending, setLast30DaysSpending] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [pointsToExchange, setPointsToExchange] = useState('');
  const [exchangeLoading, setExchangeLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const token = await AsyncStorage.getItem(ACCESS_TOKEN);
        if (!token || !user?.id) {
          setAccumulate(0);
          setLast30DaysSpending(0);
          setIsLoading(false);
          return;
        }

        // Fetch điểm tích lũy
        const accumulateRes = await fetch(`${API_URL}:8080/user/accumulate`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (accumulateRes.status === 401 || accumulateRes.status === 403) {
          handleSessionExpired();
          return;
        }

        if (accumulateRes.ok) {
          const data = await accumulateRes.json();
          setAccumulate(data.accumulate || 0);
        }

        // Fetch tổng chi tiêu 30 ngày qua
        const spendingRes = await fetch(`${API_URL}:8080/api/reports/user-spending-last-30-days`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (spendingRes.status === 401 || spendingRes.status === 403) {
          handleSessionExpired();
          return;
        }

        if (spendingRes.ok) {
          const data = await spendingRes.json();
          setLast30DaysSpending(data.totalSpending || 0);
        }
      } catch (err) {
        console.error('Error fetching membership data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const handleSessionExpired = () => {
      Alert.alert(
        'Phiên hết hạn',
        'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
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
    };

    fetchData();
  }, [user?.id, navigation, logout]);

  const getMembershipLevel = (points: number) => {
    if (points < 500) return { level: 'Thành viên mới', icon: 'user', color: '#9E9E9E', bg: '#f0f0f0' };
    if (points < 2000) return { level: 'Đồng', icon: 'medal', color: '#CD7F32', bg: '#f9e4d4' };
    if (points < 5000) return { level: 'Bạc', icon: 'medal', color: '#C0C0C0', bg: '#e8e8e8' };
    if (points < 10000) return { level: 'Vàng', icon: 'trophy', color: '#FFD700', bg: '#fff8e1' };
    if (points < 20000) return { level: 'Bạch Kim', icon: 'chess-queen', color: '#E5E4E2', bg: '#f5f5f5' };
    if (points < 60000) return { level: 'Kim Cương', icon: 'gem', color: '#B9F2FF', bg: '#e0f7fa' };
    return { level: 'VIP Elite', icon: 'crown', color: '#FF69B4', bg: '#fce4ec' };
  };

  const membership = getMembershipLevel(accumulate);

  const membershipBenefits = [
    { level: 'Thành viên mới', points: '0 - 499', benefit: 'Ưu đãi cơ bản' },
    { level: 'Đồng', points: '500 - 1.999', benefit: 'Giảm 5% đơn từ 500k' },
    { level: 'Bạc', points: '2.000 - 4.999', benefit: 'Giảm 7% + quà sinh nhật' },
    { level: 'Vàng', points: '5.000 - 9.999', benefit: 'Giảm 10% + freeship' },
    { level: 'Bạch Kim', points: '10.000 - 19.999', benefit: 'Giảm 12% + quà độc quyền' },
    { level: 'Kim Cương', points: '20.000 - 59.999', benefit: 'Giảm 15% + ưu tiên hỗ trợ' },
    { level: 'VIP Elite', points: '60.000+', benefit: 'Giảm 20% + quà VIP hàng tháng' },
  ];

  const handleExchangePoints = async () => {
      const points = parseInt(pointsToExchange);
      if (isNaN(points) || points <= 0) {
        Alert.alert('Lỗi', 'Vui lòng nhập số điểm hợp lệ lớn hơn 0');
        return;
      }
  
      if (points > accumulate) {
        Alert.alert('Lỗi', 'Số điểm muốn đổi vượt quá điểm hiện có');
        return;
      }
  
      setExchangeLoading(true);
      try {
        const token = await AsyncStorage.getItem(ACCESS_TOKEN);
        const response = await fetch(`${API_URL}:8080/api/coupon/exchange-points?points=${points}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
  
        const result = await response.json();
  
        if (response.ok && result.success) {
          Alert.alert(
            'Đổi điểm thành công! 🎉',
            `Bạn đã nhận mã giảm giá: ${result.data?.code || result.message.split('Mã giảm giá: ')[1] || 'N/A'}\n\n` +
            `Giá trị: ${points * 1000} ₫\n` +
            `Hết hạn sau 24 giờ - Nhanh tay sử dụng nhé! ⏰`,
            [{ text: 'OK', onPress: () => {
              setModalVisible(false);
              setPointsToExchange('');
              setAccumulate(prev => prev - points); // Cập nhật điểm ngay
            } }]
          );
        } else {
          Alert.alert('Thất bại', result.message || 'Đổi điểm không thành công');
        }
      } catch (err) {
        Alert.alert('Lỗi kết nối', 'Không thể kết nối đến máy chủ');
      } finally {
        setExchangeLoading(false);
      }
    };

  return (
    <MainContainer fillHeight style={{ paddingHorizontal: 0 }}>
      {/* Header */}
      <PaddingContainer>
        <FlexContainer direction="row" position="start">
          <QuickActionButton onPress={navigation.goBack}>
            <ArrowIcon fill={AppColors.GreyDark} height={12} width={12} />
          </QuickActionButton>
          <AppText fontSize="large" fontFamily="ManropeBold" style={{ marginLeft: 15 }}>
            Hạng Thành Viên
          </AppText>
        </FlexContainer>
      </PaddingContainer>

      {/* Loading */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <LoadingSpinner size={80} />
        </View>
      )}

      {/* Main Content */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Card chính: Điểm & Hạng */}
        <LinearGradient
          colors={['#06cf17ff', '#14B8A6', '#86ecdfff']}
          style={[styles.membershipCard]}
        >
          <View style={styles.cardHeader}>
            <Icon name={membership.icon} size={50} color={membership.color} />
            <View style={styles.cardInfo}>
              <AppText color="PrimaryBlue" fontFamily="ManropeBold" fontSize="extraLarge">
                {membership.level}
              </AppText>
              <AppText color="GreyDark" fontSize="medium">
                Hạng thành viên hiện tại
              </AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.cardFooter}>
            <View style={styles.pointsSection}>
              <AppText color="PrimaryBlue" fontFamily="ManropeBold" fontSize="extraLarge">
                {accumulate.toLocaleString()}
              </AppText>
              <AppText color="GreyDark" fontSize="medium">
                Điểm tích lũy
              </AppText>
            </View>
          </View>
        </LinearGradient>

        {/* Thống kê 30 ngày */}
        <PaddingContainer>
          <View style={styles.statsCard}>
            <AppText fontFamily="ManropeBold" fontSize="large" color="PrimaryBlue">
              Thống kê 30 ngày gần nhất
            </AppText>
            <View style={styles.statsDivider} />

            <FlexContainer direction="row" position="rowBetween">
              <AppText fontSize="medium" color="GreyDark">
                Tổng chi tiêu
              </AppText>
              <AppText fontFamily="ManropeBold" fontSize="large" color="PrimaryBlue">
                {last30DaysSpending.toLocaleString()} ₫
              </AppText>
            </FlexContainer>
          </View>
        </PaddingContainer>

        {/* Bảng lợi ích hạng */}
        <PaddingContainer>
          <AppText fontFamily="ManropeBold" fontSize="large" color="PrimaryBlue" style={{ marginBottom: 16 }}>
            Bảng Lợi Ích Hạng Thành Viên
          </AppText>

          {membershipBenefits.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.benefitItem,
                item.level === membership.level && styles.currentLevelItem,
              ]}
              activeOpacity={0.7}
            >
              <FlexContainer direction="row" position="rowBetween">
                <View>
                  <AppText fontFamily="ManropeBold" fontSize="medium">
                    {item.level}
                  </AppText>
                  <AppText fontSize="small" color="GreyDark">
                    {item.points} điểm
                  </AppText>
                </View>
                <AppText fontSize="small" style={{ flex: 1, textAlign: 'right', marginLeft: 10 }}>
                  {item.benefit}
                </AppText>
              </FlexContainer>
            </TouchableOpacity>
          ))}
          <AppButton
                                   backgroundColor="PrimaryBlue"
                                   color="LightWhite"
                                   onPress={() => setModalVisible(true)}>
                                   <Text>Đổi điểm</Text>
                                 </AppButton>
        </PaddingContainer>
      </ScrollView>
      {/* Modal đổi điểm */}
            <Modal visible={modalVisible} transparent animationType="slide">
              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
                <View style={styles.modalOverlay}>
                  <View style={styles.modalContent}>
                    <AppText fontFamily="ManropeBold" fontSize="large" style={{marginBottom: 20, textAlign: 'center'}}>
                      Đổi điểm thành mã giảm giá
                    </AppText>
                    <AppText fontFamily="ManropeRegular" fontSize="regular" style={{marginBottom: 20}}>
                      Bạn có thể đổi mỗi điểm lấy 1.000 ₫ giá trị mã giảm giá. Ví dụ: Đổi 100 điểm sẽ nhận mã giảm giá trị giá 100.000 ₫.
                    </AppText>
                    <AppText fontSize="medium" color="DarkBlue">
                      Điểm hiện có: <AppText fontFamily="ManropeBold">{accumulate.toLocaleString()}</AppText>
                    </AppText>
      
                    <Spacer space={20} />
      
                    <TextInput
                      style={styles.input}
                      placeholder="Nhập số điểm muốn đổi"
                      keyboardType="numeric"
                      value={pointsToExchange}
                      onChangeText={setPointsToExchange}
                      returnKeyType="done"
                    />
                    {pointsToExchange && !isNaN(parseInt(pointsToExchange)) && parseInt(pointsToExchange) > 0 && (
                      <AppText fontSize="medium" color="PrimaryBlue" style={{marginTop: 10}}>
                        Bạn sẽ nhận được mã giảm giá trị giá: <AppText fontFamily="ManropeBold">
                          {(parseInt(pointsToExchange) * 1000).toLocaleString()} ₫
                        </AppText>
                      </AppText>
                    )}
      
                    <Spacer space={30} />
      
                    <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                      <AppButton
                        backgroundColor="GreyLight"
                        color="GreyDark"
                        onPress={() => {
                          setModalVisible(false);
                          setPointsToExchange('');
                        }}
                        style={{flex: 1, marginRight: 10}}>
                                            <Text>Huỷ</Text>
      
                        </AppButton>
                      <AppButton
                        backgroundColor="PrimaryBlue"
                        onPress={handleExchangePoints}
                        disabled={exchangeLoading || !pointsToExchange || parseInt(pointsToExchange) <= 0}
                        style={{flex: 1}}>
                        {exchangeLoading ? 'Đang đổi...' : 'Đổi điểm'}
                        </AppButton>
                    </View>
                  </View>
                </View>
              </KeyboardAvoidingView>
            </Modal>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  membershipCard: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 28,
    padding: 24,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardInfo: {
    marginLeft: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#e3e8f5',
    marginVertical: 20,
  },
  cardFooter: {
    alignItems: 'center',
  },
  pointsSection: {
    alignItems: 'center',
  },
  statsCard: {
    backgroundColor: '#56e76eff',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#2A4BA0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  statsDivider: {
    height: 1,
    backgroundColor: AppColors.PrimaryBlue + '30',
    marginVertical: 16,
  },
  benefitItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  currentLevelItem: {
    backgroundColor: AppColors.PrimaryBlue + '15',
    borderWidth: 2,
    borderColor: AppColors.PrimaryBlue,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Manrope-Medium',
  },
});