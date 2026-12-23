import React, { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { matches, type MatchEvent } from '../../src/data/matches';
import { teams } from '../../src/data/teams';
import { stadiums } from '../../src/data/stadiums';
import { cities } from '../../src/data/cities';
import { groups } from '../../src/data/groups';
import { SubHeader } from '../../src/components/SubHeader';
import { TeamFlag } from '../../src/components/Flag';
import { stageLabel, groupLabel } from '../../src/components/MatchCard';
import { TicketBookingModal } from '../../src/components/TicketBookingModal';
import { Button, Card, EmptyState, ListRow } from '../../src/components/ui';
import {
  formatMatchDate,
  formatMatchTime,
  formatNumber,
} from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const EVENT_META: Record<string, { key: string; icon: IconName; color: string }> = {
  goal: { key: 'matches.eventGoal', icon: 'football', color: '#22C55E' },
  yellow_card: { key: 'matches.eventYellow', icon: 'square', color: '#F5C518' },
  red_card: { key: 'matches.eventRed', icon: 'square', color: '#E63946' },
  substitution: { key: 'matches.eventSub', icon: 'swap-horizontal', color: '#60A5FA' },
};

export default function MatchDetailScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const matchId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [bookingOpen, setBookingOpen] = useState(false);
  const match = useMemo(() => matches.find((item) => item.id === matchId), [matchId]);

  if (!match) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('matches.matchDetails')} />
        <ScrollView contentContainerStyle={styles.notFoundScroll}>
          <EmptyState
            icon="football-outline"
            title={t('matches.notFound')}
            subtitle={t('matches.matchNotFoundSub')}
            actionLabel={t('common.backHome')}
            onAction={() => router.replace('/(tabs)')}
          />
        </ScrollView>
      </View>
    );
  }

  const home = teams.find((team) => team.id === match.homeTeamId);
  const away = teams.find((team) => team.id === match.awayTeamId);
  const stadium = stadiums.find((item) => item.id === match.stadiumId);
  const city = cities.find((item) => item.id === stadium?.cityId);
  const group = match.groupId ? groups.find((item) => item.id === match.groupId) : null;
  const homeName = home?.nameKey ?? match.homeTeamId.toUpperCase();
  const awayName = away?.nameKey ?? match.awayTeamId.toUpperCase();
  const hasScore = match.status === 'live' || match.status === 'finished';
  const events = [...(match.events ?? [])].sort((a, b) => a.minute - b.minute);

  const openStadiumMaps = () => {
    if (!stadium) return;
    tap('light');
    const query = encodeURIComponent(`${stadium.name}, ${city?.name ?? stadium.cityId}, Morocco`);
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  const openProximity = () => {
    tap('light');
    router.push({ pathname: '/proximity', params: { stadium: stadium?.id ?? '' } });
  };

  const statusBadge = () => {
    if (match.status === 'live') {
      return (
        <View style={[styles.statusBadge, { backgroundColor: colors.redBright, borderColor: colors.redBright }]}>
          <View style={styles.liveDot} />
          <Text style={styles.statusBadgeText}>{t('matches.statusLive')}</Text>
        </View>
      );
    }
    if (match.status === 'finished') {
      return (
        <View style={[styles.statusBadge, styles.statusBadgeMuted]}>
          <Text style={styles.statusBadgeText}>{t('matches.statusFinished')}</Text>
        </View>
      );
    }
    return (
      <View style={[styles.statusBadge, styles.statusBadgeGold]}>
        <Ionicons name="time-outline" size={10} color={colors.goldBright} />
        <Text style={[styles.statusBadgeText, { color: colors.goldBright }]}>
          {t('matches.statusUpcoming')}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <SubHeader
        title={t('matches.matchDetails')}
        subtitle={`${homeName} vs ${awayName}`}
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Match hero */}
        <LinearGradient
          colors={['#241016', '#141720', '#0E1117']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroGlowRed} />
          <View style={styles.heroGlowGold} />

          <View style={styles.heroTopRow}>
            <View style={styles.stagePill}>
              <Ionicons name="trophy-outline" size={11} color={colors.goldBright} />
              <Text style={styles.stagePillText} numberOfLines={1}>
                {stageLabel(match.stage, t)}
                {match.groupId ? ` • ${groupLabel(match.groupId)}` : ''}
              </Text>
            </View>
            {statusBadge()}
          </View>

          <Text style={styles.heroDate}>
            {formatMatchDate(match.date)} • {formatMatchTime(match.date)}
          </Text>

          <View style={styles.teamsRow}>
            <View style={styles.teamCol}>
              <TeamFlag teamId={match.homeTeamId} size={62} tint="rgba(230,57,70,0.13)" />
              <Text style={styles.teamName} numberOfLines={2}>
                {homeName}
              </Text>
            </View>

            <View style={styles.scoreCol}>
              {hasScore ? (
                <Text style={styles.scoreText}>
                  {match.homeScore ?? 0} <Text style={styles.scoreDash}>-</Text>{' '}
                  {match.awayScore ?? 0}
                </Text>
              ) : (
                <View style={styles.vsPill}>
                  <Text style={styles.vsText}>VS</Text>
                </View>
              )}
              <Text style={styles.kickoffText}>{formatMatchTime(match.date)}</Text>
            </View>

            <View style={styles.teamCol}>
              <TeamFlag teamId={match.awayTeamId} size={62} tint="rgba(212,175,55,0.13)" />
              <Text style={styles.teamName} numberOfLines={2}>
                {awayName}
              </Text>
            </View>
          </View>

          <View style={styles.heroVenueRow}>
            <Ionicons name="location-outline" size={13} color={colors.goldBright} />
            <Text style={styles.heroVenueText} numberOfLines={1}>
              {stadium?.name ?? '—'}
              {city ? ` • ${city.name}` : ''}
            </Text>
          </View>
        </LinearGradient>

        {/* Quick facts */}
        <Card style={styles.factsCard}>
          <View style={styles.factsGrid}>
            <FactCell
              icon="calendar-outline"
              label={t('matches.matchDate')}
              value={formatMatchDate(match.date)}
            />
            <FactCell
              icon="football-outline"
              label={t('matches.stage')}
              value={stageLabel(match.stage, t)}
            />
            <FactCell
              icon="business-outline"
              label={t('matches.venue')}
              value={stadium?.name ?? '—'}
            />
            <FactCell
              icon="location-outline"
              label={t('matches.group')}
              value={group?.name ?? '—'}
            />
          </View>
        </Card>

        {/* Ticket CTA */}
        <View style={styles.ticketCta}>
          <View style={styles.ticketCtaIcon}>
            <Ionicons name="ticket-outline" size={20} color={colors.goldBright} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ticketCtaTitle}>
              {t('matches.ticketsHeading1')} {t('matches.ticketsHeading2')}
            </Text>
            <Text style={styles.ticketCtaSub} numberOfLines={2}>
              {match.status === 'upcoming'
                ? `${stageLabel(match.stage, t)} • ${t('matches.fromPrice')}`
                : t('matches.bookingSuccessBody')}
            </Text>
          </View>
          {match.status === 'upcoming' ? (
            <Button
              label={t('common.bookTickets')}
              icon="ticket-outline"
              size="sm"
              onPress={() => {
                tap('light');
                setBookingOpen(true);
              }}
            />
          ) : (
            <Button
              label={t('matches.viewTickets')}
              icon="qr-code-outline"
              size="sm"
              variant="secondary"
              onPress={() => {
                tap('light');
                router.push({ pathname: '/account', params: { tab: 'tickets' } });
              }}
            />
          )}
        </View>

        {/* Events */}
        <Text style={styles.sectionTitle}>{t('matches.events')}</Text>
        <Card style={styles.eventsCard}>
          {events.length === 0 ? (
            <View style={styles.noEventsRow}>
              <Ionicons name="time-outline" size={18} color={colors.textDim} />
              <Text style={styles.noEventsText}>{t('matches.noEvents')}</Text>
            </View>
          ) : (
            events.map((event, index) => (
              <EventRow
                key={`${event.minute}-${event.type}-${event.player}-${index}`}
                event={event}
                isLast={index === events.length - 1}
                t={t}
              />
            ))
          )}
        </Card>

        {/* Stadium */}
        {stadium ? (
          <>
            <Text style={styles.sectionTitle}>{t('matches.stadium')}</Text>
            <Card padded={false} style={styles.stadiumCard}>
              <View style={styles.stadiumImageWrap}>
                <Image
                  source={{ uri: stadium.image }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={250}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(8,10,15,0.9)']}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.stadiumImageBody}>
                  <Text style={styles.stadiumCity} numberOfLines={1}>
                    {city?.name ?? stadium.cityId}
                  </Text>
                  <Text style={styles.stadiumName} numberOfLines={2}>
                    {stadium.name}
                  </Text>
                </View>
              </View>
              <View style={styles.stadiumBody}>
                <View style={styles.stadiumCapacityRow}>
                  <View style={styles.stadiumCapacityPill}>
                    <Ionicons name="people-outline" size={13} color={colors.goldBright} />
                    <Text style={styles.stadiumCapacityText}>
                      {formatNumber(stadium.capacity)} {t('admin.seats')}
                    </Text>
                  </View>
                </View>
                <Text style={styles.stadiumDesc}>{stadium.description}</Text>
                <View style={styles.stadiumActions}>
                  <Button
                    label={t('matches.openMaps')}
                    icon="map-outline"
                    size="sm"
                    onPress={openStadiumMaps}
                    style={{ flex: 1 }}
                  />
                  <Button
                    label={t('proximity.title')}
                    icon="navigate-outline"
                    variant="secondary"
                    size="sm"
                    onPress={openProximity}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            </Card>
          </>
        ) : null}

        {group ? (
          <>
            <Text style={styles.sectionTitle}>{t('matches.group')}</Text>
            <Card>
              <ListRow
                icon="trophy-outline"
                label={t('matches.group')}
                value={groupLabel(match.groupId)}
              />
            </Card>
          </>
        ) : null}
      </ScrollView>

      <TicketBookingModal
        visible={bookingOpen}
        match={match}
        onClose={() => setBookingOpen(false)}
      />
    </View>
  );
}

