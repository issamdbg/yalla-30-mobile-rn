import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, radii } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { useStore } from '../../src/context/StoreContext';
import { products } from '../../src/data/products';
import { ProductCard } from '../../src/components/ProductCard';
import { Chip, EmptyState, PageHero, SearchInput } from '../../src/components/ui';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const CATEGORY_FILTERS: { value: string; key: string; icon: IconName }[] = [
  { value: 'All', key: 'store.catAll', icon: 'apps-outline' },
  { value: 'Jerseys', key: 'store.catJerseys', icon: 'shirt-outline' },
  { value: 'Souvenirs', key: 'store.catSouvenirs', icon: 'gift-outline' },
  { value: 'Accessories', key: 'store.catAccessories', icon: 'glasses-outline' },
];

const PERKS: { icon: IconName; title: string; sub: string; color: string }[] = [
  { icon: 'cube-outline', title: 'store.freeShipping', sub: 'store.freeShippingSub', color: '#22C55E' },
  { icon: 'refresh-outline', title: 'store.easyReturns', sub: 'store.easyReturnsSub', color: '#D4AF37' },
  { icon: 'shield-checkmark-outline', title: 'store.authentic', sub: 'store.authenticSub', color: '#E63946' },
];

export default function StoreScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { wishlistCount } = useStore();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const cardWidth = (width - 32 - 12) / 2;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (category !== 'All' && product.category !== category) return false;
      if (!q) return true;
      const haystack = `${product.name} ${product.description} ${product.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const hasFilters = query.trim().length > 0 || category !== 'All';

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  const header = (
    <View>
      <PageHero
        eyebrow={t('store.eyebrow')}
        eyebrowIcon="bag-handle-outline"
        title={t('store.title1')}
        accent={t('store.title2')}
        subtitle={t('store.subtitle')}
      />

      <View style={styles.controls}>
        <View style={styles.perksCard}>
          {PERKS.map((perk) => (
            <View key={perk.title} style={styles.perk}>
              <View style={[styles.perkIcon, { backgroundColor: `${perk.color}18`, borderColor: `${perk.color}30` }]}>
                <Ionicons name={perk.icon} size={16} color={perk.color} />
              </View>
              <Text style={styles.perkTitle} numberOfLines={1}>
                {t(perk.title)}
              </Text>
              <Text style={styles.perkSub} numberOfLines={1}>
                {t(perk.sub)}
              </Text>
            </View>
          ))}
        </View>

        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('store.searchPlaceholder')}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {CATEGORY_FILTERS.map((item) => (
            <Chip
              key={item.value}
              label={t(item.key)}
              active={category === item.value}
              onPress={() => setCategory(item.value)}
              icon={item.icon}
            />
          ))}
        </ScrollView>

        {wishlistCount > 0 ? (
          <Pressable
            onPress={() => {
              tap('light');
              router.push({ pathname: '/account', params: { tab: 'wishlist' } });
            }}
            style={({ pressed }) => [styles.wishlistBanner, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.wishlistIcon}>
              <Ionicons name="heart" size={15} color="#FFFFFF" />
            </View>
            <Text style={styles.wishlistText}>
              {t('store.wishlist')} • {wishlistCount}
            </Text>
            <Ionicons name="chevron-forward" size={15} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={filtered}
      keyExtractor={(product) => product.id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      renderItem={({ item }) => (
        <ProductCard product={item} style={{ width: cardWidth, marginBottom: 12 }} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="bag-handle-outline"
            title={t('store.noProducts')}
            subtitle={t('store.noProductsSub')}
            actionLabel={hasFilters ? t('explore.clearFilters') : undefined}
            onAction={hasFilters ? clearFilters : undefined}
          />
        </View>
      }
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={8}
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
  perksCard: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  perk: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  perkIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 2,
  },
  perkTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.textSoft,
    textAlign: 'center',
  },
  perkSub: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.textDim,
    textAlign: 'center',
  },
  chipScroll: {
    marginHorizontal: -16,
    marginTop: 12,
  },
  chipRow: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  wishlistBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  wishlistIcon: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.redBright,
  },
  wishlistText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.textSoft,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
});
