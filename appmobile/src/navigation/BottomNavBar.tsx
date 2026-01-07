import { AppText, Spacer } from '@app/components';
import { ACTIVE_BUTTON_OPACITY, TAB_ICON_SIZE } from '@app/constants';
import { FlexContainer } from '@app/containers';
import { CategoriesScreen, FavoritesScreen, HomeScreen, MoreScreen } from '@app/screens';
import { AppScreensParamsList } from '@app/types';
import { AppColors, isAndroid } from '@app/utils';
import {
  CategoryIcon,
  HeartIcon as FavoritesIcon,
  HomeIcon,
  ThreeVerticalDotsIcon as MoreIcon,
} from '@assets/svg';
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

const BottomTab = createBottomTabNavigator<AppScreensParamsList>();

type TabIconProps = {
  isFocused: boolean;
  index: number;
  label: string;
};

const bottomNavIcons = [HomeIcon, CategoryIcon, FavoritesIcon, MoreIcon];

const RenderTabIcon = ({ isFocused, index, label }: TabIconProps) => {
  const BottomTabIcon = bottomNavIcons[index];
  return (
    <FlexContainer position="center" key={isFocused ? 'focused' : 'unfocused'}>
      <BottomTabIcon
        fill={isFocused ? AppColors.PrimaryYellow : 'none'}
        stroke={isFocused ? 'none' : AppColors.GreyDark}
        height={TAB_ICON_SIZE}
        width={TAB_ICON_SIZE}
      />
      <Spacer space={1} />
      <AppText fontSize="small" color={isFocused ? 'PrimaryYellow' : 'LightWhite'}  style={{ textAlign: 'center' }}>
        {label}
      </AppText>
    </FlexContainer>
  );
};

const BottomTabBar = ({ state, navigation }: BottomTabBarProps) => {
  return (
    <View style={styles.bottomTab}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const tabBarLabel =
          route.name === 'HomeScreen'
            ? 'Trang chủ'
            : route.name === 'CategoriesScreen'
            ? 'Sản phẩm'
            : route.name === 'FavoritesScreen'
            ? 'Yêu thích'
            : 'Nhiều hơn';

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (isFocused) {
            navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
              data: { scrollToTop: true } as unknown as undefined, // Type assertion
            });
          } else if (!event.defaultPrevented) {
            navigation.navigate(route.name, { merge: true });
          }
        };

        return (
          <TouchableOpacity
            activeOpacity={ACTIVE_BUTTON_OPACITY}
            key={route.key}
            onPress={onPress}
            style={styles.tabIcon}>
            <RenderTabIcon
              isFocused={isFocused}
              index={index}
              label={tabBarLabel}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const bottomTabScreenOptions: BottomTabNavigationOptions = {
  tabBarHideOnKeyboard: true,
  headerShown: false,
};

const initialRouteName: keyof AppScreensParamsList = 'HomeScreen';

export default () => {
  return (
    <BottomTab.Navigator
      initialRouteName={initialRouteName}
      detachInactiveScreens
      tabBar={(props: BottomTabBarProps) => <BottomTabBar {...props} />}>
      <BottomTab.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={bottomTabScreenOptions}
      />
      <BottomTab.Screen
        name="CategoriesScreen"
        component={CategoriesScreen}
        options={bottomTabScreenOptions}
      />
      <BottomTab.Screen
        name="FavoritesScreen"
        component={FavoritesScreen}
        options={bottomTabScreenOptions}
      />
      <BottomTab.Screen
        name="MoreScreen"
        component={MoreScreen}
        options={bottomTabScreenOptions}
      />
    </BottomTab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    padding: 10,
  },
  bottomTab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(42, 75, 160, 0.8)',
    height: isAndroid ? 50 : 60,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
  },
});