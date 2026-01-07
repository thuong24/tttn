type AppScreensParamsList = {
  HomeScreen: undefined;
  CategoriesScreen: undefined;
  FavoritesScreen: undefined;
  MoreScreen: undefined;
  ProductDetails: {product: ProductType};
  Cart: undefined;
  BottomNavBar: undefined;
  LoginScreen: { error?: string, key: string };
  RegisterScreen: undefined;
  OrderScreen: undefined;
  CouponScreen: undefined;
  UserInfoScreen: undefined;
  MembershipScreen: undefined;
  NotificationScreen: undefined;
  ChangePassScreen: undefined;
  ChatBoxScreen: undefined;
  OrderTrackingScreen: undefined;
};

type ProductType = {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
  isFavorite: boolean;
  reviews?: ReviewType[];
  categoryId: number;
  brandId: number;
};

type CategoryType = {
  id: number;
  name: string;
  image: string;
};

type BrandType = {
  id: number;
  name: string;
  image: string;
};

type ReviewType = {
  id: number;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerEmail: string;
  date: string;
  avatar: string;
};

type Notification = {
  id: number;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
};

type ProductsList = ProductType[];

export type {AppScreensParamsList, ProductType, ProductsList, CategoryType, BrandType, ReviewType, Notification};
