import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCESS_TOKEN } from '@app/constants';

type UserType = {
  id: number;
  name: string;
  email: string;
  imageUrl: string;
  provider: string;
  phone?: string;
  address?: string;
  dateOfBirth?: string;
};

type UserStore = {
  user: UserType;
  accessToken: string | null;
  isLoggedIn: boolean;
  setUser: (user: UserType, token: string) => Promise<void>;
  loadUser: () => Promise<void>;
  logout: () => Promise<void>;
  clearUser: () => Promise<void>;
  updatedUser: (user: UserType) => Promise<void>;
};

const useUserStore = create<UserStore>((set) => ({
  user: { id: 0, name: '', email: '', imageUrl: '', provider: '', phone: '', address: '', dateOfBirth: '' },
  accessToken: null,
  isLoggedIn: false,

  setUser: async (user, token) => {
    await AsyncStorage.setItem(ACCESS_TOKEN, token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user, accessToken: token, isLoggedIn: true });
  },

  loadUser: async () => {
    const token = await AsyncStorage.getItem(ACCESS_TOKEN);
    const storedUser = await AsyncStorage.getItem('user');
    if (token && storedUser) {
      set({ user: JSON.parse(storedUser), accessToken: token, isLoggedIn: true });
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem(ACCESS_TOKEN);
    await AsyncStorage.removeItem('user');
    set({ user: { id: 0, name: '', email: '', imageUrl: '', provider: '', phone: '', address: '', dateOfBirth: '' }, accessToken: null, isLoggedIn: false });
  },

  clearUser: async () => {
    await AsyncStorage.removeItem('user');
    set({ user: { id: 0, name: '', email: '', imageUrl: '', provider: '', phone: '', address: '', dateOfBirth: '' } });
  },

  updatedUser: async (user) => {
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
}));

export { useUserStore };
