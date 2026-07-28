type PublicEnvironment = {
  appEnv: string;
  supabaseUrl?: string;
  supabasePublishableKey?: string;
};

const value = (name: string) => process.env[name]?.trim() || undefined;

export const env: PublicEnvironment = {
  appEnv: value('EXPO_PUBLIC_APP_ENV') ?? 'development',
  supabaseUrl: value('EXPO_PUBLIC_SUPABASE_URL'),
  supabasePublishableKey: value('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
};

export const requirePublicEnv = (name: keyof Omit<PublicEnvironment, 'appEnv'>): string => {
  const envValue = env[name];
  if (!envValue)
    throw new Error(
      `Missing required public environment variable: EXPO_PUBLIC_${name === 'supabaseUrl' ? 'SUPABASE_URL' : 'SUPABASE_PUBLISHABLE_KEY'}`,
    );
  return envValue;
};
