import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, radii } from '../src/theme';
import { getProductImage } from '../src/assets';
import { useSettings } from '../src/context/SettingsContext';
import { useStore, type CartItem } from '../src/context/StoreContext';
import { SubHeader } from '../src/components/SubHeader';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ListRow,
  QuantityStepper,
} from '../src/components/ui';
import { formatMoney } from '../src/lib/format';
import { tap } from '../src/lib/haptics';

export default function CartScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const {
    cart,
    totalItems,
    totalPrice,
    promoCode,
    discount,
    discountedTotal,
    updateQuantity,
    removeFromCart,
    applyPromo,
    removePromo,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const hasDiscount = discount > 0 && Boolean(promoCode);

  const handleApplyPromo = () => {
    const code = promoInput.trim();
    if (!code) {
      setPromoError(t('cart.promoInvalid'));
      tap('warning');
      return;
    }
    const ok = applyPromo(code);
    if (ok) {
      setPromoError('');
      setPromoInput('');
      tap('success');
    } else {
      setPromoError(t('cart.promoInvalid'));
      tap('warning');
    }
  };

  const handleRemovePromo = () => {
    tap('selection');
    removePromo();
    setPromoError('');
  };

  if (cart.length === 0) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('cart.title')} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="cart-outline"
            title={t('cart.empty')}
            subtitle={t('cart.emptySub')}
            actionLabel={t('common.browseStore')}
            onAction={() => {
              tap('light');
              router.replace('/(tabs)/store');
            }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SubHeader
        title={t('cart.title')}
        subtitle={t('cart.items', { n: totalItems })}
      />
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Items */}
          <View style={styles.list}>
            {cart.map((item) => (
              <CartRow
                key={`${item.id}__${item.size ?? ''}`}
                item={item}
                onIncrease={() => {
                  tap('selection');
                  updateQuantity(item.id, item.quantity + 1, item.size);
                }}
                onDecrease={() => {
                  tap('selection');
                  updateQuantity(item.id, item.quantity - 1, item.size);
                }}
                onRemove={() => {
                  tap('warning');
                  removeFromCart(item.id, item.size);
                }}
                onPress={() => {
                  tap('light');
                  router.push(`/product/${item.id}`);
                }}
              />
            ))}
          </View>

          {/* Promo */}
          <Card style={styles.promoCard}>
            <View style={styles.promoHead}>
              <Ionicons name="pricetag-outline" size={15} color={colors.goldBright} />
              <Text style={styles.promoTitle}>{t('cart.promoPlaceholder')}</Text>
            </View>

            {hasDiscount ? (
              <View style={styles.promoApplied}>
                <View style={styles.promoAppliedIcon}>
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.promoAppliedCode}>
                    {t('cart.promoApplied', { code: promoCode })}
                  </Text>
                  <Text style={styles.promoAppliedRate}>
                    {t('cart.promoRate', { rate: Math.round(discount * 100) })}
                  </Text>
                </View>
                <Pressable
                  onPress={handleRemovePromo}
                  accessibilityLabel={t('cart.removePromo')}
                  hitSlop={8}
                  style={({ pressed }) => [styles.promoRemove, pressed && { opacity: 0.7 }]}
                >
                  <Ionicons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            ) : (
              <View style={styles.promoRow}>
                <Field
                  value={promoInput}
                  onChangeText={(text) => {
                    setPromoInput(text.toUpperCase());
                    if (promoError) setPromoError('');
                  }}
                  placeholder={t('cart.promoPlaceholder')}
                  autoCapitalize="characters"
                  returnKeyType="done"
                  onSubmitEditing={handleApplyPromo}
                  style={{ flex: 1 }}
                  error={Boolean(promoError)}
                />
                <Button
                  label={t('cart.apply')}
                  onPress={handleApplyPromo}
                  style={styles.promoBtn}
                />
              </View>
            )}

            {promoError ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color={colors.redBright} />
                <Text style={styles.errorText}>{promoError}</Text>
              </View>
            ) : null}

            {!hasDiscount ? (
              <Text style={styles.promoHint}>{t('cart.promoHint')}</Text>
            ) : null}
          </Card>

          {/* Summary */}
          <Card style={styles.summaryCard}>
            <ListRow
              icon="receipt-outline"
              label={t('cart.subtotal')}
              value={formatMoney(totalPrice)}
            />
            {hasDiscount ? (
              <ListRow
                icon="pricetag-outline"
                label={t('cart.discount')}
                value={`-${formatMoney(totalPrice * discount)}`}
                valueColor="#4ADE80"
                iconColor="#4ADE80"
              />
            ) : null}
            <ListRow
              icon="cube-outline"
              label={t('cart.shipping')}
              value={t('cart.free')}
              valueColor="#4ADE80"
              iconColor="#4ADE80"
            />
            <View style={styles.summaryDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('cart.total')}</Text>
              <Text style={styles.totalValue}>
                {formatMoney(hasDiscount ? discountedTotal : totalPrice)}
              </Text>
            </View>
          </Card>

          <Button
            label={t('cart.checkout')}
            icon="lock-closed-outline"
            size="lg"
            fullWidth
            onPress={() => router.push('/checkout')}
            style={{ marginTop: 16 }}
          />
          <Button
            label={t('common.continueShopping')}
            icon="arrow-back-outline"
            variant="ghost"
            fullWidth
            onPress={() => {
              tap('light');
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)/store');
            }}
            style={{ marginTop: 4 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function CartRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  onPress,
}: {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  onPress: () => void;
}) {
  const { t } = useSettings();
  return (
    <Card style={styles.itemCard}>
      <Pressable onPress={onPress} style={styles.itemTop}>
        <View style={styles.itemImageWrap}>
          <Image
            source={getProductImage(item.id, item.image)}
            style={styles.itemImage}
            contentFit="contain"
            transition={200}
          />
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
          </Text>
          {item.size ? (
            <View style={styles.itemSizePill}>
              <Text style={styles.itemSizeText}>
                {t('cart.size')} {item.size}
              </Text>
            </View>
          ) : null}
          <View style={styles.itemPriceRow}>
            <Text style={styles.itemPrice}>{formatMoney(item.price)}</Text>
            <Text style={styles.itemEach}>{t('cart.each')}</Text>
          </View>
        </View>
        <Pressable
          onPress={onRemove}
          accessibilityLabel={t('cart.remove')}
          hitSlop={8}
          style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="trash-outline" size={16} color={colors.redBright} />
        </Pressable>
      </Pressable>

      <View style={styles.itemBottom}>
        <QuantityStepper value={item.quantity} onChange={(next) => {
          if (next > item.quantity) onIncrease();
          else onDecrease();
        }} min={1} max={99} />
        <Text style={styles.itemSubtotal}>{formatMoney(item.price * item.quantity)}</Text>
      </View>
    </Card>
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
  list: {
    gap: 12,
  },
  itemCard: {
    padding: 12,
    gap: 12,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  itemImageWrap: {
    width: 82,
    height: 82,
    borderRadius: radii.md,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
    gap: 6,
    paddingTop: 2,
  },
  itemName: {
    fontFamily: fonts.displaySemi,
    fontSize: 14,
    lineHeight: 18,
    color: colors.text,
  },
  itemSizePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemSizeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSoft,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  itemPrice: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.goldBright,
  },
  itemEach: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.textDim,
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  itemSubtotal: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.text,
    letterSpacing: -0.3,
  },
  promoCard: {
    marginTop: 16,
    padding: 14,
    gap: 10,
  },
  promoHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  promoTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.3,
    color: colors.text,
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  promoBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  promoApplied: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.22)',
  },
  promoAppliedIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
  },
  promoAppliedCode: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: '#86EFAC',
  },
  promoAppliedRate: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 1,
  },
  promoRemove: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  promoHint: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.textDim,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  errorText: {
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: colors.redBright,
  },
  summaryCard: {
    marginTop: 14,
    padding: 16,
    gap: 11,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 16,
    color: colors.text,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 25,
    letterSpacing: -0.5,
    color: colors.goldBright,
  },
});
