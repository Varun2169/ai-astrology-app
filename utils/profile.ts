import type { AstrologyProfilePayload, BirthProfile } from '@/types/profile';

export const firstName = (profile: BirthProfile) =>
  (profile.displayName || profile.fullName).trim().split(/\s+/)[0] || 'Seeker';

export const buildAstrologyProfilePayload = (profile: BirthProfile): AstrologyProfilePayload => ({
  name: profile.fullName.trim(),
  dateOfBirth: profile.dateOfBirth,
  birthTime: profile.birthTimeKnown ? profile.birthTime : null,
  birthTimeKnown: profile.birthTimeKnown,
  location: {
    city: profile.birthCity.trim(),
    region: profile.birthRegion.trim(),
    country: profile.birthCountry.trim(),
    placeId: profile.placeId,
  },
  coordinates:
    profile.latitude !== null && profile.longitude !== null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null,
  timezone: profile.timezone,
  interests: profile.interests,
  preferredLanguage: profile.preferredLanguage,
  explanationStyle: profile.explanationStyle,
});
