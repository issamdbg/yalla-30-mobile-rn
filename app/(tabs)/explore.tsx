import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { tourism } from '../../src/data/tourism';
import { cities } from '../../src/data/cities';
import { stadiums } from '../../src/data/stadiums';
import type { BudgetTier, TourismCategory, TourismItem } from '../../src/types/tourism';
import {
  BUDGET_META,
  CATEGORY_LIST,
  CATEGORY_META,
  TourismCard,
} from '../../src/components/TourismCard';
import { Chip, EmptyState, PageHero, SearchInput } from '../../src/components/ui';
import { findNearestStadium } from '../../src/lib/proximity';
import { formatKm } from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type SortMode = 'rating' | 'closest' | 'lowHigh' | 'highLow';

interface EnrichedItem {
  item: TourismItem;
  nearestName?: string;
  distanceKm: number | null;
}

const SORT_OPTIONS: { id: SortMode; key: string }[] = [
  { id: 'rating', key: 'sort.rating' },
  { id: 'closest', key: 'sort.closest' },
  { id: 'lowHigh', key: 'sort.lowHigh' },
  { id: 'highLow', key: 'sort.highLow' },
];

const BUDGETS: { id: 'all' | BudgetTier; key: string }[] = [
  { id: 'all', key: 'explore.allBudgets' },
  { id: 'low', key: 'budget.low' },
  { id: 'medium', key: 'budget.medium' },
  { id: 'premium', key: 'budget.premium' },
];

const BUDGET_RANK: Record<BudgetTier, number> = { low: 0, medium: 1, premium: 2 };

