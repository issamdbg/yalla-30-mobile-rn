import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii } from '../../src/theme';
import { getProductImage } from '../../src/assets';
import { useSettings } from '../../src/context/SettingsContext';
import { useStore, type OrderStatus } from '../../src/context/StoreContext';
import { products, type Product } from '../../src/data/products';
import { SubHeader } from '../../src/components/SubHeader';
import { ReviewModal } from '../../src/components/ReviewModal';
import { Button, Card, EmptyState, RatingStars } from '../../src/components/ui';
import { formatDate, formatDateTime, formatMoney } from '../../src/lib/format';
import { tap } from '../../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const STATUS_ORDER: OrderStatus[] = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];

const STEP_META: Record<
  OrderStatus,
  { labelKey: string; descKey: string; icon: IconName; color: string }
> = {
  'Order Placed': {
    labelKey: 'order.statusPlaced',
    descKey: 'order.statusPlacedDesc',
    icon: 'time-outline',
    color: colors.redBright,
  },
  Processing: {
    labelKey: 'order.statusProcessing',
    descKey: 'order.statusProcessingDesc',
    icon: 'cube-outline',
    color: colors.orange,
  },
  Shipped: {
    labelKey: 'order.statusShipped',
    descKey: 'order.statusShippedDesc',
    icon: 'car-outline',
    color: '#60A5FA',
  },
  Delivered: {
    labelKey: 'order.statusDelivered',
    descKey: 'order.statusDeliveredDesc',
    icon: 'checkmark-circle-outline',
    color: '#4ADE80',
  },
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  'Order Placed': colors.redBright,
  Processing: colors.orange,
  Shipped: '#60A5FA',
  Delivered: '#4ADE80',
};

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { getOrder, hasReviewed } = useStore();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const orderId = Array.isArray(params.id) ? params.id[0] : params.id;
  const order = getOrder(orderId ?? '');

  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);

  const goToOrders = () => {
    tap('light');
    router.replace({ pathname: '/account', params: { tab: 'orders' } });
  };

  if (!order) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('order.title')} onBack={goToOrders} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="bag-handle-outline"
            title={t('order.notFound')}
            subtitle={t('order.notFoundSub')}
            actionLabel={t('order.viewOrders')}
            onAction={goToOrders}
          />
        </View>
      </View>
    );
  }

  const currentStep = Math.max(0, STATUS_ORDER.indexOf(order.status));
  const statusColor = STATUS_COLOR[order.status] ?? colors.redBright;
  const currentMeta = STEP_META[order.status] ?? STEP_META['Order Placed'];
  const placedDate = formatDateTime(order.placedAt);
  const estimatedDate = formatDate(order.estimatedDelivery, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={styles.screen}>
      <SubHeader title={t('order.title')} subtitle={`#${order.id}`} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Order header */}
        <Card style={styles.headCard}>
          <View style={styles.headTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{t('order.title')}</Text>
              <Text style={styles.orderId} numberOfLines={1}>
                #{order.id}
              </Text>
              <Text style={styles.placedOn}>
                {t('order.placedOn', { date: placedDate })}
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: `${statusColor}1A`, borderColor: `${statusColor}55` },
              ]}
            >
              <Ionicons name={currentMeta.icon} size={12} color={statusColor} />
              <Text style={[styles.statusPillText, { color: statusColor }]}>
                {t(currentMeta.labelKey)}
              </Text>
            </View>
          </View>

          <View style={styles.headDivider} />

          <View style={styles.statusDescRow}>
            <View style={[styles.statusDescIcon, { backgroundColor: `${statusColor}18`, borderColor: `${statusColor}40` }]}>
              <Ionicons name={currentMeta.icon} size={18} color={statusColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.statusDescTitle}>{t(currentMeta.labelKey)}</Text>
              <Text style={styles.statusDescText}>{t(currentMeta.descKey)}</Text>
            </View>
          </View>
        </Card>

        {/* Progress tracker */}
        <Text style={styles.sectionLabel}>{t('order.track')}</Text>
        <Card style={styles.trackCard}>
          <View style={styles.trackRow}>
            <View style={styles.trackLineBg} />
            <View
              style={[
                styles.trackLineFill,
                {
                  width: `${(currentStep / (STATUS_ORDER.length - 1)) * 75}%`,
                  backgroundColor: statusColor,
                },
              ]}
            />
            {STATUS_ORDER.map((status, index) => {
              const meta = STEP_META[status];
              const done = index < currentStep;
              const active = index === currentStep;
              const reached = done || active;
              const tint = STATUS_COLOR[status];
              return (
                <View key={status} style={styles.trackStep}>
                  <View
                    style={[
                      styles.trackCircle,
                      reached && { backgroundColor: `${tint}22`, borderColor: tint },
                      active && { backgroundColor: tint },
                    ]}
                  >
                    <Ionicons
                      name={done ? 'checkmark' : meta.icon}
                      size={15}
                      color={reached ? (active ? '#FFFFFF' : tint) : colors.textDim}
                    />
                  </View>
                  <Text
                    style={[
                      styles.trackLabel,
                      reached && { color: colors.text },
                      active && { fontFamily: fonts.bodyBold },
                    ]}
                    numberOfLines={2}
                  >
                    {t(meta.labelKey)}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Shipping + delivery/totals */}
        <View style={styles.infoCardWrap}>
          <Card style={styles.infoCard}>
            <View style={styles.infoHead}>
              <Ionicons name="location-outline" size={14} color={colors.goldBright} />
              <Text style={styles.infoLabel}>{t('order.shipTo')}</Text>
            </View>
            <Text style={styles.infoName}>{order.shippingAddress.name}</Text>
            <Text style={styles.infoLine}>{order.shippingAddress.address}</Text>
            <Text style={styles.infoLine}>
              {order.shippingAddress.city}, {order.shippingAddress.zip}
            </Text>
            <Text style={styles.infoLine}>{order.shippingAddress.country}</Text>
          </Card>

          <Card style={styles.infoCard}>
            <View style={styles.infoHead}>
              <Ionicons name="cube-outline" size={14} color={colors.goldBright} />
              <Text style={styles.infoLabel}>{t('order.estimatedDelivery')}</Text>
            </View>
            <Text style={styles.infoName}>{estimatedDate}</Text>

            <View style={styles.totals}>
              <View style={styles.totalRow}>
                <Text style={styles.totalRowLabel}>{t('order.subtotal')}</Text>
                <Text style={styles.totalRowValue}>{formatMoney(order.subtotal)}</Text>
              </View>
              {order.discount > 0 ? (
                <View style={styles.totalRow}>
                  <Text style={[styles.totalRowLabel, { color: '#4ADE80' }]}>
                    {t('order.discount')}
                    {order.promoCode ? ` (${order.promoCode})` : ''}
                  </Text>
                  <Text style={[styles.totalRowValue, { color: '#4ADE80' }]}>
                    -{formatMoney(order.discount)}
                  </Text>
                </View>
              ) : null}
              <View style={styles.totalRow}>
                <Text style={styles.totalRowLabel}>{t('order.shipping')}</Text>
                <Text style={[styles.totalRowValue, { color: '#4ADE80' }]}>
                  {t('order.free')}
                </Text>
              </View>
              <View style={styles.totalDivider} />
              <View style={styles.totalRow}>
                <Text style={styles.grandLabel}>{t('order.total')}</Text>
                <Text style={styles.grandValue}>{formatMoney(order.total)}</Text>
              </View>
            </View>
          </Card>
        </View>

        {order.paymentLast4 ? (
          <Card style={styles.paymentCard}>
            <Ionicons name="card-outline" size={16} color={colors.goldBright} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>{t('order.payment')}</Text>
              <Text style={styles.paymentText}>
                {t('order.cardEnding', { last4: order.paymentLast4 })}
              </Text>
            </View>
          </Card>
        ) : null}

        {/* Items */}
        <Text style={styles.sectionLabel}>{t('order.items')}</Text>
        <Card style={styles.itemsCard}>
          {order.items.map((item, index) => {
            const product = products.find((entry) => entry.id === item.id) ?? null;
            const reviewed = hasReviewed(item.id);
            const canReview = order.status === 'Delivered' && product !== null;
            return (
              <View
                key={`${item.id}__${item.size ?? ''}`}
                style={[styles.itemRow, index < order.items.length - 1 && styles.itemRowBorder]}
              >
                <Pressable
                  onPress={() => {
                    tap('light');
                    router.push(`/product/${item.id}`);
                  }}
                  style={styles.itemImageWrap}
                >
                  <Image
                    source={getProductImage(item.id, item.image)}
                    style={styles.itemImage}
                    contentFit="contain"
                    transition={150}
                  />
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {t('order.qty', { n: item.quantity })}
                    {item.size ? ` • ${t('order.size', { size: item.size })}` : ''}
                  </Text>
                  <View style={styles.itemBottomRow}>
                    <Text style={styles.itemPrice}>
                      {formatMoney(item.price * item.quantity)}
                    </Text>
                    {canReview && product ? (
                      reviewed ? (
                        <View style={styles.reviewedPill}>
                          <Ionicons name="checkmark-circle" size={12} color="#4ADE80" />
                          <Text style={styles.reviewedText}>{t('order.reviewed')}</Text>
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => {
                            tap('selection');
                            setReviewProduct(product);
                          }}
                          style={({ pressed }) => [styles.reviewBtn, pressed && { opacity: 0.8 }]}
                        >
                          <Ionicons name="star" size={11} color={colors.goldBright} />
                          <Text style={styles.reviewBtnText}>{t('order.review')}</Text>
                        </Pressable>
                      )
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </Card>

        {/* Review summary strip when delivered */}
        {order.status === 'Delivered' ? (
          <View style={styles.deliveredStrip}>
            <Ionicons name="sparkles-outline" size={15} color={colors.goldBright} />
            <Text style={styles.deliveredText}>{t('order.statusDeliveredDesc')}</Text>
          </View>
        ) : null}

        <Button
          label={t('order.viewOrders')}
          icon="receipt-outline"
          variant="secondary"
          fullWidth
          onPress={goToOrders}
          style={{ marginTop: 18 }}
        />
      </ScrollView>

      <ReviewModal
        visible={Boolean(reviewProduct)}
        product={reviewProduct}
        onClose={() => setReviewProduct(null)}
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
    paddingTop: 14,
    paddingBottom: 44,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingTop: 30,
  },
  headCard: {
    padding: 16,
  },
  headTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 3,
  },
  orderId: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.text,
  },
  placedOn: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 3,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    flexShrink: 0,
    maxWidth: '48%',
  },
  statusPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  headDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 13,
  },
  statusDescRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDescIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  statusDescTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  statusDescText: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.gold,
    marginTop: 20,
    marginBottom: 10,
  },
  trackCard: {
    paddingHorizontal: 8,
    paddingVertical: 16,
  },
  trackRow: {
    flexDirection: 'row',
    position: 'relative',
  },
  trackLineBg: {
    position: 'absolute',
    left: '12.5%',
    right: '12.5%',
    top: 17,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  trackLineFill: {
    position: 'absolute',
    left: '12.5%',
    top: 17,
    height: 2,
  },
  trackStep: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 2,
  },
  trackCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0E1117',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  trackLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 9.5,
    lineHeight: 12,
    color: colors.textDim,
    textAlign: 'center',
  },
  infoCardWrap: {
    gap: 12,
    marginTop: 14,
  },
  infoCard: {
    padding: 14,
  },
  infoHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  infoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  infoName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.text,
    marginBottom: 3,
  },
  infoLine: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  totals: {
    marginTop: 11,
    gap: 7,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  totalRowLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    flexShrink: 1,
  },
  totalRowValue: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.textSoft,
  },
  totalDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 3,
  },
  grandLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  grandValue: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.goldBright,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 13,
  },
  paymentText: {
    fontFamily: fonts.bodySemi,
    fontSize: 12.5,
    color: colors.textSoft,
    marginTop: 2,
  },
  itemsCard: {
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    paddingVertical: 13,
  },
  itemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  itemImageWrap: {
    width: 56,
    height: 56,
    borderRadius: 13,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.text,
  },
  itemMeta: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 7,
  },
  itemPrice: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.textSoft,
  },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  reviewBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  reviewedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
  },
  reviewedText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#4ADE80',
  },
  deliveredStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(212,175,55,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
  },
  deliveredText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.goldBright,
  },
});
