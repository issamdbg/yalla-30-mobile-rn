import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { TourismCategory, TourismItem } from '../types/tourism';
import { colors, fonts, radii } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatKm } from '../lib/format';
import { tap } from '../lib/haptics';

export const CATEGORY_META: Record<
  TourismCategory,
  { glyph: string; accent: string; tint: string; key: string; icon: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  attraction: { glyph: '🏛️', accent: '#22C55E', tint: '#14261B', key: 'cat.attraction', icon: 'map-outline' },
  hotel: { glyph: '🛎️', accent: '#F5C518', tint: '#2A2510', key: 'cat.hotel', icon: 'bed-outline' },
  restaurant: { glyph: '🍽️', accent: '#F97316', tint: '#2E2210', key: 'cat.restaurant', icon: 'restaurant-outline' },
  transport: { glyph: '🚄', accent: '#06B6D4', tint: '#102A2E', key: 'cat.transport', icon: 'train-outline' },
  pharmacy: { glyph: '💊', accent: '#E63946', tint: '#2A1F2E', key: 'cat.pharmacy', icon: 'medkit-outline' },
  hospital: { glyph: '🏥', accent: '#3B82F6', tint: '#1A2030', key: 'cat.hospital', icon: 'medical-outline' },
  school: { glyph: '🎓', accent: '#A855F7', tint: '#1E1A2E', key: 'cat.school', icon: 'school-outline' },
  bank: { glyph: '🏦', accent: '#6366F1', tint: '#1A1D30', key: 'cat.bank', icon: 'business-outline' },
  exchange: { glyph: '💱', accent: '#84CC16', tint: '#1A301E', key: 'cat.exchange', icon: 'cash-outline' },
  company: { glyph: '🏢', accent: '#EC4899', tint: '#2E1A24', key: 'cat.company', icon: 'briefcase-outline' },
};

export const CATEGORY_LIST: TourismCategory[] = [
  'attraction',
  'hotel',
  'restaurant',
  'transport',
  'pharmacy',
  'hospital',
  'school',
  'bank',
  'exchange',
  'company',
];

export const BUDGET_META: Record<string, { key: string; color: string }> = {
  low: { key: 'budget.low', color: '#4ADE80' },
  medium: { key: 'budget.medium', color: '#FBBF24' },
  premium: { key: 'budget.premium', color: '#FB7185' },
};

export function openRoute(item: TourismItem) {
  const url =
    item.routeUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${item.name} ${item.address}`
    )}`;
  void Linking.openURL(url).catch(() => {});
}

export function TourismCard({
  item,
  distanceKm,
  showDistance,
}: {
  item: TourismItem;
  distanceKm?: number;
  showDistance?: boolean;
}) {
  const router = useRouter();
  const { t } = useSettings();
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.attraction;
  const budget = BUDGET_META[item.budget] ?? BUDGET_META.medium;
  const cityName = item.cityId.charAt(0).toUpperCase() + item.cityId.slice(1);

  const openDetail = () => {
    tap('light');
    router.push(`/tourism/${item.id}`);
  };

  return (
    <Pressable
      onPress={openDetail}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.94, transform: [{ scale: 0.995 }] }]}
    >
      <View style={styles.topRow}>
        <View style={styles.thumbWrap}>
          <Image
            source={{ uri: item.image }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
          />
          <View style={[styles.categoryGlyph, { backgroundColor: meta.tint, borderColor: `${meta.accent}88` }]}>
            <Text style={{ fontSize: 15 }}>{meta.glyph}</Text>
          </View>
        </View>

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
            <View style={styles.ratingPill}>
              <Text style={styles.star}>★</Text>
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>

          <View style={styles.metaLine}>
            <Ionicons name="location-outline" size={11} color={colors.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {cityName} • {item.address}
            </Text>
          </View>

          <View style={styles.tagsRow}>
            <View style={[styles.pill, { backgroundColor: `${meta.accent}18`, borderColor: `${meta.accent}44` }]}>
              <Text style={[styles.pillText, { color: meta.accent }]} numberOfLines={1}>
                {t(meta.key)}
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: `${budget.color}14`, borderColor: `${budget.color}38` }]}>
              <Text style={[styles.pillText, { color: budget.color }]} numberOfLines={1}>
                {t(budget.key)}
              </Text>
            </View>
            {showDistance && typeof distanceKm === 'number' ? (
              <View style={styles.distancePill}>
                <Ionicons name="navigate-outline" size={9} color={colors.goldBright} />
                <Text style={styles.distanceText}>{formatKm(distanceKm)}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={openDetail}
          style={({ pressed }) => [styles.detailBtn, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name="information-circle-outline" size={14} color={colors.textSoft} />
          <Text style={styles.detailBtnText}>{t('tourism.about').split(' ')[0]}</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            tap('light');
            openRoute(item);
          }}
          style={({ pressed }) => [styles.routeBtn, pressed && { opacity: 0.82 }]}
        >
          <Ionicons name="navigate" size={13} color="#FFFFFF" />
          <Text style={styles.routeBtnText}>Route</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    marginBottom: 11,
    gap: 11,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbWrap: {
    width: 68,
    height: 68,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryGlyph: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  info: {
    flex: 1,
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  name: {
    flex: 1,
    fontFamily: fonts.displaySemi,
    fontSize: 14.5,
    lineHeight: 18,
    color: colors.text,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(245,197,24,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.22)',
  },
  star: {
    fontSize: 9,
    color: colors.goldBright,
  },
  ratingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.goldBright,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 1,
  },
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  pillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  distancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.28)',
  },
  distanceText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    color: colors.goldBright,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  detailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    color: colors.textSoft,
  },
  routeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
  },
  routeBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
});
