import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, shadow } from '../theme';

// Offline flag emoji for every team in the tournament dataset.
const TEAM_FLAGS: Record<string, string> = {
  mar: '🇲🇦',
  esp: '🇪🇸',
  por: '🇵🇹',
  arg: '🇦🇷',
  fra: '🇫🇷',
  bra: '🇧🇷',
  eng: '🇬🇧',
  sen: '🇸🇳',
  usa: '🇺🇸',
  jpn: '🇯🇵',
  ger: '🇩🇪',
  ned: '🇳🇱',
  kor: '🇰🇷',
  can: '🇨🇦',
  mex: '🇲🇽',
  cro: '🇭🇷',
};

export function teamFlag(teamId: string): string {
  return TEAM_FLAGS[teamId] ?? '🏳️';
}

export function TeamFlag({
  teamId,
  size = 46,
  tint = 'rgba(255,255,255,0.05)',
}: {
  teamId: string;
  size?: number;
  tint?: string;
}) {
  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size * 0.28,
          backgroundColor: tint,
        },
      ]}
    >
      <Text style={{ fontSize: size * 0.58, lineHeight: size * 0.74 }}>{teamFlag(teamId)}</Text>
    </View>
  );
}

export function CategoryGlyph({
  glyph,
  color,
  size = 44,
}: {
  glyph: string;
  color: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.glyphWrap,
        {
          width: size,
          height: size,
          borderRadius: size * 0.29,
          backgroundColor: `${color}1C`,
          borderColor: `${color}55`,
        },
      ]}
    >
      <Text style={{ fontSize: size * 0.46, lineHeight: size * 0.6 }}>{glyph}</Text>
    </View>
  );
}

export function RatingPill({ rating }: { rating: number }) {
  return (
    <View style={styles.ratingPill}>
      <Text style={styles.star}>★</Text>
      <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
    </View>
  );
}

export function StatusDot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      }}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  glyphWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(245,197,24,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.22)',
  },
  star: {
    color: colors.goldBright,
    fontSize: 11,
    lineHeight: 13,
  },
  ratingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.goldBright,
  },
});
