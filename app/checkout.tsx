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
import { useAuth } from '../src/context/AuthContext';
import { useStore } from '../src/context/StoreContext';
import { SubHeader } from '../src/components/SubHeader';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ListRow,
} from '../src/components/ui';
import { formatMoney } from '../src/lib/format';
import { tap } from '../src/lib/haptics';

const STEP_KEYS = ['checkout.stepShipping', 'checkout.stepPayment', 'checkout.stepReview'];

export default function CheckoutScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { currentUser } = useAuth();
  const {
    cart,
    totalPrice,
    promoCode,
    discount,
    discountedTotal,
    applyPromo,
    removePromo,
    clearCart,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState(0);

  const [shipping, setShipping] = useState({
    name: currentUser?.name ?? '',
    address: '',
    city: '',
    country: '',
    zip: '',
  });

  const [payment, setPayment] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardName: '',
  });

  const [shippingError, setShippingError] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const hasDiscount = discount > 0 && Boolean(promoCode);
  const discountAmount = totalPrice * discount;
  const finalTotal = hasDiscount ? discountedTotal : totalPrice;

  const shippingValid =
    shipping.name.trim().length > 0 &&
    shipping.address.trim().length > 0 &&
    shipping.city.trim().length > 0 &&
    shipping.country.trim().length > 0 &&
    shipping.zip.trim().length > 0;

  const cardDigits = payment.cardNumber.replace(/\D/g, '');
  const paymentValid =
    payment.cardName.trim().length > 0 &&
    cardDigits.length === 16 &&
    /^\d{2}\/\d{2}$/.test(payment.expiry) &&
    /^\d{3,4}$/.test(payment.cvv);

  const updateShipping = (key: keyof typeof shipping, value: string) => {
    setShipping((prev) => ({ ...prev, [key]: value }));
    if (shippingError) setShippingError('');
  };

  const updatePayment = (key: keyof typeof payment, value: string) => {
    setPayment((prev) => ({ ...prev, [key]: value }));
    if (paymentError) setPaymentError('');
  };

  const handleCardNumber = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.replace(/(.{4})/g, '$1 ').trim();
    updatePayment('cardNumber', grouped);
  };

  const handleExpiry = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    updatePayment('expiry', digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  };

  const handleCvv = (text: string) => {
    updatePayment('cvv', text.replace(/\D/g, '').slice(0, 4));
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim();
    if (!code) {
      setPromoError(t('cart.promoInvalid'));
      tap('warning');
      return;
    }
    if (applyPromo(code)) {
      setPromoInput('');
      setPromoError('');
      tap('success');
    } else {
      setPromoError(t('cart.promoInvalid'));
      tap('warning');
    }
  };

  const goToPayment = () => {
    if (!shippingValid) {
      setShippingError(t('checkout.errorShipping'));
      tap('warning');
      return;
    }
    setShippingError('');
    setStep(1);
  };

  const goToReview = () => {
    if (!paymentValid) {
      setPaymentError(
        cardDigits.length > 0 || payment.expiry.length > 0 || payment.cvv.length > 0
          ? t('checkout.errorPaymentInvalid')
          : t('checkout.errorPayment')
      );
      tap('warning');
      return;
    }
    setPaymentError('');
    setStep(2);
  };

  const handlePlaceOrder = () => {
    if (!shippingValid) {
      setStep(0);
      setShippingError(t('checkout.errorShipping'));
      return;
    }
    if (!paymentValid) {
      setStep(1);
      setPaymentError(t('checkout.errorPaymentInvalid'));
      return;
    }
    tap('success');
    const order = placeOrder(
      cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        size: item.size,
      })),
      finalTotal,
      totalPrice,
      discountAmount,
      promoCode || undefined,
      {
        name: shipping.name.trim(),
        address: shipping.address.trim(),
        city: shipping.city.trim(),
        country: shipping.country.trim(),
        zip: shipping.zip.trim(),
      },
      cardDigits.slice(-4)
    );
    removePromo();
    clearCart();
    router.replace({ pathname: '/order-confirmation', params: { id: order.id } });
  };

  if (cart.length === 0) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('checkout.title')} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="bag-handle-outline"
            title={t('checkout.empty')}
            subtitle={t('checkout.emptySub')}
            actionLabel={t('common.browseStore')}
            onAction={() => router.replace('/(tabs)/store')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SubHeader title={t('checkout.title')} />
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Stepper */}
          <View style={styles.stepperRow}>
            {STEP_KEYS.map((key, index) => {
              const done = index < step;
              const active = index === step;
              return (
                <React.Fragment key={key}>
                  <View style={styles.stepItem}>
                    <View
                      style={[
                        styles.stepCircle,
                        done && styles.stepCircleDone,
                        active && styles.stepCircleActive,
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                      ) : (
                        <Text style={[styles.stepNum, active && { color: '#FFFFFF' }]}>
                          {index + 1}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[styles.stepLabel, (active || done) && styles.stepLabelActive]}
                      numberOfLines={1}
                    >
                      {t(key)}
                    </Text>
                  </View>
                  {index < STEP_KEYS.length - 1 ? (
                    <View style={[styles.stepLine, done && { backgroundColor: colors.green }]} />
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>

          {/* Step 0 — Shipping */}
          {step === 0 ? (
            <Card style={styles.formCard}>
              <View style={styles.formHead}>
                <View style={styles.formHeadIcon}>
                  <Ionicons name="location-outline" size={17} color={colors.redBright} />
                </View>
                <Text style={styles.formTitle}>{t('checkout.shippingTitle')}</Text>
              </View>

              <View style={styles.fields}>
                <Field
                  label={t('checkout.fullName')}
                  value={shipping.name}
                  onChangeText={(text) => updateShipping('name', text)}
                  placeholder={t('checkout.fullNamePlaceholder')}
                  autoCapitalize="words"
                />
                <Field
                  label={t('checkout.street')}
                  value={shipping.address}
                  onChangeText={(text) => updateShipping('address', text)}
                  placeholder={t('checkout.streetPlaceholder')}
                  autoCapitalize="words"
                />
                <View style={styles.fieldRow}>
                  <Field
                    label={t('checkout.city')}
                    value={shipping.city}
                    onChangeText={(text) => updateShipping('city', text)}
                    placeholder={t('checkout.cityPlaceholder')}
                    autoCapitalize="words"
                    style={{ flex: 1 }}
                  />
                  <Field
                    label={t('checkout.zip')}
                    value={shipping.zip}
                    onChangeText={(text) => updateShipping('zip', text)}
                    placeholder={t('checkout.zipPlaceholder')}
                    keyboardType="number-pad"
                    style={{ flex: 1 }}
                  />
                </View>
                <Field
                  label={t('checkout.country')}
                  value={shipping.country}
                  onChangeText={(text) => updateShipping('country', text)}
                  placeholder={t('checkout.countryPlaceholder')}
                  autoCapitalize="words"
                />
              </View>

              {shippingError ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={14} color={colors.redBright} />
                  <Text style={styles.errorBannerText}>{shippingError}</Text>
                </View>
              ) : null}

              <Button
                label={t('checkout.next')}
                iconRight="chevron-forward"
                size="lg"
                fullWidth
                onPress={goToPayment}
                style={{ marginTop: 16 }}
              />
            </Card>
          ) : null}

          {/* Step 1 — Payment */}
          {step === 1 ? (
            <Card style={styles.formCard}>
              <View style={styles.formHead}>
                <View style={styles.formHeadIcon}>
                  <Ionicons name="card-outline" size={17} color={colors.redBright} />
                </View>
                <Text style={styles.formTitle}>{t('checkout.paymentTitle')}</Text>
              </View>

              <View style={styles.fields}>
                <Field
                  label={t('checkout.cardName')}
                  value={payment.cardName}
                  onChangeText={(text) => updatePayment('cardName', text)}
                  placeholder={t('checkout.cardNamePlaceholder')}
                  autoCapitalize="words"
                />
                <Field
                  label={t('checkout.cardNumber')}
                  value={payment.cardNumber}
                  onChangeText={handleCardNumber}
                  placeholder={t('checkout.cardNumberPlaceholder')}
                  keyboardType="number-pad"
                  maxLength={19}
                  right={<Ionicons name="card-outline" size={18} color={colors.textDim} />}
                />
                <View style={styles.fieldRow}>
                  <Field
                    label={t('checkout.expiry')}
                    value={payment.expiry}
                    onChangeText={handleExpiry}
                    placeholder={t('checkout.expiryPlaceholder')}
                    keyboardType="number-pad"
                    maxLength={5}
                    style={{ flex: 1 }}
                  />
                  <Field
                    label={t('checkout.cvv')}
                    value={payment.cvv}
                    onChangeText={handleCvv}
                    placeholder={t('checkout.cvvPlaceholder')}
                    keyboardType="number-pad"
                    secureTextEntry
                    maxLength={4}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>

              <View style={styles.demoNote}>
                <Ionicons name="shield-checkmark-outline" size={14} color={colors.goldBright} />
                <Text style={styles.demoNoteText}>{t('checkout.demoNote')}</Text>
              </View>

              {paymentError ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={14} color={colors.redBright} />
                  <Text style={styles.errorBannerText}>{paymentError}</Text>
                </View>
              ) : null}

              <View style={styles.btnRow}>
                <Button
                  label={t('checkout.back')}
                  icon="arrow-back-outline"
                  variant="secondary"
                  size="lg"
                  onPress={() => {
                    setPaymentError('');
                    setStep(0);
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  label={t('checkout.next')}
                  iconRight="chevron-forward"
                  size="lg"
                  onPress={goToReview}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          ) : null}

          {/* Step 2 — Review */}
          {step === 2 ? (
            <Card style={styles.formCard}>
              <View style={styles.formHead}>
                <View style={styles.formHeadIcon}>
                  <Ionicons name="receipt-outline" size={17} color={colors.redBright} />
                </View>
                <Text style={styles.formTitle}>{t('checkout.reviewTitle')}</Text>
              </View>

              <Text style={styles.reviewSection}>{t('checkout.items')}</Text>
              <View style={styles.reviewItems}>
                {cart.map((item) => (
                  <View key={`${item.id}__${item.size ?? ''}`} style={styles.reviewItem}>
                    <View style={styles.reviewImageWrap}>
                      <Image
                        source={getProductImage(item.id, item.image)}
                        style={styles.reviewImage}
                        contentFit="contain"
                        transition={150}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewItemName} numberOfLines={2}>
                        {item.name}
                      </Text>
                      <Text style={styles.reviewItemMeta}>
                        ×{item.quantity}
                        {item.size ? ` • ${item.size}` : ''}
                      </Text>
                    </View>
                    <Text style={styles.reviewItemPrice}>
                      {formatMoney(item.price * item.quantity)}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.reviewBlock}>
                <View style={styles.reviewBlockHead}>
                  <Ionicons name="location-outline" size={14} color={colors.goldBright} />
                  <Text style={styles.reviewBlockLabel}>{t('checkout.shipTo')}</Text>
                </View>
                <Text style={styles.reviewBlockValue}>{shipping.name}</Text>
                <Text style={styles.reviewBlockSub}>
                  {shipping.address}, {shipping.city} {shipping.zip}, {shipping.country}
                </Text>
              </View>

              <View style={styles.reviewBlock}>
                <View style={styles.reviewBlockHead}>
                  <Ionicons name="card-outline" size={14} color={colors.goldBright} />
                  <Text style={styles.reviewBlockLabel}>{t('checkout.paymentMethod')}</Text>
                </View>
                <Text style={styles.reviewBlockValue}>{payment.cardName}</Text>
                <Text style={styles.reviewBlockSub}>
                  {t('checkout.cardEnding', { last4: cardDigits.slice(-4) })}
                </Text>
              </View>

              <View style={styles.demoNote}>
                <Ionicons name="shield-checkmark-outline" size={14} color={colors.goldBright} />
                <Text style={styles.demoNoteText}>{t('checkout.demoNote')}</Text>
              </View>

              <View style={styles.btnRow}>
                <Button
                  label={t('checkout.back')}
                  icon="arrow-back-outline"
                  variant="secondary"
                  size="lg"
                  onPress={() => setStep(1)}
                  style={{ flex: 1 }}
                />
                <Button
                  label={t('checkout.placeOrder')}
                  icon="checkmark-circle-outline"
                  size="lg"
                  onPress={handlePlaceOrder}
                  style={{ flex: 1.2 }}
                />
              </View>
            </Card>
          ) : null}

          {/* Order Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{t('cart.title')}</Text>

            <View style={styles.summaryItems}>
              {cart.map((item) => (
                <View key={`${item.id}__${item.size ?? ''}`} style={styles.summaryItem}>
                  <View style={styles.summaryImageWrap}>
                    <Image
                      source={getProductImage(item.id, item.image)}
                      style={styles.summaryImage}
                      contentFit="contain"
                      transition={150}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.summaryItemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.summaryItemMeta}>
                      ×{item.quantity}
                      {item.size ? ` • ${item.size}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.summaryItemPrice}>
                    {formatMoney(item.price * item.quantity)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRows}>
              <ListRow
                label={t('cart.subtotal')}
                value={formatMoney(totalPrice)}
              />
              {hasDiscount ? (
                <ListRow
                  label={t('cart.discount')}
                  value={`-${formatMoney(discountAmount)}`}
                  valueColor="#4ADE80"
                />
              ) : null}
              <ListRow
                label={t('cart.shipping')}
                value={t('cart.free')}
                valueColor="#4ADE80"
              />
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('cart.total')}</Text>
              <Text style={styles.totalValue}>{formatMoney(finalTotal)}</Text>
            </View>
          </Card>

          {/* Promo */}
          <Card style={styles.promoCard}>
            <View style={styles.promoHead}>
              <Ionicons name="pricetag-outline" size={15} color={colors.goldBright} />
              <Text style={styles.promoTitle}>{t('cart.promoPlaceholder')}</Text>
            </View>

            {hasDiscount ? (
              <View style={styles.promoApplied}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.promoAppliedCode}>
                    {t('cart.promoApplied', { code: promoCode })}
                  </Text>
                  <Text style={styles.promoAppliedRate}>
                    {t('cart.promoRate', { rate: Math.round(discount * 100) })}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    tap('selection');
                    removePromo();
                    setPromoError('');
                  }}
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
                <Button label={t('cart.apply')} onPress={handleApplyPromo} style={styles.promoBtn} />
              </View>
            )}

            {promoError ? (
              <View style={styles.promoErrorRow}>
                <Ionicons name="alert-circle-outline" size={13} color={colors.redBright} />
                <Text style={styles.promoErrorText}>{promoError}</Text>
              </View>
            ) : null}

            {!hasDiscount ? (
              <Text style={styles.promoHint}>{t('cart.promoHint')}</Text>
            ) : null}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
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
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepCircleActive: {
    backgroundColor: colors.red,
    borderColor: colors.redBright,
  },
  stepCircleDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  stepNum: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  stepLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.textDim,
  },
  stepLabelActive: {
    color: colors.text,
  },
  stepLine: {
    flex: 1,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginHorizontal: 8,
  },
  formCard: {
    padding: 16,
  },
  formHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  formHeadIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  formTitle: {
    flex: 1,
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    letterSpacing: -0.3,
    color: colors.text,
  },
  fields: {
    gap: 13,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 10,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 13,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(230,57,70,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.24)',
  },
  errorBannerText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#FCA5A5',
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 14,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(212,175,55,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
  },
  demoNoteText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    lineHeight: 15,
    color: colors.goldBright,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  reviewSection: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 10,
  },
  reviewItems: {
    gap: 10,
    marginBottom: 14,
  },
  reviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewImageWrap: {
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
  reviewImage: {
    width: '100%',
    height: '100%',
  },
  reviewItemName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
  },
  reviewItemMeta: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  reviewItemPrice: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  reviewBlock: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    marginBottom: 9,
    gap: 3,
  },
  reviewBlockHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 3,
  },
  reviewBlockLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  reviewBlockValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  reviewBlockSub: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textMuted,
  },
  summaryCard: {
    marginTop: 16,
    padding: 16,
  },
  summaryTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
  summaryItems: {
    gap: 9,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  summaryImageWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    overflow: 'hidden',
  },
  summaryImage: {
    width: '100%',
    height: '100%',
  },
  summaryItemName: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.text,
  },
  summaryItemMeta: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.textDim,
    marginTop: 1,
  },
  summaryItemPrice: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.textSoft,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 12,
  },
  summaryRows: {
    gap: 8,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.text,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 23,
    letterSpacing: -0.4,
    color: colors.goldBright,
  },
  promoCard: {
    marginTop: 14,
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
  promoErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  promoErrorText: {
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: colors.redBright,
  },
  promoHint: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.textDim,
  },
});