function FactCell({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.factCell}>
      <View style={styles.factIconRow}>
        <Ionicons name={icon} size={11} color={colors.goldBright} />
        <Text style={styles.factLabel} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={styles.factValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function EventRow({
  event,
  isLast,
  t,
}: {
  event: MatchEvent;
  isLast: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
}) {
  const meta = EVENT_META[event.type] ?? EVENT_META.goal;
  const team = teams.find((item) => item.id === event.teamId);
  return (
    <View style={[styles.eventRow, !isLast && styles.eventRowBorder]}>
      <View style={styles.eventMinute}>
        <Text style={styles.eventMinuteText}>{event.minute}'</Text>
      </View>
      <View style={[styles.eventIcon, { backgroundColor: `${meta.color}18`, borderColor: `${meta.color}45` }]}>
        <Ionicons name={meta.icon} size={14} color={meta.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.eventPlayer} numberOfLines={1}>
          {event.player}
        </Text>
        <Text style={styles.eventSub} numberOfLines={1}>
          {t(meta.key)} • {team?.nameKey ?? event.teamId.toUpperCase()}
        </Text>
      </View>
      <Text style={styles.eventTeamFlag}>
        {team ? (
          <TeamFlag teamId={team.id} size={26} tint="rgba(255,255,255,0.04)" />
        ) : null}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  notFoundScroll: {
    paddingHorizontal: 16,
    paddingTop: 28,
  },
  hero: {
    marginTop: 14,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 16,
    overflow: 'hidden',
    ...shadow,
  },
  heroGlowRed: {
    position: 'absolute',
    top: -80,
    left: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(230,57,70,0.13)',
  },
  heroGlowGold: {
    position: 'absolute',
    bottom: -90,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stagePill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  stagePillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  statusBadgeMuted: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: colors.border,
  },
  statusBadgeGold: {
    backgroundColor: 'rgba(245,197,24,0.09)',
    borderColor: 'rgba(245,197,24,0.25)',
  },
  statusBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.1,
    color: '#FFFFFF',
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  heroDate: {
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 14,
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 14,
  },
  teamCol: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },
  teamName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.text,
    textAlign: 'center',
  },
  scoreCol: {
    width: 96,
    alignItems: 'center',
    gap: 6,
  },
  scoreText: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1,
    color: colors.text,
  },
  scoreDash: {
    color: colors.redBright,
  },
  vsPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  vsText: {
    fontFamily: fonts.display,
    fontSize: 19,
    letterSpacing: 2,
    color: colors.goldBright,
  },
  kickoffText: {
    fontFamily: fonts.bodySemi,
    fontSize: 10.5,
    color: colors.textMuted,
  },
  heroVenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  heroVenueText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.textSoft,
    flexShrink: 1,
  },
  factsCard: {
    marginTop: 12,
    padding: 4,
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  factCell: {
    width: '50%',
    padding: 11,
    gap: 5,
  },
  factIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  factLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textDim,
    flex: 1,
  },
  factValue: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
  },
  ticketCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.24)',
  },
  ticketCtaIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.26)',
  },
  ticketCtaTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  ticketCtaSub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.gold,
    marginTop: 22,
    marginBottom: 10,
  },
  eventsCard: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  noEventsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  noEventsText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.textMuted,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  eventRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  eventMinute: {
    width: 34,
    alignItems: 'center',
  },
  eventMinuteText: {
    fontFamily: fonts.displaySemi,
    fontSize: 12.5,
    color: colors.goldBright,
  },
  eventIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  eventPlayer: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  eventSub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  eventTeamFlag: {
    marginLeft: 2,
  },
  stadiumCard: {
    overflow: 'hidden',
  },
  stadiumImageWrap: {
    height: 160,
    backgroundColor: colors.cardAlt,
    justifyContent: 'flex-end',
  },
  stadiumImageBody: {
    padding: 14,
  },
  stadiumCity: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 2,
  },
  stadiumName: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: '#FFFFFF',
  },
  stadiumBody: {
    padding: 14,
    gap: 10,
  },
  stadiumCapacityRow: {
    flexDirection: 'row',
  },
  stadiumCapacityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(212,175,55,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.24)',
  },
  stadiumCapacityText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.goldBright,
  },
  stadiumDesc: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textMuted,
  },
  stadiumActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
});
