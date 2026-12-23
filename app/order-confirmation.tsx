import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii, shadow } from '../src/theme';
import { getProductImage } from '../src/assets';
import { useSettings } from '../src/context/SettingsContext';
import { useStore } from '../src/context/StoreContext';
import { SubHeader } from '../src/components/SubHeader';
import { Button, Card, EmptyState } from '../src/components/ui';
import { formatDate, formatMoney } from '../src/lib/format';
import { tap } from '../src/lib/haptics';

export default function OrderConfirmationScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { getOrder } = useStore();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const orderId = Array.isArray(params.id) ? params.id[0] : params.id;
  const order = getOrder(orderId ?? '');

  const goToStore = () => {
    tap('light');
    router.replace('/(tabs)/store');
  };

  if (!order) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('order.confirmed')} onBack={goToStore} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="bag-handle-outline"
            title={t('order.notFound')}
            subtitle={t('order.notFoundSub')}
            actionLabel={t('common.browseStore')}
            onAction={goToStore}
          />
        </View>
      </View>
    );
  }

  const titleParts = t('order.confirmed').split(' ');
  const titleFirst = titleParts[0] ?? '';
  const titleRest = titleParts.slice(1).join(' ');
  const estimatedDate = formatDate(order.estimatedDelivery, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={styles.screen}>
      <SubHeader title={t('order.confirmed')} onBack={goToStore} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['rgba(34,197,94,0.12)', 'rgba(14,17,23,0.4)', 'rgba(14,17,23,0.9)']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroGlowGold} />
          <View style={styles.successRing}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={44} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.title}>
            {titleFirst}
            {titleRest ? <Text style={{ color: colors.goldBright }}> {titleRest}</Text> : null}
          </Text>
          <Text style={styles.subtitle}>{t('order.thanks')}</Text>
        </LinearGradient>

        <Card style={styles.orderCard}>
          <View style={styles.orderTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>{t('order.id')}</Text>
              <Text style={styles.orderId} numberOfLines={1}>
                {order.id}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.metaLabel}>{t('order.total')}</Text>
              <Text style={styles.orderTotal}>{formatMoney(order.total)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.items}>
            {order.items.map((item) => (
              <Pressable
                key={`${item.id}__${item.size ?? ''}`}
                onPress={() => {
                  tap('light');
                  router.push(`/product/${item.id}`);
                }}
                style={({ pressed }) => [styles.itemRow, pressed && { opacity: 0.8 }]}
              >
                <View style={styles.itemImageWrap}>
                  <Image
                    source={getProductImage(item.id, item.image)}
                    style={styles.itemImage}
                    contentFit="contain"
                    transition={150}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {t('order.qty', { n: item.quantity })}
                    {item.size ? ` • ${t('order.size', { size: item.size })}` : ''}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  {formatMoney(item.price * item.quantity)}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.deliveryBox}>
            <View style={styles.deliveryIcon}>
              <Ionicons name="cube-outline" size={19} color={colors.goldBright} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>{t('order.estimatedDelivery')}</Text>
              <Text style={styles.deliveryDate}>{estimatedDate}</Text>
              <Text style={styles.deliverySub}>
                {t('order.shipTo')}: {order.shippingAddress.city}, {order.shippingAddress.country}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.actions}>
          <Button
            label={t('order.track')}
            iconRight="arrow-forward"
            size="lg"
            fullWidth
            onPress={() => {
              tap('light');
              router.push({ pathname: '/order/[id]', params: { id: order.id } });
            }}
          />
          <Button
            label={t('common.continueShopping')}
            icon="bag-handle-outline"
            variant="secondary"
            size="lg"
            fullWidth
            onPress={goToStore}
          />
        </View>
      </ScrollView>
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
  hero: {
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.22)',
    paddingHorizontal: 18,
    paddingVertical: 26,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 14,
    ...shadow,
  },
  heroGlowGold: {
    position: 'absolute',
    bottom: -90,
    right: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(212,175,55,0.07)',
  },
  successRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.22)',
    marginBottom: 16,
  },
  successCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 29,
    lineHeight: 34,
    letterSpacing: -0.7,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 300,
  },
  orderCard: {
    padding: 16,
  },
  orderTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.textDim,
    marginBottom: 4,
  },
  orderId: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    letterSpacing: 0.4,
    color: colors.text,
  },
  orderTotal: {
    fontFamily: fonts.display,
    fontSize: 23,
    letterSpacing: -0.4,
    color: colors.goldBright,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 14,
  },
  items: {
    gap: 11,
    marginBottom: 14,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemImageWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
  },
  itemMeta: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.textSoft,
  },
  deliveryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  deliveryIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
  },
  deliveryTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.text,
  },
  deliveryDate: {
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.goldBright,
    marginTop: 2,
  },
  deliverySub: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  actions: {
    gap: 10,
    marginTop: 16,
  },
});
