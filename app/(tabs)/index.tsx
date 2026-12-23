import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { cities } from '../../src/data/cities';
import { news } from '../../src/data/news';
import { heroArt } from '../../src/assets';
import { Button, Eyebrow, FadeInView, SectionHeading } from '../../src/components/ui';
import { NewsCard } from '../../src/components/NewsCard';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const INSIGHTS: { key: string; value: number; color: string }[] = [
  { key: 'home.issueTransport', value: 18, color: '#3B82F6' },
  { key: 'home.issueHotels', value: 15, color: '#F97316' },
  { key: 'home.issueTickets', value: 14, color: '#22C55E' },
  { key: 'home.issueInfo', value: 13, color: '#EF4444' },
  { key: 'home.issueSecurity', value: 11, color: '#A855F7' },
  { key: 'home.issueInternet', value: 10, color: '#38BDF8' },
  { key: 'home.issueFood', value: 10, color: '#FB7185' },
  { key: 'home.issueStadium', value: 9, color: '#D4AF37' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useSettings();

  const featuredCities = cities.slice(0, 3);
  const heroInfo = [
    {
      label: t('home.heroInfo1Label'),
      value: t('home.heroInfo1Value'),
      accent: colors.goldBright,
    },
    {
      label: t('home.heroInfo2Label'),
      value: t('home.heroInfo2Value'),
      accent: colors.redBright,
    },
    {
      label: t('home.heroInfo3Label'),
      value: t('home.heroInfo3Value'),
      accent: colors.goldBright,
    },
    {
      label: t('home.heroInfo4Label'),
      value: t('home.heroInfo4Value'),
      accent: colors.redBright,
    },
  ];

  const stats: { icon: IconName; value: string; label: string; accent: string }[] = [
    {
      icon: 'people-outline',
      value: t('home.statsFansValue'),
      label: t('home.statsFansLabel'),
      accent: colors.redBright,
    },
    {
      icon: 'business-outline',
      value: t('home.statsStadiumsValue'),
      label: t('home.statsStadiumsLabel'),
      accent: colors.goldBright,
    },
    {
      icon: 'globe-outline',
      value: t('home.statsNationsValue'),
      label: t('home.statsNationsLabel'),
      accent: colors.goldBright,
    },
    {
      icon: 'map-outline',
      value: t('home.statsSitesValue'),
      label: t('home.statsSitesLabel'),
      accent: colors.redBright,
    },
  ];

  const openMatches = (tab?: string) => {
    tap('light');
    if (tab) router.push({ pathname: '/(tabs)/matches', params: { tab } });
    else router.push('/(tabs)/matches');
  };

  const openExplore = (cityId?: string) => {
    tap('light');
    if (cityId) router.push({ pathname: '/(tabs)/explore', params: { city: cityId } });
    else router.push('/(tabs)/explore');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <LinearGradient
          colors={['#1A0B10', '#10121A', '#080A0F']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Image
          source={heroArt}
          style={styles.heroArt}
          contentFit="cover"
          contentPosition="center"
          transition={300}
        />
        <LinearGradient
          colors={['rgba(8,10,15,0.35)', 'rgba(8,10,15,0.72)', '#080A0F']}
          locations={[0, 0.62, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroGlowRed} />
        <View style={styles.heroGlowGold} />
        <Text style={styles.heroWatermark}>30</Text>

        <View style={styles.heroInner}>
          <View style={styles.heroBadge}>
            <Ionicons name="trophy" size={12} color={colors.goldBright} />
            <Text style={styles.heroBadgeText} numberOfLines={1}>
              {t('home.heroBadge')}
            </Text>
          </View>

          <Text style={styles.heroHeadline}>{t('home.headline1')}</Text>
          <Text style={styles.heroHeadlineGold}>{t('home.headline2')}</Text>

          <Text style={styles.heroSubtitle}>{t('home.heroSubtitle')}</Text>

          <View style={styles.heroCtas}>
            <Button
              label={t('common.bookTickets')}
              icon="ticket-outline"
              size="md"
              onPress={() => openMatches('tickets')}
              style={{ flex: 1 }}
            />
            <Button
              label={t('common.exploreMorocco')}
              icon="compass-outline"
              variant="secondary"
              size="md"
              onPress={() => openExplore()}
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.heroInfoGrid}>
            {heroInfo.map((info) => (
              <View
                key={info.label}
                style={[styles.heroInfoCard, { borderLeftColor: info.accent }]}
              >
                <Text style={styles.heroInfoLabel} numberOfLines={1}>
                  {info.label}
                </Text>
                <Text style={styles.heroInfoValue} numberOfLines={1}>
                  {info.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Stats bar */}
      <View style={styles.statsSection}>
        {stats.map((stat, index) => (
          <View
            key={stat.label}
            style={[
              styles.statCell,
              index % 2 === 1 && { borderRightWidth: 0 },
              index < 2 && { borderBottomWidth: 1 },
            ]}
          >
            <View style={[styles.statIcon, { backgroundColor: `${stat.accent}18`, borderColor: `${stat.accent}30` }]}>
              <Ionicons name={stat.icon} size={18} color={stat.accent} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel} numberOfLines={2}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Featured cities */}
      <View style={styles.section}>
        <SectionHeading
          eyebrow={t('home.featuredEyebrow')}
          title={t('home.featuredTitle1')}
          accent={t('home.featuredTitle2')}
          subtitle={t('home.featuredSubtitle')}
          right={
            <Pressable
              onPress={() => openExplore()}
              style={({ pressed }) => [styles.viewAllLink, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.viewAllText}>{t('common.viewAll')}</Text>
              <Ionicons name="arrow-forward" size={13} color={colors.redBright} />
            </Pressable>
          }
        />

        {featuredCities.map((city, index) => (
          <FadeInView key={city.id} delay={index * 80}>
            <Pressable
              onPress={() => openExplore(city.id)}
              style={({ pressed }) => [styles.cityCard, pressed && { opacity: 0.94 }]}
            >
              <Image
                source={{ uri: city.image }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={300}
              />
              <LinearGradient
                colors={['rgba(8,10,15,0.05)', 'rgba(8,10,15,0.55)', 'rgba(8,10,15,0.97)']}
                locations={[0, 0.45, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.cityTopRow}>
                <View style={styles.cityIndexPill}>
                  <Ionicons name="location" size={11} color={colors.goldBright} />
                  <Text style={styles.cityIndexText}>0{index + 1}</Text>
                </View>
                <View style={styles.cityHostPill}>
                  <Text style={styles.cityHostText}>MOROCCO 2030</Text>
                </View>
              </View>
              <View style={styles.cityBody}>
                <Text style={styles.citySubtitle} numberOfLines={1}>
                  {city.subtitle}
                </Text>
                <Text style={styles.cityName}>{city.name}</Text>
                <Text style={styles.cityDesc} numberOfLines={2}>
                  {city.description}
                </Text>
                <View style={styles.cityHighlights}>
                  {city.highlights.slice(0, 2).map((highlight) => (
                    <View key={highlight} style={styles.cityHighlightChip}>
                      <View style={styles.cityHighlightDot} />
                      <Text style={styles.cityHighlightText} numberOfLines={1}>
                        {highlight}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={styles.cityFooterRow}>
                  <Text style={styles.cityCta}>{t('home.exploreCity')}</Text>
                  <View style={styles.cityCtaCircle}>
                    <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
                  </View>
                </View>
              </View>
            </Pressable>
          </FadeInView>
        ))}
      </View>

      {/* AFCON insights */}
      <View style={styles.insightsSection}>
        <View style={styles.insightsHeader}>
          <Eyebrow>{t('home.insightsEyebrow')}</Eyebrow>
          <Text style={styles.insightsTitle}>
            {t('home.insightsTitle1')}{' '}
            <Text style={{ color: colors.redBright }}>{t('home.insightsTitle2')}</Text>
          </Text>
          <Text style={styles.insightsSubtitle}>{t('home.insightsSubtitle')}</Text>
        </View>

        <View style={styles.insightsCard}>
          <View style={styles.insightsSummaryRow}>
            <View style={styles.insightsTopStat}>
              <Text style={styles.insightsTopValue}>18%</Text>
              <Text style={styles.insightsTopLabel}>{t('home.issueTransport')}</Text>
            </View>
            <Text style={styles.insightsSummaryText}>{t('home.insightsSummary')}</Text>
          </View>

          <View style={styles.insightsDivider} />

          {INSIGHTS.map((issue) => (
            <View key={issue.key} style={styles.insightRow}>
              <View style={styles.insightLabelRow}>
                <View style={styles.insightLabelLeft}>
                  <View style={[styles.insightDot, { backgroundColor: issue.color }]} />
                  <Text style={styles.insightLabel} numberOfLines={1}>
                    {t(issue.key)}
                  </Text>
                </View>
                <Text style={[styles.insightValue, { color: issue.color }]}>{issue.value}%</Text>
              </View>
              <View style={styles.insightTrack}>
                <View
                  style={[
                    styles.insightFill,
                    { width: `${(issue.value / 18) * 100}%`, backgroundColor: issue.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.insightsSource}>{t('home.insightsSource')}</Text>
      </View>

      {/* News */}
      <View style={styles.section}>
        <SectionHeading
          eyebrow={t('home.newsEyebrow')}
          title={t('home.newsTitle1')}
          accent={t('home.newsTitle2')}
          right={
            <Pressable
              onPress={() => openMatches('news')}
              style={({ pressed }) => [styles.viewAllLink, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.viewAllText}>{t('common.viewAll')}</Text>
              <Ionicons name="arrow-forward" size={13} color={colors.redBright} />
            </Pressable>
          }
        />

        {news.slice(0, 2).map((article, index) => (
          <FadeInView key={article.id} delay={index * 70}>
            <NewsCard article={article} />
          </FadeInView>
        ))}

        <View style={{ marginTop: 6, gap: 10 }}>
          <Button
            label={t('home.viewAllMatches')}
            icon="calendar-outline"
            iconRight="arrow-forward"
            variant="secondary"
            onPress={() => openMatches('calendar')}
          />
          <Button
            label={t('tabs.guide')}
            icon="sparkles-outline"
            variant="ghost"
            onPress={() => {
              tap('light');
              router.push('/(tabs)/guide');
            }}
          />
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLine} />
        <Text style={styles.footerBrand}>
          YALLA <Text style={{ color: colors.goldBright }}>30</Text>
        </Text>
        <Text style={styles.footerTagline}>{t('home.footerTagline')}</Text>
        <Text style={styles.footerRights}>{t('home.footerRights')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingBottom: 24,
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  heroArt: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.35,
  },
  heroGlowRed: {
    position: 'absolute',
    top: -80,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(230,57,70,0.14)',
  },
  heroGlowGold: {
    position: 'absolute',
    bottom: 40,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(212,175,55,0.07)',
  },
  heroWatermark: {
    position: 'absolute',
    top: 50,
    right: -20,
    fontFamily: fonts.display,
    fontSize: 170,
    lineHeight: 180,
    color: 'rgba(255,255,255,0.035)',
    letterSpacing: -10,
  },
  heroInner: {
    paddingHorizontal: 18,
    paddingTop: 26,
    paddingBottom: 22,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.48)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.22)',
    marginBottom: 16,
  },
  heroBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldBright,
    maxWidth: 260,
  },
  heroHeadline: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 48,
    letterSpacing: -1.6,
    color: 'rgba(255,255,255,0.96)',
  },
  heroHeadlineGold: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.6,
    color: colors.goldBright,
    textShadowColor: 'rgba(245,197,24,0.25)',
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 2 },
    marginBottom: 12,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.62)',
    maxWidth: 340,
    marginBottom: 18,
  },
  heroCtas: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 20,
  },
  heroInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  heroInfoCard: {
    width: '48%',
    flexGrow: 1,
    flexBasis: '45%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderLeftWidth: 2,
    backgroundColor: 'rgba(20,23,32,0.68)',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  heroInfoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 4,
  },
  heroInfoValue: {
    fontFamily: fonts.displaySemi,
    fontSize: 14.5,
    color: colors.text,
    letterSpacing: -0.2,
  },
  statsSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  statCell: {
    width: '50%',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRightWidth: 1,
    borderRightColor: colors.borderSoft,
    borderBottomColor: colors.borderSoft,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 10,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 25,
    letterSpacing: -0.7,
    color: colors.text,
    marginBottom: 3,
  },
  statLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.38)',
    lineHeight: 12,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 28,
  },
  viewAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  viewAllText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  cityCard: {
    height: 268,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: 16,
    backgroundColor: colors.card,
    ...shadow,
  },
  cityTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityIndexPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  cityIndexText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.goldBright,
    letterSpacing: 0.8,
  },
  cityHostPill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.52)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cityHostText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.7)',
  },
  cityBody: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
  },
  citySubtitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 3,
  },
  cityName: {
    fontFamily: fonts.display,
    fontSize: 27,
    letterSpacing: -0.7,
    color: colors.text,
    marginBottom: 5,
  },
  cityDesc: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 8,
  },
  cityHighlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  cityHighlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    maxWidth: '65%',
  },
  cityHighlightDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.goldBright,
  },
  cityHighlightText: {
    fontFamily: fonts.bodyMed,
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.78)',
  },
  cityFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityCta: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.text,
    letterSpacing: 0.2,
  },
  cityCtaCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
  },
  insightsSection: {
    marginTop: 26,
    paddingHorizontal: 16,
    paddingVertical: 28,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderSoft,
  },
  insightsHeader: {
    alignItems: 'center',
    marginBottom: 18,
  },
  insightsTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: colors.text,
    textAlign: 'center',
    marginTop: 8,
  },
  insightsSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 330,
  },
  insightsCard: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 16,
    ...shadow,
  },
  insightsSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  insightsTopStat: {
    width: 94,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: radii.lg,
    alignItems: 'center',
    backgroundColor: 'rgba(230,57,70,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.25)',
  },
  insightsTopValue: {
    fontFamily: fonts.display,
    fontSize: 27,
    color: colors.redBright,
    letterSpacing: -0.8,
  },
  insightsTopLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    lineHeight: 12,
    textAlign: 'center',
    color: colors.textSoft,
    marginTop: 2,
  },
  insightsSummaryText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  insightsDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 16,
  },
  insightRow: {
    marginBottom: 13,
  },
  insightLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 6,
  },
  insightLabelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  insightDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  insightLabel: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.textSoft,
  },
  insightValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
  },
  insightTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.055)',
    overflow: 'hidden',
  },
  insightFill: {
    height: '100%',
    borderRadius: 4,
  },
  insightsSource: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.textDim,
    textAlign: 'center',
    marginTop: 12,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 14,
  },
  footerLine: {
    width: 46,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.red,
    marginBottom: 14,
  },
  footerBrand: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: 1.2,
    color: colors.text,
    marginBottom: 8,
  },
  footerTagline: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 310,
    marginBottom: 8,
  },
  footerRights: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 14,
    color: colors.textDim,
    textAlign: 'center',
  },
});
