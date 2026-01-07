import { GET_ALL } from '@app/api/apiService';
import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet, Dimensions, Text } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';

type BannerType = {
  id: string | number;
  image: string;
};

const Banner = () => {
  const { width } = Dimensions.get('window');
  const [banners, setBanners] = useState<BannerType[]>([]);

  const fetchBanners = async () => {
    try {
      const response = await GET_ALL<BannerType[]>("banners");
      setBanners(response);
    } catch (error) {
      // console.log("Error fetching banners:", error);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  return (
    <View style={styles.container}>
      {banners.length > 0 ? (
        <Carousel
          loop
          width={width}
          height={180}
          autoPlay={true}
          autoPlayInterval={3000}
          data={banners}
          mode="parallax"
          renderItem={({ item }) => (
            <View style={styles.bannerItem}>
              <Image
                source={{ uri: item.image }}
                style={styles.image}
                resizeMode="stretch"
              />
            </View>
          )}
        />
      ) : (
        <Text style={styles.errorText}>Không có banner nào!</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerItem: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 15,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginTop: 20,
  },
});


export default Banner;
