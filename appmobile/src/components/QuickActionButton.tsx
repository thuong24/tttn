import React from 'react';
import {StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';
import {FlexContainer} from '@app/containers';
import {AppColors, isAndroid} from '@app/utils';
import {ACTIVE_BUTTON_OPACITY} from '@app/constants';

type QuickActionButtonProps = {
  children: React.ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
  onPress: () => void;
  noBackground?: boolean;
};

export default ({
  children,
  onPress,
  disabled,
  style,
  noBackground,
}: QuickActionButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={ACTIVE_BUTTON_OPACITY}>
      <FlexContainer
        position="center"
        style={{
          ...(noBackground ? {} : styles.container),
          opacity: disabled ? 0.7 : 1,
          ...style,
        }}>
        {children}
      </FlexContainer>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: isAndroid ? 30 : 26,
    width: isAndroid ? 30 : 26,
    backgroundColor: AppColors.LightWhite,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "#DDDDDD",
  },
});

// <QuickActionButton onPress noBackground>
//   <Icon height={18} width={18} />
// </QuickActionButton>
