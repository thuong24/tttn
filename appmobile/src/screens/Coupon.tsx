import { API_URL } from '@app/api/apiService';
import { AppText, QuickActionButton, Spacer } from '@app/components';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { useUserStore } from '@app/store/userStore';
import { AppScreensParamsList } from '@app/types';
import { AppColors } from '@app/utils';
import { ArrowIcon } from '@assets/svg';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { JSX, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Toast from 'react-native-toast-message';
import LoadingSpinner from '../components/LoadingSpinner';

type Coupon = {
  id: number;
  code: string;
  discountPercentage: number;
  minOrderValue: number;
  maxDiscountValue: number;
  expiresAt: string;
};

type CouponScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'CouponScreen'
>;

export default ({ navigation }: CouponScreenProps): JSX.Element => {
  const { user, accessToken } = useUserStore();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCoupons = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_URL}:8080/api/coupons/auto`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch coupons');
        }
        const data = await response.json();
        setCoupons(data);
      } catch (error) {
        console.error('Error fetching coupons:', error);
        Alert.alert('Lỗi', 'Không thể tải danh sách mã giảm giá.');
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.id) fetchCoupons();
  }, [user?.id, accessToken]);

  const copyCouponCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Toast.show({
      type: 'success',
      text1: 'Thành công',
      text2: `Đã copy mã ${code} vào clipboard!`,
    });
  };

  const renderCouponItem = ({ item }: { item: Coupon }) => {
    const isExpired = new Date(item.expiresAt) < new Date();

    return (
      <TouchableOpacity
        style={[styles.couponItem, isExpired && styles.expiredCoupon]}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={
            isExpired
              ? [AppColors.GreyLight, AppColors.GreyDark]
              : ['#FF6F61', '#FF9F1C']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBackground}
        >
          <FlexContainer direction="row" position="start">
            <View style={styles.iconContainer}>
              <FontAwesome5
                name="ticket-alt"
                size={30}
                color={AppColors.PureWhite}
                style={styles.icon}
              />
            </View>
            <View style={styles.couponContent}>
              <AppText fontFamily="ManropeBold" fontSize="large" color="PureWhite">
                Giảm {item.discountPercentage}%
              </AppText>
              <Spacer space={5} />
              <AppText fontSize="small" color="PureWhite">
                Mã: {item.code}
              </AppText>
              <AppText fontSize="small" color="PureWhite">
                Đơn tối thiểu: {item.minOrderValue.toLocaleString()} đ
              </AppText>
              <AppText fontSize="small" color="PureWhite">
                Giảm tối đa: {item.maxDiscountValue.toLocaleString()} đ
              </AppText>
              <AppText fontSize="small" color="PureWhite">
                Hết hạn: {new Date(item.expiresAt).toLocaleDateString()}
              </AppText>
            </View>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={() => copyCouponCode(item.code)}
              disabled={isExpired}
            >
              <AppText fontSize="small" color="PureWhite">
                {isExpired ? 'Hết hạn' : 'Copy'}
              </AppText>
            </TouchableOpacity>
          </FlexContainer>
        </LinearGradient>
      </TouchableOpacity>
    );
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
            style={{ marginLeft: 15 }}
            color="PrimaryBlue"
          >
            Voucher
          </AppText>
        </FlexContainer>
      </PaddingContainer>
      <PaddingContainer>
        {coupons.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/7486/7486747.png',
              }}
              style={styles.emptyImage}
            />
            <Spacer space={20} />
            <AppText fontFamily="ManropeBold" fontSize="medium" color="GreyDark">
              Chưa có mã giảm giá nào!
            </AppText>
            <AppText fontSize="small" color="GreyDark">
              Mua sắm ngay để nhận ưu đãi hấp dẫn nhé!
            </AppText>
          </View>
        ) : (
          <FlatList
            data={coupons}
            renderItem={renderCouponItem}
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
  couponItem: {
    marginBottom: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    overflow: 'hidden',
  },
  expiredCoupon: {
    opacity: 0.6,
  },
  gradientBackground: {
    padding: 15,
    borderWidth: 2,
    borderColor: AppColors.PureWhite,
    borderStyle: 'dashed',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  icon: {
    opacity: 0.9,
  },
  couponContent: {
    flex: 1,
  },
  copyButton: {
    backgroundColor: AppColors.PrimaryBlue,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyImage: {
    width: 150,
    height: 150,
    opacity: 0.8,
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