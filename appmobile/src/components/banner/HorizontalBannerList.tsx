import {ACTIVE_BUTTON_OPACITY} from '@app/constants';
import {ProductType} from '@app/types';
import {AppColors} from '@app/utils';
import React, {JSX, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

type HorizontalBannerListProps = {
  list: ProductType[] | undefined;
  onPress?: (product: ProductType) => void;
  style?: ViewStyle;
};

export default ({
  list = [],
  onPress,
  style,
}: HorizontalBannerListProps): JSX.Element | null => {
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (list.length > 0) {
        setCurrentIndex(prevIndex =>
          prevIndex === 0 ? list.length - 1 : prevIndex - 1,
        );
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [list]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        x: currentIndex * 190,
        animated: true,
      });
    }
  }, [currentIndex]);

  return list.length ? (
    <ScrollView
      ref={scrollRef}
      horizontal
      style={{...styles.list, ...style}}
      showsHorizontalScrollIndicator={false}>
      {list.map(item => {
        return (
          <TouchableOpacity
            activeOpacity={ACTIVE_BUTTON_OPACITY}
            key={item.id}
            onPress={() => onPress && onPress(item)}
            style={styles.listItemWrapper}>
            <Image
              resizeMode="cover"
              source={{uri: item.thumbnail}}
              style={styles.listItem}
            />
          </TouchableOpacity>
        );
      })}
      <View style={{width: 5}} />
    </ScrollView>
  ) : (
    <View
      style={{
        ...styles.list,
        ...styles.loadingIndicator,
      }}>
      <ActivityIndicator color={AppColors.PrimaryBlue} />
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 5,
    height: 200,
  },
  listItemWrapper: {
    height: 200,
    width: 180,
    marginHorizontal: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.GreyLightest,
    overflow: 'hidden',
  },
  listItem: {
    height: '100%',
    width: '100%',
  },
  loadingIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

