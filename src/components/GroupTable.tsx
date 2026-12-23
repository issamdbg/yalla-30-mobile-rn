import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Group } from '../data/groups';
import { teams } from '../data/teams';
import { colors, fonts, radii } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { TeamFlag, teamFlag } from './Flag';

export function GroupTable({ group }: { group: Group }) {
  const { t } = useSettings();
  const sorted = [...group.standings].sort(
    (a, b) => b.points - a.points || b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.groupBadge}>
          <Text style={styles.groupBadgeText}>{group.name.replace('Group ', '')}</Text>
        </View>
        <Text style={styles.title}>{group.name}</Text>
        <Text style={styles.count}>{sorted.length} teams</Text>
      </View>

      <View style={styles.headRow}>
        <Text style={[styles.headCell, styles.teamHead]}>{t('matches.tableTeam')}</Text>
        {[
          t('matches.tableP'),
          t('matches.tableW'),
          t('matches.tableD'),
          t('matches.tableL'),
          t('matches.tableGD'),
          t('matches.tablePts'),
        ].map((label, i) => (
          <Text
            key={label}
            style={[
              styles.headCell,
              styles.numCell,
              i === 5 && { color: colors.goldBright },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>

      {sorted.map((row, index) => {
        const team = teams.find((item) => item.id === row.teamId);
        const gd = row.goalsFor - row.goalsAgainst;
        const qualified = index < 2;
        return (
          <View
            key={row.teamId}
            style={[styles.row, index === sorted.length - 1 && { borderBottomWidth: 0 }]}
          >
            <View style={[styles.rankBar, { backgroundColor: qualified ? colors.green : colors.borderStrong }]} />
            <View style={styles.teamCell}>
              <Text style={styles.rank}>{index + 1}</Text>
              <Text style={styles.flag}>{teamFlag(row.teamId)}</Text>
              <Text style={styles.teamName} numberOfLines={1}>
                {team?.nameKey ?? row.teamId.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.numCell}>{row.played}</Text>
            <Text style={styles.numCell}>{row.won}</Text>
            <Text style={styles.numCell}>{row.drawn}</Text>
            <Text style={styles.numCell}>{row.lost}</Text>
            <Text style={styles.numCell}>{gd > 0 ? `+${gd}` : gd}</Text>
            <Text style={[styles.numCell, styles.pts]}>{row.points}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  groupBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.32)',
  },
  groupBadgeText: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.redBright,
  },
  title: {
    flex: 1,
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.text,
  },
  count: {
    fontFamily: fonts.bodyMed,
    fontSize: 10,
    color: colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    backgroundColor: 'rgba(0,0,0,0.14)',
  },
  headCell: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textDim,
  },
  teamHead: {
    flex: 1,
    marginLeft: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  rankBar: {
    width: 3,
    height: 22,
    borderRadius: 2,
    marginRight: 7,
  },
  teamCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 6,
  },
  rank: {
    width: 10,
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.textDim,
  },
  flag: {
    fontSize: 15,
    lineHeight: 20,
  },
  teamName: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.text,
  },
  numCell: {
    width: 28,
    textAlign: 'center',
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  pts: {
    fontFamily: fonts.bodyBold,
    color: colors.goldBright,
  },
});
