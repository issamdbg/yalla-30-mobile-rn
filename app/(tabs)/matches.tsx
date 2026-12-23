import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { useStore } from '../../src/context/StoreContext';
import { matches, type Match } from '../../src/data/matches';
import { groups } from '../../src/data/groups';
import { news } from '../../src/data/news';
import { teams } from '../../src/data/teams';
import { stadiums } from '../../src/data/stadiums';
import { cities } from '../../src/data/cities';
import { MatchCard, groupLabel, stageLabel } from '../../src/components/MatchCard';
import { GroupTable } from '../../src/components/GroupTable';
import { NewsCard } from '../../src/components/NewsCard';
import { TeamFlag } from '../../src/components/Flag';
import { TicketBookingModal } from '../../src/components/TicketBookingModal';
import {
  Button,
  Chip,
  EmptyState,
  PageHero,
  SearchInput,
  SectionHeading,
} from '../../src/components/ui';
import { formatMatchDate, formatMatchTime } from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type TabId = 'calendar' | 'groups' | 'news' | 'tickets';
type TicketFilter = 'all' | 'morocco' | 'knockout';
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: { id: TabId; labelKey: string; icon: IconName }[] = [
  { id: 'calendar', labelKey: 'matches.tabCalendar', icon: 'calendar-outline' },
  { id: 'groups', labelKey: 'matches.tabGroups', icon: 'list-outline' },
  { id: 'news', labelKey: 'matches.tabNews', icon: 'newspaper-outline' },
  { id: 'tickets', labelKey: 'matches.tabTickets', icon: 'ticket-outline' },
];

const STAGES: { value: string; labelKey: string }[] = [
  { value: 'all', labelKey: 'matches.stageAll' },
  { value: 'Group Stage', labelKey: 'matches.stageGroup' },
  { value: 'Round of 16', labelKey: 'matches.stageR16' },
  { value: 'Quarter-Finals', labelKey: 'matches.stageQF' },
  { value: 'Semi-Finals', labelKey: 'matches.stageSF' },
  { value: 'Final', labelKey: 'matches.stageFinal' },
];

const TICKET_FILTERS: { id: TicketFilter; labelKey: string }[] = [
  { id: 'all', labelKey: 'matches.ticketFilterAll' },
  { id: 'morocco', labelKey: 'matches.ticketFilterMorocco' },
  { id: 'knockout', labelKey: 'matches.ticketFilterKnockout' },
];

function normalizeParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function MatchesScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { tickets } = useStore();
  const params = useLocalSearchParams<{ tab?: string | string[] }>();
  const tabParam = normalizeParam(params.tab);

  const [activeTab, setActiveTab] = useState<TabId>(() =>
    TABS.some((tab) => tab.id === tabParam) ? (tabParam as TabId) : 'calendar'
  );
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [ticketFilter, setTicketFilter] = useState<TicketFilter>('all');
  const [alertsOn, setAlertsOn] = useState(false);
  const [ticketMatch, setTicketMatch] = useState<Match | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);

  useEffect(() => {
    if (tabParam && TABS.some((tab) => tab.id === tabParam)) {
      setActiveTab(tabParam as TabId);
    }
  }, [tabParam]);

  const sortedMatches = useMemo(
    () => [...matches].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    []
  );

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedMatches.filter((match) => {
      if (stageFilter !== 'all' && match.stage !== stageFilter) return false;
      if (!q) return true;
      const home = teams.find((team) => team.id === match.homeTeamId);
      const away = teams.find((team) => team.id === match.awayTeamId);
      const stadium = stadiums.find((item) => item.id === match.stadiumId);
      const city = cities.find((item) => item.id === stadium?.cityId);
      const haystack = [
        match.id,
        match.stage,
        stageLabel(match.stage, t),
        match.groupId ?? '',
        groupLabel(match.groupId),
        home?.nameKey ?? '',
        away?.nameKey ?? '',
        home?.flagUrl ?? '',
        stadium?.name ?? '',
        city?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, sortedMatches, stageFilter, t]);

  const upcomingMatches = useMemo(
    () =>
      sortedMatches.filter((match) => match.status === 'upcoming').filter((match) => {
        if (ticketFilter === 'all') return true;
        if (ticketFilter === 'morocco') {
          return match.homeTeamId === 'mar' || match.awayTeamId === 'mar';
        }
        return match.stage !== 'Group Stage';
      }),
    [sortedMatches, ticketFilter]
  );

  const openTicketModal = (match: Match) => {
    tap('light');
    setTicketMatch(match);
    setTicketOpen(true);
  };

  const clearCalendarFilters = () => {
    setQuery('');
    setStageFilter('all');
  };

  const hasCalendarFilters = query.trim().length > 0 || stageFilter !== 'all';

  return (
    <>
      <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
        <PageHero
          eyebrow={t('matches.eyebrow')}
          eyebrowIcon="trophy-outline"
          title={t('matches.title')}
          subtitle={t('matches.heroSubtitle')}
        />

        <View style={styles.body}>
          {/* Tabs */}
          <View style={styles.tabBar}>
            {TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    tap('selection');
                    setActiveTab(tab.id);
                  }}
                  style={({ pressed }) => [
                    styles.tabButton,
                    active && styles.tabButtonActive,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={14}
                    color={active ? '#FFFFFF' : colors.textMuted}
                  />
                  <Text
                    style={[styles.tabText, active && styles.tabTextActive]}
                    numberOfLines={1}
                  >
                    {t(tab.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Calendar */}
          {activeTab === 'calendar' ? (
            <View>
              <SectionHeading
                title={t('matches.scheduleTitle1')}
                accent={t('matches.scheduleTitle2')}
              />

              <SearchInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('matches.searchPlaceholder')}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stageChips}
                style={{ marginHorizontal: -16 }}
              >
                {STAGES.map((stage) => (
                  <Chip
                    key={stage.value}
                    label={t(stage.labelKey)}
                    active={stageFilter === stage.value}
                    onPress={() => setStageFilter(stage.value)}
                  />
                ))}
              </ScrollView>

              <View style={styles.listHeaderRow}>
                <Text style={styles.listCount}>
                  {filteredMatches.length} / {sortedMatches.length}
                </Text>
                {hasCalendarFilters ? (
                  <Pressable onPress={clearCalendarFilters} hitSlop={8}>
                    <Text style={styles.clearText}>{t('explore.clearFilters')}</Text>
                  </Pressable>
                ) : null}
              </View>

              {filteredMatches.length === 0 ? (
                <EmptyState
                  icon="football-outline"
                  title={t('matches.noMatches')}
                  subtitle={t('matches.noMatchesSub')}
                  actionLabel={t('explore.clearFilters')}
                  onAction={clearCalendarFilters}
                />
              ) : (
                filteredMatches.map((match) => <MatchCard key={match.id} match={match} />)
              )}
            </View>
          ) : null}

          {/* Groups */}
          {activeTab === 'groups' ? (
            <View>
              <SectionHeading
                title={t('matches.groupsTitle1')}
                accent={t('matches.groupsTitle2')}
              />
              {groups.map((group) => (
                <GroupTable key={group.id} group={group} />
              ))}
            </View>
          ) : null}

          {/* News */}
          {activeTab === 'news' ? (
            <View>
              <SectionHeading title={t('matches.newsTitle1')} accent={t('matches.newsTitle2')} />
              {news.map((article, index) => (
                <NewsCard key={article.id} article={article} featured={index === 0} />
              ))}
            </View>
          ) : null}

          {/* Tickets */}
          {activeTab === 'tickets' ? (
            <View>
              <View style={styles.ticketHero}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1200&auto=format&fit=crop',
                  }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={250}
                />
                <LinearGradient
                  colors={['rgba(193,39,45,0.92)', 'rgba(120,20,26,0.88)', 'rgba(8,10,15,0.95)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.ticketHeroGlow} />
                <View style={styles.ticketHeroIcon}>
                  <Ionicons name="ticket" size={19} color={colors.goldBright} />
                </View>
                <Text style={styles.ticketHeroEyebrow}>{t('matches.ticketsEyebrow')}</Text>
                <Text style={styles.ticketHeroTitle}>
                  {t('matches.ticketsHeading1')}{'\n'}
                  <Text style={{ color: colors.goldBright }}>{t('matches.ticketsHeading2')}</Text>
                </Text>
                <Text style={styles.ticketHeroSubtitle}>{t('matches.ticketsSubtitle')}</Text>
              </View>

              <View style={styles.ticketToolbar}>
                <View style={styles.ticketFilterRow}>
                  {TICKET_FILTERS.map((filter) => (
                    <Chip
                      key={filter.id}
                      label={t(filter.labelKey)}
                      active={ticketFilter === filter.id}
                      onPress={() => setTicketFilter(filter.id)}
                    />
                  ))}
                </View>
                <Pressable
                  onPress={() => {
                    if (alertsOn) return;
                    tap('success');
                    setAlertsOn(true);
                  }}
                  style={({ pressed }) => [
                    styles.alertsButton,
                    alertsOn && styles.alertsButtonOn,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons
                    name={alertsOn ? 'notifications' : 'notifications-outline'}
                    size={16}
                    color={alertsOn ? '#86EFAC' : colors.goldBright}
                  />
                  <Text
                    style={[styles.alertsButtonText, alertsOn && { color: '#86EFAC' }]}
                  >
                    {alertsOn ? t('matches.alertsOn') : t('matches.setAlerts')}
                  </Text>
                </Pressable>
              </View>

              {alertsOn ? (
                <View style={styles.alertsBox}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.green} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertsBoxTitle}>{t('matches.alertsEnabled')}</Text>
                    <Text style={styles.alertsBoxBody}>{t('matches.alertsEnabledBody')}</Text>
                  </View>
                </View>
              ) : null}

              {upcomingMatches.length === 0 ? (
                <EmptyState icon="ticket-outline" title={t('matches.noTickets')} />
              ) : (
                upcomingMatches.map((match) => (
                  <TicketMatchCard
                    key={match.id}
                    match={match}
                    onDetails={() => {
                      tap('light');
                      router.push(`/match/${match.id}`);
                    }}
                    onBuy={() => openTicketModal(match)}
                  />
                ))
              )}

              {tickets.length > 0 ? (
                <View style={styles.myTicketsCard}>
                  <View style={styles.myTicketsIcon}>
                    <Ionicons name="qr-code-outline" size={19} color={colors.goldBright} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.myTicketsTitle}>{t('account.myTickets')}</Text>
                    <Text style={styles.myTicketsSub}>
                      {t('cart.items', { n: tickets.reduce((sum, item) => sum + item.quantity, 0) })}
                    </Text>
                  </View>
                  <Button
                    label={t('common.viewAll')}
                    size="sm"
                    variant="secondary"
                    onPress={() => {
                      tap('light');
                      router.push({ pathname: '/account', params: { tab: 'tickets' } });
                    }}
                  />
                </View>
              ) : null}

              <View style={styles.proximityCta}>
                <View style={styles.proximityGlow} />
                <View style={styles.proximityIcon}>
                  <Ionicons name="navigate" size={20} color={colors.redBright} />
                </View>
                <Text style={styles.proximityTitle}>{t('matches.proximityTitle')}</Text>
                <Text style={styles.proximitySubtitle}>{t('matches.proximitySubtitle')}</Text>
                <Button
                  label={t('matches.proximityCta')}
                  icon="map-outline"
                  iconRight="arrow-forward"
                  fullWidth
                  onPress={() => {
                    tap('light');
                    router.push('/proximity');
                  }}
                />
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <TicketBookingModal
        visible={ticketOpen}
        match={ticketMatch}
        onClose={() => setTicketOpen(false)}
      />
    </>
  );
}

function TicketMatchCard({
  match,
  onDetails,
  onBuy,
}: {
  match: Match;
  onDetails: () => void;
  onBuy: () => void;
}) {
  const { t } = useSettings();
  const home = teams.find((team) => team.id === match.homeTeamId);
  const away = teams.find((team) => team.id === match.awayTeamId);
  const stadium = stadiums.find((item) => item.id === match.stadiumId);
  const city = cities.find((item) => item.id === stadium?.cityId);

  return (
    <View style={styles.ticketCard}>
      <View style={styles.ticketTopRow}>
        <View style={styles.ticketStagePill}>
          <Ionicons name="trophy-outline" size={10} color={colors.goldBright} />
          <Text style={styles.ticketStageText} numberOfLines={1}>
            {stageLabel(match.stage, t)}
          </Text>
        </View>
        <Text style={styles.ticketDate} numberOfLines={1}>
          {formatMatchDate(match.date)}
        </Text>
      </View>

      <Pressable
        onPress={onDetails}
        style={({ pressed }) => [styles.ticketTeams, pressed && { opacity: 0.85 }]}
      >
        <View style={styles.ticketTeamCol}>
          <TeamFlag teamId={match.homeTeamId} size={42} tint="rgba(230,57,70,0.10)" />
          <Text style={styles.ticketTeamName} numberOfLines={2}>
            {home?.nameKey ?? match.homeTeamId.toUpperCase()}
          </Text>
        </View>
        <View style={styles.ticketCenter}>
          <Text style={styles.ticketTime}>{formatMatchTime(match.date)}</Text>
          <View style={styles.ticketVsPill}>
            <Text style={styles.ticketVs}>VS</Text>
          </View>
          <Text style={styles.ticketCity} numberOfLines={1}>
            {city?.name ?? ''}
          </Text>
        </View>
        <View style={styles.ticketTeamCol}>
          <TeamFlag teamId={match.awayTeamId} size={42} tint="rgba(212,175,55,0.10)" />
          <Text style={styles.ticketTeamName} numberOfLines={2}>
            {away?.nameKey ?? match.awayTeamId.toUpperCase()}
          </Text>
        </View>
      </Pressable>

      <View style={styles.ticketVenueRow}>
        <Ionicons name="location-outline" size={12} color={colors.textMuted} />
        <Text style={styles.ticketVenue} numberOfLines={1}>
          {stadium?.name ?? '—'}
        </Text>
      </View>

      <View style={styles.ticketFooter}>
        <View>
          <Text style={styles.ticketFromLabel}>{t('matches.ticketsEyebrow')}</Text>
          <Text style={styles.ticketFromPrice}>{t('matches.fromPrice')}</Text>
        </View>
        <Button
          label={t('matches.purchase')}
          icon="ticket-outline"
          size="sm"
          onPress={onBuy}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 5,
    padding: 5,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 22,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radii.md,
  },
  tabButtonActive: {
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
  },
  tabText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 0.2,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  stageChips: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  listCount: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textDim,
  },
  clearText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    color: colors.redBright,
  },
  ticketHero: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.35)',
    ...shadow,
  },
  ticketHeroGlow: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(245,197,24,0.14)',
  },
  ticketHeroIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.42)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.3)',
    marginBottom: 12,
  },
  ticketHeroEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 6,
  },
  ticketHeroTitle: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  ticketHeroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.72)',
    maxWidth: 300,
  },
  ticketToolbar: {
    gap: 10,
    marginBottom: 14,
  },
  ticketFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  alertsButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
  },
  alertsButtonOn: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderColor: 'rgba(34,197,94,0.3)',
  },
  alertsButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.2,
    color: colors.goldBright,
  },
  alertsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
    marginBottom: 14,
  },
  alertsBoxTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: '#86EFAC',
  },
  alertsBoxBody: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
    marginTop: 2,
  },
  ticketCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 14,
    marginBottom: 12,
    ...shadow,
  },
  ticketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  ticketStagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(212,175,55,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    flexShrink: 1,
  },
  ticketStageText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  ticketDate: {
    fontFamily: fonts.bodySemi,
    fontSize: 10.5,
    color: colors.textMuted,
  },
  ticketTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  ticketTeamCol: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  ticketTeamName: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    lineHeight: 15,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.text,
    textAlign: 'center',
  },
  ticketCenter: {
    width: 78,
    alignItems: 'center',
    gap: 5,
  },
  ticketTime: {
    fontFamily: fonts.bodySemi,
    fontSize: 10,
    color: colors.textMuted,
  },
  ticketVsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ticketVs: {
    fontFamily: fonts.display,
    fontSize: 14,
    letterSpacing: 1.4,
    color: colors.goldBright,
  },
  ticketCity: {
    fontFamily: fonts.bodyMed,
    fontSize: 9,
    color: colors.textDim,
  },
  ticketVenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  ticketVenue: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: colors.textMuted,
  },
  ticketFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 12,
  },
  ticketFromLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 7.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textDim,
    marginBottom: 2,
  },
  ticketFromPrice: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.goldBright,
  },
  myTicketsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
    marginBottom: 16,
  },
  myTicketsIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  myTicketsTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  myTicketsSub: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  proximityCta: {
    position: 'relative',
    overflow: 'hidden',
    marginTop: 8,
    padding: 18,
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: 8,
  },
  proximityGlow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(230,57,70,0.1)',
  },
  proximityIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.25)',
    marginBottom: 4,
  },
  proximityTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    color: colors.text,
    letterSpacing: -0.3,
  },
  proximitySubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
    marginBottom: 8,
  },
});