function capitalize(value: string): string {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function ExploreScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const params = useLocalSearchParams<{ city?: string | string[] }>();
  const cityParam = Array.isArray(params.city) ? params.city[0] : params.city;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | TourismCategory>('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [budget, setBudget] = useState<'all' | BudgetTier>('all');
  const [sort, setSort] = useState<SortMode>('rating');

  useEffect(() => {
    if (cityParam) setCityFilter(cityParam);
  }, [cityParam]);

  const cityOptions = useMemo(() => {
    const ids = Array.from(new Set(tourism.map((item) => item.cityId)));
    const cityName = (id: string) => cities.find((city) => city.id === id)?.name ?? capitalize(id);
    return ids
      .map((id) => ({ id, name: cityName(id) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const cityNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const option of cityOptions) map[option.id] = option.name;
    return map;
  }, [cityOptions]);

  const enriched = useMemo<EnrichedItem[]>(
    () =>
      tourism.map((item) => {
        const nearest = findNearestStadium(item.coordinates, stadiums);
        return {
          item,
          nearestName: nearest?.stadium.name,
          distanceKm: nearest ? nearest.distanceKm : null,
        };
      }),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enriched.filter(({ item }) => {
      if (category !== 'all' && item.category !== category) return false;
      if (cityFilter !== 'all' && item.cityId !== cityFilter) return false;
      if (budget !== 'all' && item.budget !== budget) return false;
      if (!q) return true;
      const meta = CATEGORY_META[item.category];
      const haystack = [
        item.name,
        item.description,
        item.address,
        item.cityId,
        cityNameById[item.cityId] ?? '',
        item.category,
        meta ? t(meta.key) : '',
        item.budget,
        BUDGET_META[item.budget] ? t(BUDGET_META[item.budget].key) : '',
        ...(item.tags?.values ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sort === 'rating') return b.item.rating - a.item.rating;
      if (sort === 'closest') {
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      }
      if (sort === 'lowHigh') {
        return (
          BUDGET_RANK[a.item.budget] - BUDGET_RANK[b.item.budget] ||
          b.item.rating - a.item.rating
        );
      }
      return (
        BUDGET_RANK[b.item.budget] - BUDGET_RANK[a.item.budget] ||
        b.item.rating - a.item.rating
      );
    });
  }, [budget, category, cityFilter, cityNameById, enriched, query, sort, t]);

  const hasFilters =
    query.trim().length > 0 ||
    category !== 'all' ||
    cityFilter !== 'all' ||
    budget !== 'all' ||
    sort !== 'rating';

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setCityFilter('all');
    setBudget('all');
    setSort('rating');
  };

  const header = (
    <View>
      <PageHero
        eyebrow={t('explore.eyebrow')}
        eyebrowIcon="compass-outline"
        title={t('explore.title1')}
        accent={t('explore.title2')}
        subtitle={t('explore.subtitle')}
      />

      <View style={styles.controls}>
        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('explore.searchPlaceholder')}
        />

        <Pressable
          onPress={() => {
            tap('light');
            router.push('/proximity');
          }}
          style={({ pressed }) => [styles.proximityBanner, pressed && { opacity: 0.88 }]}
        >
          <View style={styles.proximityIcon}>
            <Ionicons name="navigate" size={17} color={colors.goldBright} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.proximityTitle}>{t('explore.proximityCta')}</Text>
            <Text style={styles.proximitySub} numberOfLines={1}>
              {t('matches.proximityTitle')}
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={colors.redBright} />
        </Pressable>

        {/* Categories */}
        <Text style={styles.filterLabel}>{t('explore.categoriesLabel')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          <Pressable
            onPress={() => {
              tap('selection');
              setCategory('all');
            }}
            style={[styles.categoryChip, category === 'all' && styles.categoryChipActive]}
          >
            <Ionicons
              name="apps-outline"
              size={13}
              color={category === 'all' ? '#FFFFFF' : colors.textMuted}
            />
            <Text
              style={[styles.categoryChipText, category === 'all' && styles.categoryChipTextActive]}
            >
              {t('cat.all')}
            </Text>
          </Pressable>
          {CATEGORY_LIST.map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  tap('selection');
                  setCategory(cat);
                }}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
              >
                <Text style={styles.categoryGlyph}>{meta.glyph}</Text>
                <Text
                  style={[styles.categoryChipText, active && styles.categoryChipTextActive]}
                >
                  {t(meta.key)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Cities */}
        <Text style={styles.filterLabel}>{t('explore.citiesLabel')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          <Chip
            label={t('explore.allCities')}
            active={cityFilter === 'all'}
            onPress={() => setCityFilter('all')}
          />
          {cityOptions.map((option) => (
            <Chip
              key={option.id}
              label={option.name}
              active={cityFilter === option.id}
              onPress={() => setCityFilter(option.id)}
            />
          ))}
        </ScrollView>

        {/* Budget */}
        <Text style={styles.filterLabel}>{t('explore.budgetLabel')}</Text>
        <View style={styles.wrapRow}>
          {BUDGETS.map((item) => (
            <Chip
              key={item.id}
              label={t(item.key)}
              active={budget === item.id}
              onPress={() => setBudget(item.id)}
              tone="gold"
            />
          ))}
        </View>

        {/* Sort */}
        <View style={styles.sortHeader}>
          <Text style={styles.sortLabel}>{t('explore.sortBy')}</Text>
          <Text style={styles.foundText}>{t('explore.found', { n: filtered.length })}</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {SORT_OPTIONS.map((option) => (
            <Chip
              key={option.id}
              label={t(option.key)}
              active={sort === option.id}
              onPress={() => setSort(option.id)}
              icon={
                option.id === 'closest'
                  ? 'navigate-outline'
                  : option.id === 'rating'
                  ? 'star-outline'
                  : option.id === 'lowHigh'
                  ? 'trending-up-outline'
                  : 'trending-down-outline'
              }
            />
          ))}
        </ScrollView>

        {hasFilters ? (
          <Pressable
            onPress={() => {
              tap('light');
              clearFilters();
            }}
            style={({ pressed }) => [styles.clearRow, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="refresh-outline" size={13} color={colors.redBright} />
            <Text style={styles.clearText}>{t('explore.clearFilters')}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={filtered}
      keyExtractor={(entry) => entry.item.id}
      renderItem={({ item: entry }) => (
        <View style={styles.cardWrap}>
          <TourismCard
            item={entry.item}
            showDistance={sort === 'closest'}
            distanceKm={entry.distanceKm ?? undefined}
          />
        </View>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="map-outline"
            title={t('explore.noResults')}
            subtitle={t('explore.noResultsSub')}
            actionLabel={t('explore.clearFilters')}
            onAction={clearFilters}
          />
        </View>
      }
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      initialNumToRender={8}
      maxToRenderPerBatch={10}
      windowSize={9}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingBottom: 36,
  },
  controls: {
    paddingHorizontal: 16,
  },
  proximityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  proximityIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  proximityTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  proximitySub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  filterLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textDim,
    marginTop: 18,
    marginBottom: 8,
  },
  chipScroll: {
    marginHorizontal: -16,
  },
  chipRow: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.red,
    borderColor: colors.redBright,
  },
  categoryChipText: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.textMuted,
  },
  categoryChipTextActive: {
    fontFamily: fonts.bodyBold,
    color: '#FFFFFF',
  },
  categoryGlyph: {
    fontSize: 12,
    lineHeight: 15,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 18,
    marginBottom: 8,
  },
  sortLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textDim,
  },
  foundText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    color: colors.goldBright,
  },
  clearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 4,
  },
  clearText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.redBright,
  },
  cardWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
});
