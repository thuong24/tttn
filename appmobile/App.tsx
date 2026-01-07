import BottomNavBar from '@app/navigation/BottomNavBar';
import {CartScreen, ProductDetailsScreen, LoginScreen, OrderScreen, CouponScreen, UserInfoScreen, RegisterScreen, MembershipScreen, NotificationScreen, ChangePassScreen, ChatBoxScreen, OrderTrackingScreen} from '@app/screens';
import { useUserStore } from '@app/store/userStore';
import {AppScreensParamsList} from '@app/types';
import {AppColors} from '@app/utils';
import {
  ManropeBold,
  ManropeMedium,
  ManropeRegular,
  ManropeSemiBold,
  PacificoRegular,
  ItaliannoRegular,
} from '@assets/fonts';
import {NavigationContainer} from '@react-navigation/native';
import {
  NativeStackNavigationOptions,
  createNativeStackNavigator,
} from '@react-navigation/native-stack';
import {useFonts} from 'expo-font';
import { JSX, useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';

function App(): JSX.Element | null {
  const Stack = createNativeStackNavigator<AppScreensParamsList>();
  const [isLoading, setIsLoading] = useState(true);
  const loadUser = useUserStore((state) => state.loadUser);
  const isLoggedIn = useUserStore((state) => state.isLoggedIn);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await loadUser(); // Gọi loadUser từ store để tải token và user
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false); // Hoàn tất kiểm tra
      }
    };
    initializeApp();
  }, [loadUser]);

  const [fontsLoaded] = useFonts({
    ManropeRegular,
    ManropeMedium,
    ManropeSemiBold,
    ManropeBold,
    PacificoRegular,
    ItaliannoRegular,
  });

  if (!fontsLoaded || isLoading) {
    return null;
  }

  const screensOptions: NativeStackNavigationOptions = {
    headerShown: false,
    orientation: 'portrait',
    contentStyle: {
      backgroundColor: AppColors.PureWhite,
    },
    animation: 'slide_from_right',
  };

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={isLoggedIn ? 'BottomNavBar' : 'LoginScreen'}>
        <Stack.Screen
          name="BottomNavBar"
          component={BottomNavBar}
          options={screensOptions}
        />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="Cart"
          component={CartScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="LoginScreen"
          component={LoginScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="OrderScreen"
          component={OrderScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="CouponScreen"
          component={CouponScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="UserInfoScreen"
          component={UserInfoScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="RegisterScreen"
          component={RegisterScreen}
          options={screensOptions}
        />
         <Stack.Screen
          name="MembershipScreen"
          component={MembershipScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="NotificationScreen"
          component={NotificationScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="ChangePassScreen"
          component={ChangePassScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="ChatBoxScreen"
          component={ChatBoxScreen}
          options={screensOptions}
        />
        <Stack.Screen
          name="OrderTrackingScreen"
          component={OrderTrackingScreen}
          options={screensOptions}
        />
      </Stack.Navigator>
      <Toast />
    </NavigationContainer>
  );
}

export default App;
