import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';

import {zustandStorage} from '../storage';

type ThemeMode = 'light' | 'dark' | 'system';
type Language = 'en' | 'zh';

interface AppState {
  theme: ThemeMode;
  language: Language;
  onboardingCompleted: boolean;
}

interface AppActions {
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: Language) => void;
  completeOnboarding: () => void;
  reset: () => void;
}

type AppStore = AppState & AppActions;

const initialState: AppState = {
  theme: 'system',
  language: 'zh',
  onboardingCompleted: false,
};

export const useAppStore = create<AppStore>()(
  persist(
    set => ({
      ...initialState,

      setTheme: theme => {
        set({theme});
      },

      setLanguage: language => {
        set({language});
      },

      completeOnboarding: () => {
        set({onboardingCompleted: true});
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
