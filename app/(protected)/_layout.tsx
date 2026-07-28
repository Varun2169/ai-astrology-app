import { Redirect, Slot } from 'expo-router';
import { LoadingSpinner } from '@/components/common';
import { useAuthStore } from '@/store/authStore';

export default function ProtectedLayout() {
  const isAuthReady = useAuthStore((state) => state.isAuthReady);
  const session = useAuthStore((state) => state.session);
  if (!isAuthReady) return <LoadingSpinner message="Securing your profile…" />;
  if (!session) return <Redirect href="/auth" />;
  return <Slot />;
}
