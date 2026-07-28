export const interestOptions = [
  'Career',
  'Love and relationships',
  'Marriage',
  'Education',
  'Finance',
  'Family',
  'Personal growth',
  'Spirituality',
  'Daily horoscope',
] as const;

export type Interest = (typeof interestOptions)[number];
export type PreferredLanguage = 'English' | 'Hindi' | 'Hinglish';
export type ExplanationStyle =
  'Simple explanations' | 'Traditional' | 'Detailed' | 'Practical guidance';

export type BirthProfile = {
  fullName: string;
  displayName: string;
  dateOfBirth: string | null;
  birthTime: string | null;
  birthTimeKnown: boolean;
  birthCity: string;
  birthRegion: string;
  birthCountry: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  placeId: string | null;
  interests: Interest[];
  preferredLanguage: PreferredLanguage;
  explanationStyle: ExplanationStyle;
};

export const emptyBirthProfile: BirthProfile = {
  fullName: '',
  displayName: '',
  dateOfBirth: null,
  birthTime: null,
  birthTimeKnown: true,
  birthCity: '',
  birthRegion: '',
  birthCountry: '',
  latitude: null,
  longitude: null,
  timezone: null,
  placeId: null,
  interests: [],
  preferredLanguage: 'English',
  explanationStyle: 'Simple explanations',
};

export type AstrologyProfilePayload = {
  name: string;
  dateOfBirth: string | null;
  birthTime: string | null;
  birthTimeKnown: boolean;
  location: { city: string; region: string; country: string; placeId: string | null };
  coordinates: { latitude: number; longitude: number } | null;
  timezone: string | null;
  interests: Interest[];
  preferredLanguage: PreferredLanguage;
  explanationStyle: ExplanationStyle;
};
