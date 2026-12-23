import { Platform, StyleSheet } from 'react-native';

export const colors = {
  bg: '#080A0F',
  surface: '#0E1117',
  card: '#141720',
  cardAlt: '#1A1D24',
  cardHi: '#1F232D',
  border: 'rgba(255,255,255,0.08)',
  borderSoft: 'rgba(255,255,255,0.05)',
  borderStrong: '#2A2D35',
  red: '#C1272D',
  redBright: '#E63946',
  redDark: '#8E1B20',
  gold: '#D4AF37',
  goldBright: '#F5C518',
  green: '#22C55E',
  blue: '#3B82F6',
  orange: '#F97316',
  purple: '#A855F7',
  text: '#FFFFFF',
  textSoft: '#E5E7EB',
  textMuted: '#8A8F9E',
  textDim: '#5B6170',
  black: '#000000',
  white: '#FFFFFF',
};

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displaySemi: 'SpaceGrotesk_600SemiBold',
  displayMed: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMed: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  bodyBlack: 'Inter_800ExtraBold',
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  full: 999,
};

export const shadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  android: { elevation: 6 },
  default: {},
});

export const shared = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 36,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardSoft: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 38,
    color: colors.text,
    letterSpacing: -0.8,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    color: colors.text,
    letterSpacing: -0.5,
  },
  h3: {
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    lineHeight: 23,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  bodyBold: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  small: {
    fontFamily: fonts.bodyMed,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  tiny: {
    fontFamily: fonts.bodySemi,
    fontSize: 10,
    lineHeight: 14,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
});
