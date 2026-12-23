import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { getProductImage } from '../../src/assets';
import { useSettings } from '../../src/context/SettingsContext';
import { useStore } from '../../src/context/StoreContext';
import { products, type Product } from '../../src/data/products';
import { SubHeader } from '../../src/components/SubHeader';
import { ReviewModal } from '../../src/components/ReviewModal';
import { MiniProductCard } from '../../src/components/ProductCard';
import { Button, Card, EmptyState, RatingStars } from '../../src/components/ui';
import { formatDate, formatMoney, formatNumber } from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const PERKS: { icon: IconName; titleKey: string; subKey: string; color: string }[] = [
  { icon: 'cube-outline', titleKey: 'store.freeShipping', subKey: 'store.freeShippingSub', color: '#22C55E' },
  { icon: 'refresh-outline', titleKey: 'store.easyReturns', subKey: 'store.easyReturnsSub', color: '#D4AF37' },
  { icon: 'shield-checkmark-outline', titleKey: 'store.authentic', subKey: 'store.authenticSub', color: '#E63946' },
];

export default function ProductDetailScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = Array.isArray(params.id) ? params.id[0] : params.id;

  const product = useMemo(
    () => products.find((entry) => entry.id === productId),
    [productId]
  );

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    getReviews,
    hasReviewed,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sizeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSelectedSize(undefined);
    setAdded(false);
    setSizeError(false);
    setReviewOpen(false);
  }, [productId]);

  useEffect(() => {
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
      if (sizeTimer.current) clearTimeout(sizeTimer.current);
    };
  }, []);

  if (!product) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('store.title1') + ' ' + t('store.title2')} />
        <View style={styles.notFoundWrap}>
          <EmptyState
            icon="bag-handle-outline"
            title={t('store.missingProduct')}
            subtitle={t('store.missingProductSub')}
            actionLabel={t('store.backToStore')}
            onAction={() => router.replace('/(tabs)/store')}
          />
        </View>
      </View>
    );
  }

  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
  const wishlisted = isWishlisted(product.id);
  const reviews = getReviews(product.id);
  const alreadyReviewed = hasReviewed(product.id);
  const relatedProducts = products
    .filter((entry) => entry.category === product.category && entry.id !== product.id)
    .slice(0, 4);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : product.rating;
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));
  const lowStock = product.stock < 20;

  const handleAddToCart = () => {
    if (hasSizes && !selectedSize) {
      tap('warning');
      setSizeError(true);
      if (sizeTimer.current) clearTimeout(sizeTimer.current);
      sizeTimer.current = setTimeout(() => setSizeError(false), 2200);
      return;
    }
    tap('success');
    addToCart(product, selectedSize, 1);
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1800);
  };

  const pickSize = (size: string) => {
    tap('selection');
    setSelectedSize(size);
    setSizeError(false);
  };

  return (
    <View style={styles.screen}>
      <SubHeader
        title={product.name}
        subtitle={product.category}
        right={
          <Pressable
            accessibilityLabel={t('store.wishlist')}
            onPress={() => {
              tap('selection');
              toggleWishlist(product);
            }}
            hitSlop={6}
            style={({ pressed }) => [
              styles.headerHeart,
              wishlisted && styles.headerHeartActive,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Ionicons
              name={wishlisted ? 'heart' : 'heart-outline'}
              size={17}
              color={wishlisted ? '#FFFFFF' : colors.textSoft}
            />
          </Pressable>
        }
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Image card */}
        <View style={styles.imageCard}>
          <LinearGradient
            colors={['rgba(230,57,70,0.16)', 'rgba(212,175,55,0.06)', 'rgba(13,16,23,0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.imageGlowRed} />
          <View style={styles.imageGlowGold} />
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{product.category}</Text>
          </View>
          <Pressable
            accessibilityLabel={t('store.wishlist')}
            onPress={() => {
              tap('selection');
              toggleWishlist(product);
            }}
            style={({ pressed }) => [
              styles.wishBtn,
              wishlisted && styles.wishBtnActive,
              pressed && { opacity: 0.82, transform: [{ scale: 0.95 }] },
            ]}
          >
            <Ionicons
              name={wishlisted ? 'heart' : 'heart-outline'}
              size={19}
              color={wishlisted ? '#FFFFFF' : colors.textSoft}
            />
          </Pressable>
          <Image
            source={getProductImage(product.id, product.image)}
            style={styles.productImage}
            contentFit="contain"
            transition={250}
          />
        </View>

        {/* Info */}
        <View style={styles.infoBlock}>
          <View style={styles.ratingLine}>
            <RatingStars rating={product.rating} size={15} />
            <Text style={styles.ratingLineText}>{product.rating.toFixed(1)} / 5.0</Text>
          </View>

          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatMoney(product.price)}</Text>
            {lowStock ? (
              <View style={styles.lowStockPill}>
                <Ionicons name="flame-outline" size={11} color={colors.orange} />
                <Text style={styles.lowStockText}>
                  {t('store.onlyLeft', { n: product.stock })}
                </Text>
              </View>
            ) : (
              <View style={styles.stockPill}>
                <View style={styles.stockDot} />
                <Text style={styles.stockText}>
                  {formatNumber(product.stock)} {t('store.inStock')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Sizes */}
        {hasSizes ? (
          <View style={styles.sizeBlock}>
            <Text style={[styles.sizeLabel, sizeError && { color: colors.redBright }]}>
              {sizeError ? t('store.chooseSize') : t('store.selectSize')}
            </Text>
            <View style={styles.sizeRow}>
              {product.sizes?.map((size) => {
                const active = selectedSize === size;
                return (
                  <Pressable
                    key={size}
                    onPress={() => pickSize(size)}
                    style={({ pressed }) => [
                      styles.sizeChip,
                      active && styles.sizeChipActive,
                      sizeError && !active && styles.sizeChipError,
                      pressed && { opacity: 0.82 },
                    ]}
                  >
                    <Text style={[styles.sizeChipText, active && { color: '#FFFFFF' }]}>
                      {size}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Add to cart actions */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={handleAddToCart}
            style={({ pressed }) => [
              styles.addBtn,
              added && styles.addBtnAdded,
              pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <LinearGradient
              colors={
                added
                  ? ['#22C55E', '#16A34A']
                  : [colors.redBright, colors.red]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, { borderRadius: radii.md + 2 }]}
            />
            <Ionicons
              name={added ? 'checkmark-circle' : 'cart-outline'}
              size={19}
              color="#FFFFFF"
            />
            <Text style={styles.addBtnText}>
              {added ? t('store.added') : t('store.addToCart')}
            </Text>
          </Pressable>

          <Pressable
            accessibilityLabel={t('store.wishlist')}
            onPress={() => {
              tap('selection');
              toggleWishlist(product);
            }}
            style={({ pressed }) => [
              styles.wishSquare,
              wishlisted && styles.wishSquareActive,
              pressed && { opacity: 0.8, transform: [{ scale: 0.96 }] },
            ]}
          >
            <Ionicons
              name={wishlisted ? 'heart' : 'heart-outline'}
              size={21}
              color={wishlisted ? colors.redBright : colors.textSoft}
            />
          </Pressable>
        </View>

        {/* Perks */}
        <Card style={styles.perksCard}>
          {PERKS.map((perk) => (
            <View key={perk.titleKey} style={styles.perk}>
              <View
                style={[
                  styles.perkIcon,
                  { backgroundColor: `${perk.color}18`, borderColor: `${perk.color}32` },
                ]}
              >
                <Ionicons name={perk.icon} size={17} color={perk.color} />
              </View>
              <Text style={styles.perkTitle} numberOfLines={1}>
                {t(perk.titleKey)}
              </Text>
              <Text style={styles.perkSub} numberOfLines={1}>
                {t(perk.subKey)}
              </Text>
            </View>
          ))}
        </Card>

        {/* Related */}
        {relatedProducts.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeadRow}>
              <View>
                <Text style={styles.sectionEyebrow}>{t('store.related')}</Text>
                <Text style={styles.sectionTitle}>{t('store.relatedTitle')}</Text>
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedRow}
              style={styles.relatedScroll}
            >
              {relatedProducts.map((related) => (
                <MiniProductCard key={related.id} product={related} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Reviews */}
        <View style={styles.section}>
          <View style={styles.reviewsHeadRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionEyebrow}>Community</Text>
              <Text style={styles.sectionTitle}>{t('store.reviewsTitle')}</Text>
            </View>
            {!alreadyReviewed ? (
              <Button
                label={t('store.writeReview')}
                icon="chatbubble-ellipses-outline"
                size="sm"
                onPress={() => setReviewOpen(true)}
              />
            ) : (
              <View style={styles.reviewedPill}>
                <Ionicons name="checkmark-circle" size={13} color={colors.green} />
                <Text style={styles.reviewedPillText}>{t('order.reviewed')}</Text>
              </View>
            )}
          </View>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryAvg}>{avgRating.toFixed(1)}</Text>
              <RatingStars rating={avgRating} size={15} />
              <Text style={styles.summaryCount}>
                {reviews.length === 0
                  ? t('store.noReviews')
                  : reviews.length === 1
                  ? t('store.reviewOne')
                  : t('store.reviewCount', { n: reviews.length })}
              </Text>
            </View>
            <View style={styles.summaryBars}>
              {ratingCounts.map(({ star, count }) => (
                <View key={star} style={styles.barRow}>
                  <Text style={styles.barStar}>{star}</Text>
                  <Ionicons name="star" size={9} color={colors.goldBright} />
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${
                            reviews.length > 0 ? (count / reviews.length) * 100 : 0
                          }%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barCount}>{count}</Text>
                </View>
              ))}
            </View>
          </Card>

          {reviews.length === 0 ? (
            <View style={styles.noReviews}>
              <Ionicons name="chatbubbles-outline" size={30} color={colors.textDim} />
              <Text style={styles.noReviewsText}>{t('store.noReviews')}</Text>
            </View>
          ) : (
            <View style={styles.reviewList}>
              {reviews.map((review) => (
                <Card key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewTopRow}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerInitial}>
                        {review.userName.trim().charAt(0).toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewerName} numberOfLines={1}>
                        {review.userName}
                      </Text>
                      <Text style={styles.reviewDate}>{formatDate(review.date)}</Text>
                    </View>
                    <RatingStars rating={review.rating} size={12} />
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <ReviewModal
        visible={reviewOpen}
        product={product}
        onClose={() => setReviewOpen(false)}
      />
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
  headerHeart: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerHeartActive: {
    backgroundColor: colors.redBright,
    borderColor: colors.redBright,
  },
  imageCard: {
    height: 305,
    borderRadius: radii.xl,
    overflow: 'hidden',
    marginTop: 14,
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    ...shadow,
  },
  imageGlowRed: {
    position: 'absolute',
    top: -70,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(230,57,70,0.14)',
  },
  imageGlowGold: {
    position: 'absolute',
    bottom: -80,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(212,175,55,0.09)',
  },
  categoryBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(193,39,45,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  categoryBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  wishBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 2,
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  wishBtnActive: {
    backgroundColor: colors.redBright,
    borderColor: colors.redBright,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  infoBlock: {
    gap: 10,
  },
  ratingLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingLineText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: colors.text,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21.5,
    color: colors.textMuted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: 32,
    letterSpacing: -0.7,
    color: colors.goldBright,
  },
  lowStockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(249,115,22,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(249,115,22,0.3)',
  },
  lowStockText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.orange,
  },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.26)',
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  stockText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: '#86EFAC',
  },
  sizeBlock: {
    marginTop: 18,
  },
  sizeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 9,
  },
  sizeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizeChip: {
    minWidth: 52,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  sizeChipActive: {
    backgroundColor: colors.red,
    borderColor: colors.redBright,
  },
  sizeChipError: {
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderColor: 'rgba(230,57,70,0.4)',
  },
  sizeChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.textSoft,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: radii.md + 2,
    overflow: 'hidden',
  },
  addBtnAdded: {
    shadowColor: colors.green,
  },
  addBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    letterSpacing: 0.2,
    color: '#FFFFFF',
  },
  wishSquare: {
    width: 54,
    height: 54,
    borderRadius: radii.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  wishSquareActive: {
    backgroundColor: 'rgba(230,57,70,0.14)',
    borderColor: 'rgba(230,57,70,0.48)',
  },
  perksCard: {
    flexDirection: 'row',
    gap: 8,
    padding: 14,
    marginTop: 20,
  },
  perk: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  perkIcon: {
    width: 36,
    height: 36,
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
  section: {
    marginTop: 28,
  },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: colors.redBright,
    marginBottom: 4,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.5,
    color: colors.text,
  },
  relatedScroll: {
    marginHorizontal: -16,
  },
  relatedRow: {
    gap: 11,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  reviewsHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  reviewedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.24)',
  },
  reviewedPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: '#86EFAC',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
  },
  summaryLeft: {
    width: 104,
    alignItems: 'center',
    gap: 6,
  },
  summaryAvg: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.4,
    color: colors.text,
  },
  summaryCount: {
    fontFamily: fonts.bodyMed,
    fontSize: 10.5,
    color: colors.textMuted,
    textAlign: 'center',
  },
  summaryBars: {
    flex: 1,
    gap: 7,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  barStar: {
    width: 9,
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.textMuted,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.goldBright,
  },
  barCount: {
    width: 14,
    textAlign: 'right',
    fontFamily: fonts.bodyMed,
    fontSize: 9.5,
    color: colors.textDim,
  },
  noReviews: {
    marginTop: 12,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  noReviewsText: {
    fontFamily: fonts.bodyMed,
    fontSize: 12.5,
    color: colors.textMuted,
  },
  reviewList: {
    marginTop: 12,
    gap: 10,
  },
  reviewCard: {
    padding: 14,
  },
  reviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  reviewerInitial: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.goldBright,
  },
  reviewerName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  reviewDate: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textDim,
    marginTop: 1,
  },
  reviewComment: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textSoft,
  },
});
