import { Platform } from 'react-native';

export const theme = {
  colors: {
    background: '#0B1023',
    surface: '#171D33',
    surfaceElevated: '#222A43',
    border: '#39415B',
    gold: '#FFD21F',
    goldSoft: '#FFF2B0',
    violet: '#9C3BC3',
    violetSoft: '#E6C5FF',
    text: '#FCF8F0',
    textMuted: '#B4B7C7',
    success: '#2ED89B',
    error: '#FF8B9A',
    overlay: 'rgba(7, 10, 24, 0.86)',
  },
  typography: {
    display: 36,
    heading: 24,
    subheading: 18,
    body: 16,
    caption: 13,
    label: 14,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  } as const,
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64 },
  radius: { sm: 12, md: 20, lg: 28, pill: 999 },
  screenPadding: 18,
  shadows: {
    card: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
} as const;

export type ThemeColor = keyof typeof theme.colors;
