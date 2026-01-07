import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const LoadingSpinner = ({ size = 100 }) => {
  const rotationLarge = useRef(new Animated.Value(0)).current;
  const rotationSmall = useRef(new Animated.Value(0)).current;
  const rotationInner = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const largeAnimation = Animated.loop(
      Animated.timing(rotationLarge, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    const smallAnimation = Animated.loop(
      Animated.timing(rotationSmall, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    const innerAnimation = Animated.loop(
      Animated.timing(rotationInner, {
        toValue: 3,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    Animated.parallel([largeAnimation, smallAnimation, innerAnimation]).start();
  }, [rotationLarge, rotationSmall]);

  const rotateLarge = rotationLarge.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const rotateSmall = rotationSmall.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const rotateInner = rotationInner.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const outerRadius = size / 2 - 8;
  const innerRadius = size / 4;
  const middleRadius = size / 8;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.arcContainer,
          {
            width: size,
            height: size,
            transform: [{ rotate: rotateLarge }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={outerRadius}
            stroke="#004aad"
            strokeWidth={6}
            strokeDasharray={`${(Math.PI * outerRadius) / 8}, ${Math.PI * outerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
          />
          {/* Cánh lớn 2, xoay 120 độ */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={outerRadius}
            stroke="#004aad"
            strokeWidth={6}
            strokeDasharray={`${(Math.PI * outerRadius) / 8}, ${Math.PI * outerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(120, ${size / 2}, ${size / 2})`}
          />
          {/* Cánh lớn 3, xoay 240 độ */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={outerRadius}
            stroke="#004aad"
            strokeWidth={6}
            strokeDasharray={`${(Math.PI * outerRadius) / 8}, ${Math.PI * outerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(240, ${size / 2}, ${size / 2})`}
          />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          styles.arcContainer,
          {
            width: size,
            height: size,
            transform: [{ rotate: rotateSmall }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            stroke="#00a859"
            strokeWidth={4}
            strokeDasharray={`${(Math.PI * innerRadius) / 10}, ${Math.PI * innerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
          />
          {/* Cánh nhỏ 2, xoay 120 độ */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            stroke="#00a859"
            strokeWidth={4}
            strokeDasharray={`${(Math.PI * innerRadius) / 10}, ${Math.PI * innerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(120, ${size / 2}, ${size / 2})`}
          />
          {/* Cánh nhỏ 3, xoay 240 độ */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            stroke="#00a859"
            strokeWidth={4}
            strokeDasharray={`${(Math.PI * innerRadius) / 10}, ${Math.PI * innerRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(240, ${size / 2}, ${size / 2})`}
          />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          styles.arcContainer,
          {
            width: size,
            height: size,
            transform: [{ rotate: rotateInner }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={middleRadius}
            stroke="#ff5733"
            strokeWidth={3}
            strokeDasharray={`${(Math.PI * middleRadius) / 12}, ${Math.PI * middleRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={middleRadius}
            stroke="#ff5733"
            strokeWidth={3}
            strokeDasharray={`${(Math.PI * middleRadius) / 12}, ${Math.PI * middleRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(120, ${size / 2}, ${size / 2})`}
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={middleRadius}
            stroke="#ff5733"
            strokeWidth={3}
            strokeDasharray={`${(Math.PI * middleRadius) / 12}, ${Math.PI * middleRadius}`}
            strokeDashoffset={0}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(240, ${size / 2}, ${size / 2})`}
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  arcContainer: {
    position: 'absolute',
  },
});

export default LoadingSpinner;