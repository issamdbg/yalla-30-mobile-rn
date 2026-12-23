import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../src/theme';
import { useSettings } from '../src/context/SettingsContext';
import { tourism } from '../src/data/tourism';
import { stadiums } from '../src/data/stadiums';
import { cities } from '../src/data/cities';
import type { TourismCategory } from '../src/types/tourism';
import { SubHeader } from '../src/components/SubHeader';
import { CATEGORY_META, openRoute } from '../src/components/TourismCard';
import { Button, Card, Chip, EmptyState } from '../src/components/ui';
import {
  computeLocalProximity,
  findNearestStadium,
  getStadiumProximity,
  rankByDistance,
  type ProximityResult,
  type RankedTourismItem,
} from '../src/lib/proximity';
import { formatKm, formatNumber } from '../src/lib/format';
import { tap } from '../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type CategoryFilter = 'all' | TourismCategory;

const FILTERS: { value: CategoryFilter; key: string }[] = [
  { value: 'all', key: 'proximity.all' },
  { value: 'restaurant', key: 'proximity.restaurant' },
  { value: 'hospital', key: 'proximity.hospital' },
  { value: 'transport', key: 'proximity.transport' },
  { value: 'pharmacy', key: 'proximity.pharmacy' },
  { value: 'hotel', key: 'proximity.hotel' },
  { value: 'attraction', key: 'proximity.attraction' },
];

