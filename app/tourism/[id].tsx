import React, { useMemo } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { tourism } from '../../src/data/tourism';
import { stadiums } from '../../src/data/stadiums';
import { cities } from '../../src/data/cities';
import type { BudgetTier } from '../../src/types/tourism';
import {
  BUDGET_META,
  CATEGORY_META,
  openRoute,
} from '../../src/components/TourismCard';
import { SubHeader } from '../../src/components/SubHeader';
import { Button, Card, EmptyState, SectionHeading } from '../../src/components/ui';
import { findNearestStadium } from '../../src/lib/proximity';
import { formatKm, formatNumber } from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const BUDGET_FALLBACK: Record<BudgetTier, { key: string; color: string }> = {
  low: { key: 'budget.low', color: '#4ADE80' },
  medium: { key: 'budget.medium', color: '#FBBF24' },
  premium: { key: 'budget.premium', color: '#FB7185' },
};

export default function TourismDetailScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const itemId = Array.isArray(params.id) ? params.id[0] : params.id;

  const item = useMemo(() => tourism.find((entry) => entry.id === itemId), [itemId]);

  if (!item) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('tabs.explore')} />
        <View style={styles.notFoundWrap}>
          <EmptyState
            icon="map-outline"
            title={t('tourism.notFound')}
            subtitle={t('tourism.notFoundSub')}
            actionLabel={t('tourism.backToExplore')}
            onAction={() => router.replace('/(tabs)/explore')}
          />
        </View>
      </View>
    );
  }

  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.attraction;
  const budget = BUDGET_META[item.budget] ?? BUDGET_FALLBACK[item.budget] ?? BUDGET_FALLBACK.medium;
  const city = cities.find((entry) => entry.id === item.cityId);
  const cityName = city?.name ?? item.cityId.charAt(0).toUpperCase() + item.cityId.slice(1);
  const citySuffix = `, ${cityName}`;
  const heroAddress = item.address.toLowerCase().endsWith(citySuffix.toLowerCase())
    ? item.address.slice(0, item.address.length - citySuffix.length)
    : item.address;
  const fullAddress = item.address.toLowerCase().includes(cityName.toLowerCase())
    ? item.address
    : `${item.address}, ${cityName}`;
  const nearest = findNearestStadium(item.coordinates, stadiums);
  const tags = item.tags?.values ?? [];

  const openStadiumMaps = () => {
    if (!nearest) return;
    tap('light');
    const query = encodeURIComponent(
      `${nearest.stadium.name}, ${cityName}, Morocco`
    );
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  const openProximity = () => {
    tap('light');
    router.push({
      pathname: '/proximity',
      params: { stadium: nearest?.stadium.id ?? '' },
    });
  };

  return (
    <View style={styles.screen}>
      <SubHeader title={t('tourism.about')} subtitle={item.name} />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Image
            source={{ uri: item.image }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />
          <LinearGradient
            colors={['rgba(8,10,15,0.08)', 'rgba(8,10,15,0.45)', 'rgba(8,10,15,0.97)']}
            locations={[0, 0.48, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroTopRow}>
            <View style={[styles.categoryPill, { backgroundColor: `${meta.accent}22`, borderColor: `${meta.accent}77` }]}>
              <Text style={styles.categoryGlyph}>{meta.glyph}</Text>
              <Text style={[styles.categoryPillText, { color: meta.accent }]} numberOfLines={1}>
                {t(meta.key)}
              </Text>
            </View>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color={colors.goldBright} />
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>

          <View style={styles.heroBody}>
            <View style={styles.cityRow}>
              <Ionicons name="location" size={12} color={colors.goldBright} />
              <Text style={styles.cityText} numberOfLines={1}>
                {cityName} • {heroAddress}
              </Text>
            </View>
            <Text style={styles.title}>{item.name}</Text>
            <View style={styles.heroPills}>
              <View style={[styles.pill, { backgroundColor: `${budget.color}1A`, borderColor: `${budget.color}55` }]}>
                <Ionicons name="wallet-outline" size={11} color={budget.color} />
                <Text style={[styles.pillText, { color: budget.color }]}>
                  {t(budget.key)}
                </Text>
              </View>
              <View style={styles.pillNeutral}>
                <Ionicons name="navigate-outline" size={11} color={colors.textSoft} />
                <Text style={styles.pillNeutralText}>
                  {formatKm(nearest?.distanceKm ?? 0)} {t('explore.nearestStadium').toLowerCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick facts */}
        <Card style={styles.factsCard}>
          <FactRow icon="pricetag-outline" label={t('tourism.category')} value={t(meta.key)} valueColor={meta.accent} />
          <View style={styles.factDivider} />
          <FactRow icon="wallet-outline" label={t('tourism.budget')} value={t(budget.key)} valueColor={budget.color} />
          <View style={styles.factDivider} />
          <FactRow icon="location-outline" label={t('tourism.address')} value={fullAddress} />
          <View style={styles.factDivider} />
          <FactRow
            icon="navigate-outline"
            label={t('tourism.coordinates')}
            value={`${item.coordinates[0].toFixed(4)}, ${item.coordinates[1].toFixed(4)}`}
          />
        </Card>

        {/* About */}
        <Text style={styles.sectionLabel}>{t('tourism.about')}</Text>
        <Card>
          <Text style={styles.description}>{item.description}</Text>
          <View style={styles.actionRow}>
            <Button
              label={t('tourism.openMaps')}
              icon="navigate-outline"
              onPress={() => {
                tap('light');
                openRoute(item);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        {/* Tags */}
        {tags.length > 0 ? (
          <>
            <Text style={styles.sectionLabel}>{t('tourism.tags')}</Text>
            <View style={styles.tagsWrap}>
              {tags.map((tag) => (
                <View key={tag} style={styles.tagChip}>
                  <Ionicons name="sparkles-outline" size={11} color={colors.goldBright} />
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {/* Nearest stadium */}
        {nearest ? (
          <>
            <Text style={styles.sectionLabel}>{t('tourism.nearestStadiumTitle')}</Text>
            <Card padded={false} style={styles.stadiumCard}>
              <View style={styles.stadiumImageWrap}>
                <Image
                  source={{ uri: nearest.stadium.image }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={250}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(8,10,15,0.94)']}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.stadiumImageBody}>
                  <Text style={styles.stadiumDistance}>
                    {formatKm(nearest.distanceKm)} • {t('tourism.nearestStadiumTitle')}
                  </Text>
                  <Text style={styles.stadiumName} numberOfLines={2}>
                    {nearest.stadium.name}
                  </Text>
                </View>
              </View>
              <View style={styles.stadiumBody}>
                <View style={styles.stadiumMetaRow}>
                  <View style={styles.metaPill}>
                    <Ionicons name="people-outline" size={12} color={colors.goldBright} />
                    <Text style={styles.metaPillText}>
                      {formatNumber(nearest.stadium.capacity)} {t('admin.seats')}
                    </Text>
                  </View>
                  <View style={styles.metaPillBlue}>
                    <Ionicons name="location-outline" size={12} color="#93C5FD" />
                    <Text style={styles.metaPillBlueText} numberOfLines={1}>
                      {cityName}
                    </Text>
                  </View>
                </View>
                <Text style={styles.stadiumDesc} numberOfLines={3}>
                  {nearest.stadium.description}
                </Text>
                <View style={styles.stadiumActions}>
                  <Button
                    label={t('matches.openMaps')}
                    icon="map-outline"
                    variant="secondary"
                    size="sm"
                    onPress={openStadiumMaps}
                    style={{ flex: 1 }}
                  />
                  <Button
                    label={t('explore.proximityCta')}
                    icon="navigate-outline"
                    size="sm"
                    onPress={openProximity}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            </Card>
          </>
        ) : null}

        {/* CTA back to explore */}
        <View style={styles.footerCta}>
          <SectionHeading
            title={t('explore.title1')}
            accent={t('explore.title2')}
          />
          <Button
            label={t('tourism.backToExplore')}
            icon="compass-outline"
            variant="secondary"
            fullWidth
            onPress={() => {
              tap('light');
              router.push('/(tabs)/explore');
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function FactRow({
  icon,
  label,
  value,
  valueColor,
}: {
  icon: IconName;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.factRow}>
      <View style={styles.factLabelWrap}>
        <View style={styles.factIcon}>
          <Ionicons name={icon} size={13} color={colors.goldBright} />
        </View>
        <Text style={styles.factLabel}>{label}</Text>
      </View>
      <Text
        style={[styles.factValue, valueColor ? { color: valueColor } : null]}
        numberOfLines={2}
      >
        {value}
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
  notFoundWrap: {
    paddingHorizontal: 16,
    paddingTop: 28,
  },
  hero: {
    height: 310,
    borderRadius: radii.xl,
    overflow: 'hidden',
    marginTop: 14,
    marginBottom: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'space-between',
    ...shadow,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 14,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
    backgroundColor: 'rgba(8,10,15,0.5)',
    flexShrink: 1,
  },
  categoryGlyph: {
    fontSize: 13,
  },
  categoryPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.3)',
  },
  ratingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.goldBright,
  },
  heroBody: {
    padding: 16,
    gap: 6,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cityText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: '#FFFFFF',
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  pillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  pillNeutral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  pillNeutralText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.textSoft,
  },
  factsCard: {
    paddingVertical: 4,
    paddingHorizontal: 14,
    marginBottom: 4,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
  },
  factLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
    maxWidth: '44%',
  },
  factIcon: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
  },
  factLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textMuted,
    flexShrink: 1,
  },
  factValue: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
    textAlign: 'right',
  },
  factDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.gold,
    marginTop: 22,
    marginBottom: 10,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21.5,
    color: colors.textSoft,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 16,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.textSoft,
  },
  stadiumCard: {
    overflow: 'hidden',
  },
  stadiumImageWrap: {
    height: 150,
    justifyContent: 'flex-end',
    backgroundColor: colors.cardAlt,
  },
  stadiumImageBody: {
    padding: 14,
  },
  stadiumDistance: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 3,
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
  stadiumMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  metaPill: {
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
  metaPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.goldBright,
  },
  metaPillBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(59,130,246,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.24)',
  },
  metaPillBlueText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: '#93C5FD',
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
  },
  footerCta: {
    marginTop: 26,
  },
});
