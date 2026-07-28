import { create } from 'zustand';
import { secureStorage } from '@/lib/secureStorage';
import { emptyBirthProfile, type BirthProfile, type Interest } from '@/types/profile';

const PROFILE_KEY = 'birth-profile-v1';

type AppState = {
  isAppReady: boolean;
  hasCompletedOnboarding: boolean;
  profile: BirthProfile;
  hydrate: () => Promise<void>;
  setAppReady: (isReady: boolean) => void;
  setOnboardingCompleted: (completed: boolean) => Promise<void>;
  updateProfileField: <K extends keyof BirthProfile>(field: K, value: BirthProfile[K]) => void;
  setBirthDate: (dateOfBirth: string) => void;
  setBirthTime: (birthTime: string | null, birthTimeKnown: boolean) => void;
  toggleInterest: (interest: Interest) => void;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  resetAppState: () => Promise<void>;
};

export const useAppStore = create<AppState>((set) => ({
  isAppReady: false,
  hasCompletedOnboarding: false,
  profile: emptyBirthProfile,
  hydrate: async () => {
    const stored = await secureStorage.getJson<{ completed?: boolean; profile?: BirthProfile }>(
      PROFILE_KEY,
    );
    set({
      hasCompletedOnboarding: stored?.completed === true,
      profile: { ...emptyBirthProfile, ...stored?.profile },
      isAppReady: true,
    });
  },
  setAppReady: (isAppReady) => set({ isAppReady }),
  setOnboardingCompleted: async (hasCompletedOnboarding) => {
    const profile = useAppStore.getState().profile;
    await secureStorage.setJson(PROFILE_KEY, { completed: hasCompletedOnboarding, profile });
    set({ hasCompletedOnboarding });
  },
  updateProfileField: (field, value) =>
    set((state) => ({ profile: { ...state.profile, [field]: value } })),
  setBirthDate: (dateOfBirth) => set((state) => ({ profile: { ...state.profile, dateOfBirth } })),
  setBirthTime: (birthTime, birthTimeKnown) =>
    set((state) => ({ profile: { ...state.profile, birthTime, birthTimeKnown } })),
  toggleInterest: (interest) =>
    set((state) => ({
      profile: {
        ...state.profile,
        interests: state.profile.interests.includes(interest)
          ? state.profile.interests.filter((item) => item !== interest)
          : [...state.profile.interests, interest],
      },
    })),
  completeOnboarding: async () => {
    const profile = useAppStore.getState().profile;
    await secureStorage.setJson(PROFILE_KEY, { completed: true, profile });
    set({ hasCompletedOnboarding: true });
  },
  resetOnboarding: async () => {
    await secureStorage.remove(PROFILE_KEY);
    set({ hasCompletedOnboarding: false, profile: emptyBirthProfile });
  },
  resetAppState: async () => {
    await secureStorage.remove(PROFILE_KEY);
    set({ hasCompletedOnboarding: false, profile: emptyBirthProfile });
  },
}));
