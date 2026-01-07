import {Platform} from 'react-native';

const isAndroid: boolean = Platform.OS === 'android';

enum AppColors {
  PrimaryBlue = '#2A4BA0',
  DarkBlue = '#153075',
  FillBlue = '#3399FF',
  PrimaryYellow = '#F9B023',
  PureWhite = '#FFF',
  Grey = '#B2BBCE',
  PureBlack = '#000000',
  LightOrange = '#FF8181',
  GreyLightest = '#8891A5',
  GreyDarkLight = '#3E4554',
  GreyDark = '#1E222B',
  LightWhite = '#F8F9FB',
  LightGrey = '#616A7D',
  Green = '#00C48C',
  LightFill = '#CCCCCC',
  Yellow = '#F7D154',
  GreyLight = '#C2C2C2',
  Danger = '#FF0000',
  White = '#FFFFFF',
  Bronze = '#B87333',    // Đồng (Màu đồng ánh đỏ)
  Silver = '#C0C0C0',    // Bạc (Màu bạc chuẩn)
  Gold = '#FFD700',      // Vàng (Vàng kim loại)
  Platinum = '#E5E4E2',  // Bạch Kim (Xám xanh nhẹ, cao cấp)
  Diamond = '#AEEEEE',   // Kim Cương (Xanh băng nhẹ)
  VIP = '#8B0000',       // VIP (Đỏ sẫm hoàng gia, sang trọng)
}

enum AppFonts {
  'ManropeRegular' = 'Manrope-Regular',
  'ManropeMedium' = 'Manrope-Medium',
  'ManropeSemiBold' = 'Manrope-SemiBold',
  'ManropeBold' = 'Manrope-Bold',
  'PacificoRegular' = 'Pacifico-Regular',
  'ItaliannoRegular' = 'Italianno-Regular'
}

enum FontSizes {
  'small' = 12,
  'regular' = 14,
  'medium' = 16,
  'large' = 18,
  'extraLarge' = 24,
  'huge' = 32,
  'infiniteLarge' = 50,
}

export {AppColors, AppFonts, FontSizes, isAndroid};
