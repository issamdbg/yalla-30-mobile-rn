import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Match } from '../data/matches';
import { teams } from '../data/teams';
import { stadiums } from '../data/stadiums';
import { colors, fonts, radii, shadow } from '../theme';
import { formatMatchDate, formatMatchTime } from '../lib/format';
import { useSettings } from '../context/SettingsContext';
import { TeamFlag } from './Flag';
import { tap } from '../lib/haptics';

export const STAGE_KEYS: Record<string, string> = {
  'Group Stage': 'matches.stageGroup',
  'Round of 16': 'matches.stageR16',
  'Quarter-Finals': 'matches.stageQF',
  'Semi-Finals': 'matches.stageSF',
  Final: 'matches.stageFinal',
};

export function stageLabel(stage: string, t: (key: string) => string): string {
  return STAGE_KEYS[stage] ? t(STAGE_KEYS[stage]) : stage;
}

export function groupLabel(groupId?: string): string {
  if (!groupId) return '';
  const suffix = groupId.split('-').pop() || '';
  return `Group ${suffix.toUpperCase()}`;
}

const TEAM_TINTS: Record<string, string> = {
  mar: '#C1272D',
  esp: '#C60B1E',
  por: '#046A38',
  arg: '#4C9AD6',
  fra: '#1D3F8F',
  bra: '#009C3B',
  eng: '#CF081F',
  sen: '#00853F',
  usa: '#2B4C9B',
  jpn: '#BC002D',
  ger: '#B8860B',
  ned: '#F36C21',
  kor: '#C60C30',
  can: '#D80621',
  mex: '#006847',
  cro: '#C8102E',
};

export function MatchCard({
  match,
  compact,
  onPress,
}: {
  match: Match;
  compact?: boolean;
  onPress?: () => void;
}) {
  const router = useRouter();
  const { t } = useSettings();
  const home = teams.find((team) => team.id === match.homeTeamId);
  const away = teams.find((team) => team.id === match.awayTeamId);
  const stadium = stadiums.find((item) => item.id === match.stadiumId);
  const homeName = home?.nameKey ?? match.homeTeamId.toUpperCase();
  const awayName = away?.nameKey ?? match.awayTeamId.toUpperCase();
  const homeTint = TEAM_TINTS[match.homeTeamId] ?? colors.red;
  const awayTint = TEAM_TINTS[match.awayTeamId] ?? '#2563EB';

  const open = () => {
    tap('light');
    if (onPress) onPress();
    else router.push(`/match/${match.id}`);
  };

  const statusEl =
    match.status === 'live' ? (
      <View style={styles.liveBadge}>
        <View style={styles.liveDot} />
        <Text style={styles.liveText}>{t('matches.statusLive')}</Text>
      </View>
    ) : match.status === 'finished' ? (
      <View style={styles.ftBadge}>
        <Text style={styles.ftText}>{t('matches.statusFinished')}</Text>
      </View>
    ) : (
      <View style={styles.dateBadge}>
        <Ionicons name="calendar-outline" size={10} color={colors.goldBright} />
        <Text style={styles.dateBadgeText}>{formatMatchDate(match.date)}</Text>
      </View>
    );

  return (
    <Pressable
      onPress={open}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && { opacity: 0.94, transform: [{ scale: 0.992 }] },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.stageText} numberOfLines={1}>
          {stageLabel(match.stage, t)}
          {match.groupId ? `  •  ${groupLabel(match.groupId)}` : ''}
        </Text>
        {statusEl}
      </View>

      <View style={styles.body}>
        <LinearGradient
          colors={[`${homeTint}30`, 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.sideGradient}
        />
        <LinearGradient
          colors={['transparent', `${awayTint}30`]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.sideGradient, { left: '50%' }]}
        />

        <View style={styles.teamCol}>
          <TeamFlag teamId={match.homeTeamId} size={compact ? 38 : 44} tint={`${homeTint}26`} />
          <Text style={styles.teamName} numberOfLines={2}>
            {homeName}
          </Text>
        </View>

        <View style={styles.centerCol}>
          {match.status === 'live' || match.status === 'finished' ? (
            <>
              <View style={styles.scoreRow}>
                <Text style={styles.score}>{match.homeScore ?? 0}</Text>
                <Text style={styles.scoreDash}>-</Text>
                <Text style={styles.score}>{match.awayScore ?? 0}</Text>
              </View>
              <Text style={styles.timeText}>
                {formatMatchTime(match.date)}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.vs}>VS</Text>
              <Text style={styles.timeText}>{formatMatchTime(match.date)}</Text>
            </>
          )}
        </View>

        <View style={styles.teamCol}>
          <TeamFlag teamId={match.awayTeamId} size={compact ? 38 : 44} tint={`${awayTint}26`} />
          <Text style={styles.teamName} numberOfLines={2}>
            {awayName}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.venueRow}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.venueText} numberOfLines={1}>
            {stadium?.name ?? '—'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={15} color={colors.textDim} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    marginBottom: 12,
    ...shadow,
  },
  cardCompact: {
    marginBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  stageText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: colors.redBright,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  liveText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: '#fff',
  },
  ftBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ftText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textSoft,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(245,197,24,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.2)',
  },
  dateBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.goldBright,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  sideGradient: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '50%',
  },
  teamCol: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  teamName: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 15,
  },
  centerCol: {
    width: 92,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  score: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 34,
    color: colors.text,
  },
  scoreDash: {
    fontFamily: fonts.bodyMed,
    fontSize: 20,
    color: colors.redBright,
    marginBottom: 1,
  },
  vs: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: 2,
    color: colors.goldBright,
  },
  timeText: {
    fontFamily: fonts.bodySemi,
    fontSize: 10.5,
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  venueText: {
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: colors.textMuted,
    flex: 1,
  },
});
