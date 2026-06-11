import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useThemeStore = create(
  persist(
    set => ({
      theme: 'light',
      isHydrated: false,

      setHydrated: hydrated => set({ isHydrated: hydrated }),

      toggleTheme: () =>
        set(state => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
    }),
    {
      name: 'theme-storage',

      storage: {
        getItem: async name => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },

        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },

        removeItem: async name => {
          await AsyncStorage.removeItem(name);
        },
      },
      onRehydrateStorage: () => state => {
        if (state) {
          state.setHydrated(true);
        }
      },
    },
  ),
);

export default useThemeStore;