export default function ProximityScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const params = useLocalSearchParams<{ stadium?: string | string[] }>();
  const stadiumParam = Array.isArray(params.stadium) ? params.stadium[0] : params.stadium;

  const [selectedId, setSelectedId] = useState<string>(() =>
    stadiums.some((stadium) => stadium.id === stadiumParam) ? (stadiumParam as string) : stadiums[0].id
  );
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [proximity, setProximity] = useState<ProximityResult | null>(null);
  const [proximityLoading, setProximityLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState('');
  const [userNearest, setUserNearest] = useState<{
    stadiumId: string;
    name: string;
    distanceKm: number;
  } | null>(null);

  useEffect(() => {
    if (stadiumParam && stadiums.some((stadium) => stadium.id === stadiumParam)) {
      setSelectedId(stadiumParam);
    }
  }, [stadiumParam]);

  const selectedStadium = useMemo(
    () => stadiums.find((stadium) => stadium.id === selectedId) ?? stadiums[0],
    [selectedId]
  );
  const city = cities.find((entry) => entry.id === selectedStadium.cityId);

  // Ranked nearby places around the selected stadium (computed on-device).
  const ranked = useMemo(
    () => rankByDistance(selectedStadium.coordinates, tourism),
    [selectedStadium]
  );

  // Essential amenities (optional backend with instant local Haversine fallback).
  useEffect(() => {
    let active = true;
    setProximity(null);
    setProximityLoading(true);
    getStadiumProximity(selectedStadium.coordinates, tourism)
      .then((result) => {
        if (!active) return;
        setProximity(result ?? computeLocalProximity(selectedStadium.coordinates, tourism));
        setProximityLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setProximity(computeLocalProximity(selectedStadium.coordinates, tourism));
        setProximityLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedStadium]);

  const nearby = useMemo(() => {
    const list =
      category === 'all'
        ? ranked
        : ranked.filter((item) => item.category === category);
    return list;
  }, [ranked, category]);

  const visibleNearby = nearby.slice(0, 20);

  const selectStadium = (id: string) => {
    tap('selection');
    setSelectedId(id);
    setLocateError('');
  };

  const useMyLocation = async () => {
    tap('light');
    setLocateError('');
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocateError(t('proximity.locationDenied'));
        tap('warning');
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nearest = findNearestStadium(
        [position.coords.latitude, position.coords.longitude],
        stadiums
      );
      if (!nearest) {
        setLocateError(t('proximity.locationDenied'));
        tap('warning');
        return;
      }
      setSelectedId(nearest.stadium.id);
      setUserNearest({
        stadiumId: nearest.stadium.id,
        name: nearest.stadium.name,
        distanceKm: nearest.distanceKm,
      });
      tap('success');
    } catch {
      setLocateError(t('proximity.locationDenied'));
      tap('warning');
    } finally {
      setLocating(false);
    }
  };

  const openStadiumMaps = () => {
    tap('light');
    const query = encodeURIComponent(
      `${selectedStadium.name}, ${city?.name ?? selectedStadium.cityId}, Morocco`
    );
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  const openPlace = (item: { id: string }) => {
    tap('light');
    router.push(`/tourism/${item.id}`);
  };

  const essentials: {
    key: string;
    labelKey: string;
    icon: IconName;
    color: string;
    item: RankedTourismItem;
  }[] = [];
  if (proximity) {
    const topRestaurant = proximity.restaurants[0];
    if (topRestaurant) {
      essentials.push({
        key: 'restaurant',
        labelKey: 'proximity.essentialRestaurant',
        icon: 'restaurant-outline',
        color: '#F97316',
        item: topRestaurant,
      });
    }
    if (proximity.hospital) {
      essentials.push({
        key: 'hospital',
        labelKey: 'proximity.essentialHospital',
        icon: 'medkit-outline',
        color: '#3B82F6',
        item: proximity.hospital,
      });
    }
    if (proximity.transport) {
      essentials.push({
        key: 'transport',
        labelKey: 'proximity.essentialTransport',
        icon: 'train-outline',
        color: '#06B6D4',
        item: proximity.transport,
      });
    }
  }

  const showUserBanner = userNearest && userNearest.stadiumId === selectedStadium.id;

  return (
    <View style={styles.screen}>
      <SubHeader title={t('proximity.title')} subtitle={city?.name} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>{t('proximity.subtitle')}</Text>

        {/* Selected stadium card */}
        <Card padded={false} style={styles.stadiumCard}>
          <View style={styles.stadiumHero}>
            <Image
              source={{ uri: selectedStadium.image }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={250}
            />
            <LinearGradient
              colors={['rgba(8,10,15,0.05)', 'rgba(8,10,15,0.55)', 'rgba(8,10,15,0.97)']}
              locations={[0, 0.45, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.stadiumHeroBody}>
              <View style={styles.cityPill}>
                <Ionicons name="location" size={11} color={colors.goldBright} />
                <Text style={styles.cityPillText}>{city?.name ?? selectedStadium.cityId}</Text>
              </View>
              <Text style={styles.stadiumName}>{selectedStadium.name}</Text>
              <View style={styles.capacityRow}>
                <Ionicons name="people-outline" size={12} color={colors.goldBright} />
                <Text style={styles.capacityText}>
                  {formatNumber(selectedStadium.capacity)} {t('admin.seats')}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.stadiumActions}>
            <Button
              label={locating ? t('proximity.locating') : t('proximity.useLocation')}
              icon="locate-outline"
              loading={locating}
              size="sm"
              onPress={useMyLocation}
              style={{ flex: 1 }}
            />
            <Button
              label={t('proximity.openMaps')}
              icon="map-outline"
              variant="secondary"
              size="sm"
              onPress={openStadiumMaps}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        {locateError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color={colors.redBright} />
            <Text style={styles.errorText}>{locateError}</Text>
          </View>
        ) : null}

        {showUserBanner && userNearest ? (
          <View style={styles.nearestBanner}>
            <View style={styles.nearestIcon}>
              <Ionicons name="navigate" size={15} color="#FFFFFF" />
            </View>
            <Text style={styles.nearestText}>
              {t('proximity.youAreNear', {
                stadium: userNearest.name,
                km: formatKm(userNearest.distanceKm),
              })}
            </Text>
          </View>
        ) : null}

        {/* Manual stadium picker */}
        <Text style={styles.sectionLabel}>{t('proximity.selectStadium')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {stadiums.map((stadium) => (
            <Chip
              key={stadium.id}
              label={stadium.name}
              active={stadium.id === selectedId}
              onPress={() => selectStadium(stadium.id)}
            />
          ))}
        </ScrollView>

        {/* Essential amenities */}
        <Text style={styles.sectionLabel}>{t('proximity.essentials')}</Text>
        {proximityLoading ? (
          <Card style={styles.loadingCard}>
            <ActivityIndicator color={colors.goldBright} />
            <Text style={styles.loadingText}>{t('proximity.offlineNote')}</Text>
          </Card>
        ) : (
          <View style={styles.essentialsList}>
            {essentials.map((entry) => (
              <Pressable
                key={entry.key}
                onPress={() => openPlace(entry.item)}
                style={({ pressed }) => [styles.essentialCard, pressed && { opacity: 0.88 }]}
              >
                <View
                  style={[
                    styles.essentialIcon,
                    { backgroundColor: `${entry.color}18`, borderColor: `${entry.color}3A` },
                  ]}
                >
                  <Ionicons name={entry.icon} size={19} color={entry.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.essentialLabel} numberOfLines={1}>
                    {t(entry.labelKey)}
                  </Text>
                  <Text style={styles.essentialName} numberOfLines={1}>
                    {entry.item.name}
                  </Text>
                  <Text style={styles.essentialMeta} numberOfLines={1}>
                    {entry.item.address}
                  </Text>
                </View>
                <View style={styles.essentialRight}>
                  <Text style={[styles.essentialKm, { color: entry.color }]}>
                    {formatKm(entry.item.distanceKm)}
                  </Text>
                  <Ionicons name="chevron-forward" size={15} color={colors.textDim} />
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Explore nearby */}
        <View style={styles.nearbyHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionLabel}>{t('proximity.exploreNearby')}</Text>
            <Text style={styles.nearbySub}>{t('proximity.fromStadium')}</Text>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{nearby.length}</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {FILTERS.map((filter) => (
            <Chip
              key={filter.value}
              label={t(filter.key)}
              active={category === filter.value}
              onPress={() => setCategory(filter.value)}
            />
          ))}
        </ScrollView>

        {visibleNearby.length === 0 ? (
          <View style={{ marginTop: 12 }}>
            <EmptyState
              icon="location-outline"
              title={t('proximity.noResults')}
              actionLabel={t('explore.clearFilters')}
              onAction={() => {
                tap('selection');
                setCategory('all');
              }}
            />
          </View>
        ) : (
          <View style={styles.nearbyList}>
            {visibleNearby.map((item) => (
              <NearbyRow
                key={item.id}
                item={item}
                onPress={() => openPlace(item)}
                onMaps={() => {
                  tap('light');
                  openRoute(item);
                }}
              />
            ))}
          </View>
        )}

        {/* Offline note */}
        <View style={styles.offlineNote}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.goldBright} />
          <Text style={styles.offlineText}>{t('proximity.offlineNote')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function NearbyRow({
  item,
  onPress,
  onMaps,
}: {
  item: RankedTourismItem;
  onPress: () => void;
  onMaps: () => void;
}) {
  const { t } = useSettings();
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.attraction;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.nearbyRow, pressed && { opacity: 0.9 }]}
    >
      <View style={[styles.nearbyIcon, { backgroundColor: meta.tint, borderColor: `${meta.accent}35` }]}>
        <Ionicons name={meta.icon} size={18} color={meta.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.nearbyName} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.nearbyMetaRow}>
          <Text style={[styles.nearbyCategory, { color: meta.accent }]} numberOfLines={1}>
            {t(meta.key)}
          </Text>
          <View style={styles.metaDot} />
          <Ionicons name="star" size={10} color={colors.goldBright} />
          <Text style={styles.nearbyRating}>{item.rating.toFixed(1)}</Text>
          <View style={styles.metaDot} />
          <Text style={styles.nearbyKm}>{formatKm(item.distanceKm)}</Text>
        </View>
        <Text style={styles.nearbyAddress} numberOfLines={1}>
          {item.address}
        </Text>
      </View>
      <Pressable
        onPress={onMaps}
        accessibilityLabel={t('tourism.openMaps')}
        hitSlop={8}
        style={({ pressed }) => [styles.mapsBtn, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="navigate-outline" size={16} color={colors.goldBright} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 44,
  },
  intro: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textMuted,
    marginBottom: 14,
  },
  stadiumCard: {
    overflow: 'hidden',
    ...shadow,
  },
  stadiumHero: {
    height: 184,
    backgroundColor: colors.cardAlt,
    justifyContent: 'flex-end',
  },
  stadiumHeroBody: {
    padding: 14,
    gap: 4,
  },
  cityPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginBottom: 4,
  },
  cityPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  stadiumName: {
    fontFamily: fonts.display,
    fontSize: 23,
    lineHeight: 27,
    letterSpacing: -0.5,
    color: '#FFFFFF',
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  capacityText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    color: colors.textSoft,
  },
  stadiumActions: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(230,57,70,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.24)',
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#FCA5A5',
  },
  nearestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.24)',
  },
  nearestIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
  },
  nearestText: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#86EFAC',
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: colors.gold,
    marginTop: 22,
    marginBottom: 10,
  },
  chipScroll: {
    marginHorizontal: -16,
  },
  chipRow: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  loadingCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
  },
  loadingText: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
  },
  essentialsList: {
    gap: 9,
  },
  essentialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  essentialIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  essentialLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  essentialName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  essentialMeta: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textDim,
    marginTop: 2,
  },
  essentialRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  essentialKm: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
  },
  nearbyHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  nearbySub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textDim,
    marginTop: -6,
    marginBottom: 10,
  },
  countPill: {
    marginTop: 20,
    minWidth: 30,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignItems: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.24)',
  },
  countPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.goldBright,
  },
  nearbyList: {
    gap: 9,
    marginTop: 12,
  },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nearbyIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  nearbyName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  nearbyMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 3,
  },
  nearbyCategory: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textDim,
  },
  nearbyRating: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.goldBright,
  },
  nearbyKm: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.textSoft,
  },
  nearbyAddress: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 3,
  },
  mapsBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(212,175,55,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.14)',
  },
  offlineText: {
    fontFamily: fonts.bodyMed,
    fontSize: 10.5,
    color: colors.goldBright,
    flexShrink: 1,
  },
});
