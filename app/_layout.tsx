import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LoadingSpinner } from '@/components/common';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';

export default function RootLayout() {
  const isAppReady = useAppStore((state) => state.isAppReady);
  const hydrate = useAppStore((state) => state.hydrate);
  const initializeAuth = useAuthStore((state) => state.initialize);
  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  useEffect(() => {
    if (!isAppReady) return;
    let cleanup: (() => void) | undefined;
    void initializeAuth().then((unsubscribe) => {
      cleanup = unsubscribe;
    });
    return () => cleanup?.();
  }, [initializeAuth, isAppReady]);
  if (!isAppReady) return <LoadingSpinner message="Aligning the stars…" />;
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
    </>
  );
}
