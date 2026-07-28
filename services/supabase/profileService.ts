import type { BirthProfile } from '@/types/profile';
import { supabase } from '@/lib/supabase';

const isPreferredLanguage = (value: string): value is BirthProfile['preferredLanguage'] =>
  value === 'English' || value === 'Hindi' || value === 'Hinglish';

const isExplanationStyle = (value: string): value is BirthProfile['explanationStyle'] =>
  value === 'Simple explanations' ||
  value === 'Traditional' ||
  value === 'Detailed' ||
  value === 'Practical guidance';

export async function saveBirthProfile(userId: string, profile: BirthProfile) {
  const { error: profileError } = await supabase.from('profiles').upsert({
    user_id: userId,
    full_name: profile.fullName.trim() || null,
    display_name: profile.displayName.trim() || null,
  });

  if (profileError) throw profileError;

  const { error: birthProfileError } = await supabase.from('birth_profiles').upsert({
    user_id: userId,
    date_of_birth: profile.dateOfBirth,
    birth_time: profile.birthTime,
    birth_time_known: profile.birthTimeKnown,
    birth_city: profile.birthCity.trim() || null,
    birth_region: profile.birthRegion.trim() || null,
    birth_country: profile.birthCountry.trim() || null,
    latitude: profile.latitude,
    longitude: profile.longitude,
    timezone: profile.timezone,
    place_id: profile.placeId,
    interests: profile.interests,
    preferred_language: profile.preferredLanguage,
    explanation_style: profile.explanationStyle,
  });

  if (birthProfileError) throw birthProfileError;
}

export async function getBirthProfile(userId: string) {
  const [{ data: profile, error: profileError }, { data: birthProfile, error: birthProfileError }] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('birth_profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);

  if (profileError) throw profileError;
  if (birthProfileError) throw birthProfileError;
  if (!profile || !birthProfile) return null;

  return {
    fullName: profile.full_name ?? '',
    displayName: profile.display_name ?? '',
    dateOfBirth: birthProfile.date_of_birth,
    birthTime: birthProfile.birth_time,
    birthTimeKnown: birthProfile.birth_time_known,
    birthCity: birthProfile.birth_city ?? '',
    birthRegion: birthProfile.birth_region ?? '',
    birthCountry: birthProfile.birth_country ?? '',
    latitude: birthProfile.latitude,
    longitude: birthProfile.longitude,
    timezone: birthProfile.timezone,
    placeId: birthProfile.place_id,
    interests: birthProfile.interests as BirthProfile['interests'],
    preferredLanguage: isPreferredLanguage(birthProfile.preferred_language)
      ? birthProfile.preferred_language
      : 'English',
    explanationStyle: isExplanationStyle(birthProfile.explanation_style)
      ? birthProfile.explanation_style
      : 'Simple explanations',
  } satisfies BirthProfile;
}
