import React, { JSX } from 'react';
import { View, StyleSheet } from 'react-native';
import WebView from 'react-native-webview';
import { FlexContainer, MainContainer, PaddingContainer } from '@app/containers';
import { AppText, QuickActionButton } from '@app/components';
import { ArrowIcon } from '@assets/svg';
import { AppColors } from '@app/utils';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { AppScreensParamsList } from '@app/types';

type OrderTrackingScreenProps = BottomTabScreenProps<
  AppScreensParamsList,
  'OrderTrackingScreen'
>;

const MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
    crossorigin=""
  />
  <style>
    body { margin: 0; padding: 0; }
    #map { height: 100vh; width: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script
    src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
    crossorigin=""
  ></script>
  <script>
    const map = L.map('map').setView([10.7769, 106.7009], 13); // Vị trí giả lập (TP.HCM)
    L.tileLayer('https://tile.thunderforest.com/atlas/{z}/{x}/{y}.png?apikey=20c6a217a413424296a113fc23e66517', {
      maxZoom: 18,
      tileSize: 512,
      zoomOffset: -1,
      detectRetina: true,
      attribution: '© <a href="https://www.thunderforest.com">Thunderforest</a>, © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      subdomains: 'abc',
    }).addTo(map);
    L.marker([10.7769, 106.7009])
      .addTo(map)
      .bindPopup('<b>Vị trí đơn hàng</b><br>Đơn hàng của bạn đang ở đây.')
      .openPopup();
  </script>
</body>
</html>
`;

export default ({ navigation }: OrderTrackingScreenProps): JSX.Element => {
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
          >
            Theo dõi đơn hàng
          </AppText>
        </FlexContainer>
      </PaddingContainer>

      <View style={styles.container}>
        <WebView
          originWhitelist={['*']}
          source={{ html: MAP_HTML }}
          style={styles.map}
        />
      </View>
    </MainContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
});