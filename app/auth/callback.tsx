import { useEffect, useState } from 'react';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { ErrorState, LoadingSpinner, ScreenContainer } from '@/components/common';
import { completeAuthCallback } from '@/services/supabase/authService';

export default function AuthCallbackScreen() {
  const url = Linking.useLinkingURL();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    void completeAuthCallback(url)
      .then(() => {
        const type = new URL(url).searchParams.get('type');
        router.replace(type === 'recovery' ? '/auth/update-password' : '/account');
      })
      .catch((callbackError: unknown) => {
        setError(
          callbackError instanceof Error ? callbackError.message : 'Unable to verify this link.',
        );
      });
  }, [url]);

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="This link could not be completed"
          message={error}
          onRetry={() => router.replace('/auth')}
        />
      </ScreenContainer>
    );
  }
  return <LoadingSpinner message="Verifying your secure link…" />;
}
