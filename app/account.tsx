import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, radii } from '../src/theme';
import { getProductImage } from '../src/assets';
import { useSettings } from '../src/context/SettingsContext';
import { useAuth } from '../src/context/AuthContext';
import { useStore, type Order, type OrderStatus } from '../src/context/StoreContext';
import { matches } from '../src/data/matches';
import { teams } from '../src/data/teams';
import { stadiums } from '../src/data/stadiums';
import { SubHeader } from '../src/components/SubHeader';
import { ProductCard } from '../src/components/ProductCard';
import {
  Button,
  Card,
  EmptyState,
  Field,
} from '../src/components/ui';
import {
  formatDate,
  formatDateTime,
  formatMatchDate,
  formatMatchTime,
  formatMoney,
} from '../src/lib/format';
import { ticketCategoryKey } from '../src/lib/tickets';
import { tap } from '../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type AuthMode = 'signin' | 'signup' | 'reset';
type AccountTab = 'info' | 'orders' | 'wishlist' | 'tickets';

const TABS: { id: AccountTab; labelKey: string; icon: IconName }[] = [
  { id: 'info', labelKey: 'account.tabInfo', icon: 'person-outline' },
  { id: 'orders', labelKey: 'account.tabOrders', icon: 'receipt-outline' },
  { id: 'wishlist', labelKey: 'account.tabWishlist', icon: 'heart-outline' },
  { id: 'tickets', labelKey: 'account.tabTickets', icon: 'ticket-outline' },
];

const ORDER_STATUS_META: Record<
  OrderStatus,
  { labelKey: string; color: string; icon: IconName }
> = {
  'Order Placed': {
    labelKey: 'order.statusPlaced',
    color: colors.redBright,
    icon: 'time-outline',
  },
  Processing: {
    labelKey: 'order.statusProcessing',
    color: colors.orange,
    icon: 'cube-outline',
  },
  Shipped: {
    labelKey: 'order.statusShipped',
    color: '#60A5FA',
    icon: 'car-outline',
  },
  Delivered: {
    labelKey: 'order.statusDelivered',
    color: '#4ADE80',
    icon: 'checkmark-circle-outline',
  },
};

function authErrorKey(code?: string): string {
  switch (code) {
    case 'invalidEmail':
      return 'account.invalidEmail';
    case 'passwordShort':
      return 'account.passwordShort';
    case 'passwordMismatch':
      return 'account.passwordMismatch';
    case 'emailInUse':
      return 'account.emailInUse';
    case 'resetError':
      return 'account.resetError';
    case 'invalidCredentials':
    default:
      return 'account.invalidCredentials';
  }
}

function normalizeTab(value?: string | string[]): AccountTab | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return TABS.some((tab) => tab.id === raw) ? (raw as AccountTab) : undefined;
}

export default function AccountScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { currentUser, signIn, signUp, resetPassword, signOut } = useAuth();
  const { orders, wishlist, tickets, cancelTicket } = useStore();
  const { width } = useWindowDimensions();

  const params = useLocalSearchParams<{ tab?: string | string[] }>();
  const tabParam = normalizeTab(params.tab);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [activeTab, setActiveTab] = useState<AccountTab>(tabParam ?? 'info');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    if (tabParam) setActiveTab(tabParam);
  }, [tabParam]);

  const cardWidth = (width - 32 - 12) / 2;

  const switchMode = (next: AuthMode) => {
    tap('selection');
    setMode(next);
    setError('');
    setResetDone(false);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  const handleSignIn = () => {
    if (!email.trim() || !password) {
      setError(t('account.invalidCredentials'));
      tap('warning');
      return;
    }
    const result = signIn(email, password);
    if (!result.ok) {
      setError(t(authErrorKey(result.error)));
      tap('warning');
      return;
    }
    setError('');
    setPassword('');
    setMode('signin');
    setActiveTab('info');
    tap('success');
  };

  const handleSignUp = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError(t('account.invalidEmail'));
      tap('warning');
      return;
    }
    const result = signUp(name, email, password, confirmPassword);
    if (!result.ok) {
      setError(t(authErrorKey(result.error)));
      tap('warning');
      return;
    }
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setMode('signin');
    setActiveTab('info');
    tap('success');
  };

  const handleReset = () => {
    if (!email.trim() || !password) {
      setError(t('account.resetError'));
      tap('warning');
      return;
    }
    const result = resetPassword(email, password);
    if (!result.ok) {
      setError(
        result.error === 'passwordShort'
          ? t('account.passwordShort')
          : t('account.resetError')
      );
      tap('warning');
      return;
    }
    setError('');
    setPassword('');
    setResetDone(true);
    tap('success');
  };

  const handleSignOut = () => {
    Alert.alert(t('account.signOut'), t('header.account'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.signOut'),
        style: 'destructive',
        onPress: () => {
          tap('warning');
          signOut();
          setActiveTab('info');
          setError('');
          setMode('signin');
        },
      },
    ]);
  };

  const handleCancelTicket = (id: string) => {
    Alert.alert(t('account.cancelTicket'), t('account.cancelTicketConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('account.cancelTicket'),
        style: 'destructive',
        onPress: () => {
          tap('warning');
          cancelTicket(id);
        },
      },
    ]);
  };

  const goToStore = () => {
    tap('light');
    router.replace('/(tabs)/store');
  };

  const goToMatches = () => {
    tap('light');
    router.push({ pathname: '/(tabs)/matches', params: { tab: 'tickets' } });
  };

  /* ---------------------------------------------------------------------- */
  /*  Signed-out: local auth forms                                          */
  /* ---------------------------------------------------------------------- */
  if (!currentUser) {
    const title =
      mode === 'signin'
        ? t('account.welcomeBack')
        : mode === 'signup'
        ? t('account.joinTitle')
        : t('account.resetTitle');
    const subtitle =
      mode === 'signin'
        ? t('account.welcomeSub')
        : mode === 'signup'
        ? t('account.joinSub')
        : t('account.resetSub');
    const icon: IconName =
      mode === 'signin'
        ? 'shield-checkmark-outline'
        : mode === 'signup'
        ? 'person-add-outline'
        : 'key-outline';

    return (
      <View style={styles.screen}>
        <SubHeader title={t('account.title')} />
        <KeyboardAvoidingView
          style={styles.screen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.authContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.authHero}>
              <View style={styles.authHeroIcon}>
                <Ionicons name={icon} size={28} color={colors.goldBright} />
              </View>
              <Text style={styles.authTitle}>{title}</Text>
              <Text style={styles.authSubtitle}>{subtitle}</Text>
            </View>

            <Card style={styles.authCard}>
              {mode === 'signup' ? (
                <Field
                  label={t('account.name')}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (error) setError('');
                  }}
                  placeholder={t('account.namePlaceholder')}
                  autoCapitalize="words"
                />
              ) : null}

              <Field
                label={t('account.email')}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError('');
                  if (resetDone) setResetDone(false);
                }}
                placeholder={t('account.emailPlaceholder')}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              {mode !== 'reset' ? (
                <Field
                  label={t('account.password')}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) setError('');
                  }}
                  placeholder={t('account.passwordPlaceholder')}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  right={
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={8}
                      accessibilityLabel={t('account.password')}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  }
                />
              ) : (
                <Field
                  label={t('account.newPassword')}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (error) setError('');
                  }}
                  placeholder={t('account.passwordPlaceholder')}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  right={
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={8}
                      accessibilityLabel={t('account.newPassword')}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  }
                />
              )}

              {mode === 'signup' ? (
                <Field
                  label={t('account.confirmPassword')}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (error) setError('');
                  }}
                  placeholder={t('account.confirmPasswordPlaceholder')}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
              ) : null}

              {mode === 'signin' ? (
                <Pressable
                  onPress={() => switchMode('reset')}
                  hitSlop={6}
                  style={({ pressed }) => [styles.forgotBtn, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.forgotText}>{t('account.forgot')}</Text>
                </Pressable>
              ) : null}

              {resetDone ? (
                <View style={styles.successBanner}>
                  <Ionicons name="checkmark-circle-outline" size={15} color="#4ADE80" />
                  <Text style={styles.successBannerText}>{t('account.resetSuccess')}</Text>
                </View>
              ) : null}

              {error ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={15} color={colors.redBright} />
                  <Text style={styles.errorBannerText}>{error}</Text>
                </View>
              ) : null}

              <Button
                label={
                  mode === 'signin'
                    ? t('account.signInButton')
                    : mode === 'signup'
                    ? t('account.signUpButton')
                    : t('account.resetButton')
                }
                icon={
                  mode === 'signin'
                    ? 'log-in-outline'
                    : mode === 'signup'
                    ? 'person-add-outline'
                    : 'key-outline'
                }
                size="lg"
                fullWidth
                onPress={
                  mode === 'signin'
                    ? handleSignIn
                    : mode === 'signup'
                    ? handleSignUp
                    : handleReset
                }
                style={{ marginTop: 16 }}
              />

              <View style={styles.switchRow}>
                {mode === 'signin' ? (
                  <>
                    <Text style={styles.switchText}>{t('account.signUp')}</Text>
                    <Pressable onPress={() => switchMode('signup')} hitSlop={8}>
                      <Text style={styles.switchLink}>{t('account.signUpButton')}</Text>
                    </Pressable>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <Text style={styles.switchText}>{t('account.signIn')}</Text>
                    <Pressable onPress={() => switchMode('signin')} hitSlop={8}>
                      <Text style={styles.switchLink}>{t('account.signInButton')}</Text>
                    </Pressable>
                  </>
                ) : (
                  <Pressable
                    onPress={() => switchMode('signin')}
                    hitSlop={8}
                    style={styles.backToSignIn}
                  >
                    <Ionicons name="arrow-back" size={13} color={colors.goldBright} />
                    <Text style={styles.switchLink}>{t('account.backToSignIn')}</Text>
                  </Pressable>
                )}
              </View>
            </Card>

            <View style={styles.localNote}>
              <Ionicons name="phone-portrait-outline" size={14} color={colors.textMuted} />
              <Text style={styles.localNoteText}>{t('account.localNote')}</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  /* ---------------------------------------------------------------------- */
  /*  Signed-in profile                                                     */
  /* ---------------------------------------------------------------------- */
  const displayName = currentUser.name || currentUser.email.split('@')[0] || 'Yalla Fan';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'Y';

  return (
    <View style={styles.screen}>
      <SubHeader title={t('account.title')} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile header */}
        <Card style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeLabel}>{t('account.welcomeBack')}</Text>
              <Text style={styles.profileName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {currentUser.email}
              </Text>
            </View>
            <Pressable
              onPress={handleSignOut}
              accessibilityLabel={t('account.signOut')}
              style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.75 }]}
            >
              <Ionicons name="log-out-outline" size={17} color={colors.redBright} />
            </Pressable>
          </View>
        </Card>

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
          style={styles.tabScroll}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => {
                  tap('selection');
                  setActiveTab(tab.id);
                }}
                style={({ pressed }) => [
                  styles.tabBtn,
                  active && styles.tabBtnActive,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={active ? '#FFFFFF' : colors.textMuted}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                  {t(tab.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Info tab */}
        {activeTab === 'info' ? (
          <View style={styles.tabBody}>
            <Card style={styles.infoCard}>
              <InfoRow
                icon="person-outline"
                label={t('account.name')}
                value={displayName}
              />
              <View style={styles.infoDivider} />
              <InfoRow
                icon="mail-outline"
                label={t('account.email')}
                value={currentUser.email}
              />
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={styles.infoLabelWrap}>
                  <Ionicons name="shield-checkmark-outline" size={15} color={colors.goldBright} />
                  <Text style={styles.infoLabel}>{t('account.accountType')}</Text>
                </View>
                <View style={styles.activeTypeRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.infoValue}>{t('account.localAccount')}</Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
              <InfoRow
                icon="calendar-outline"
                label={t('account.memberSince')}
                value={formatDate(currentUser.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
              />
            </Card>

            <View style={styles.statGrid}>
              <Pressable
                onPress={() => {
                  tap('selection');
                  setActiveTab('orders');
                }}
                style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="receipt-outline" size={18} color={colors.redBright} />
                <Text style={styles.statValue}>{orders.length}</Text>
                <Text style={styles.statLabel} numberOfLines={2}>
                  {t('account.totalOrders')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  tap('selection');
                  setActiveTab('wishlist');
                }}
                style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="heart-outline" size={18} color={colors.goldBright} />
                <Text style={[styles.statValue, { color: colors.goldBright }]}>
                  {wishlist.length}
                </Text>
                <Text style={styles.statLabel} numberOfLines={2}>
                  {t('account.wishlistItems')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  tap('selection');
                  setActiveTab('tickets');
                }}
                style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="ticket-outline" size={18} color="#60A5FA" />
                <Text style={[styles.statValue, { color: '#60A5FA' }]}>{tickets.length}</Text>
                <Text style={styles.statLabel} numberOfLines={2}>
                  {t('account.myTickets')}
                </Text>
              </Pressable>
            </View>

            <Button
              label={t('account.adminPortal')}
              icon="shield-checkmark-outline"
              iconRight="chevron-forward"
              variant="secondary"
              fullWidth
              onPress={() => {
                tap('light');
                router.push('/admin');
              }}
              style={{ marginTop: 14 }}
            />
            <Button
              label={t('account.signOut')}
              icon="log-out-outline"
              variant="ghost"
              fullWidth
              onPress={handleSignOut}
              style={{ marginTop: 4 }}
            />
            <View style={styles.localNote}>
              <Ionicons name="phone-portrait-outline" size={14} color={colors.textMuted} />
              <Text style={styles.localNoteText}>{t('account.localNote')}</Text>
            </View>
          </View>
        ) : null}

        {/* Orders tab */}
        {activeTab === 'orders' ? (
          <View style={styles.tabBody}>
            {orders.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title={t('account.noOrders')}
                subtitle={t('account.noOrdersSub')}
                actionLabel={t('common.browseStore')}
                onAction={goToStore}
              />
            ) : (
              orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onOpen={() => {
                    tap('light');
                    router.push({ pathname: '/order/[id]', params: { id: order.id } });
                  }}
                />
              ))
            )}
          </View>
        ) : null}

        {/* Wishlist tab */}
        {activeTab === 'wishlist' ? (
          <View style={styles.tabBody}>
            {wishlist.length === 0 ? (
              <EmptyState
                icon="heart-outline"
                title={t('account.noWishlist')}
                subtitle={t('account.noWishlistSub')}
                actionLabel={t('common.browseStore')}
                onAction={goToStore}
              />
            ) : (
              <View style={styles.wishlistGrid}>
                {wishlist.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    style={{ width: cardWidth, marginBottom: 12 }}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}

        {/* Tickets tab */}
        {activeTab === 'tickets' ? (
          <View style={styles.tabBody}>
            {tickets.length === 0 ? (
              <EmptyState
                icon="ticket-outline"
                title={t('account.noTickets')}
                subtitle={t('account.noTicketsSub')}
                actionLabel={t('account.exploreMatches')}
                onAction={goToMatches}
              />
            ) : (
              tickets.map((ticket) => {
                const match = matches.find((entry) => entry.id === ticket.matchId);
                const home = teams.find((team) => team.id === match?.homeTeamId);
                const away = teams.find((team) => team.id === match?.awayTeamId);
                const stadium = stadiums.find((entry) => entry.id === match?.stadiumId);
                const fixture = match
                  ? `${home?.nameKey ?? match.homeTeamId.toUpperCase()} vs ${
                      away?.nameKey ?? match.awayTeamId.toUpperCase()
                    }`
                  : ticket.matchId;
                return (
                  <Card key={ticket.id} style={styles.ticketCard}>
                    <View style={styles.ticketTopRow}>
                      <View style={styles.ticketRefPill}>
                        <Ionicons name="qr-code-outline" size={12} color={colors.goldBright} />
                        <Text style={styles.ticketRefText}>{ticket.id}</Text>
                      </View>
                      <View style={styles.ticketTotalPill}>
                        <Text style={styles.ticketTotalText}>
                          {formatMoney(ticket.total)}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.ticketFixture} numberOfLines={2}>
                      {fixture}
                    </Text>

                    {match ? (
                      <View style={styles.ticketMetaRow}>
                        <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
                        <Text style={styles.ticketMetaText} numberOfLines={1}>
                          {formatMatchDate(match.date)} • {formatMatchTime(match.date)}
                        </Text>
                      </View>
                    ) : null}

                    {stadium ? (
                      <View style={styles.ticketMetaRow}>
                        <Ionicons name="location-outline" size={12} color={colors.textMuted} />
                        <Text style={styles.ticketMetaText} numberOfLines={1}>
                          {stadium.name}
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.ticketDivider} />

                    <View style={styles.ticketGrid}>
                      <TicketFact
                        label={t('account.ticketCategory')}
                        value={t(ticketCategoryKey(ticket.category))}
                      />
                      <TicketFact
                        label={t('account.ticketQty')}
                        value={`× ${ticket.quantity}`}
                      />
                      <TicketFact
                        label={t('account.ticketTotal')}
                        value={formatMoney(ticket.total)}
                      />
                    </View>

                    <View style={styles.ticketFooter}>
                      <Text style={styles.ticketDate} numberOfLines={1}>
                        {t('account.ticketDate', { date: formatDateTime(ticket.bookedAt) })}
                      </Text>
                      <Pressable
                        onPress={() => handleCancelTicket(ticket.id)}
                        style={({ pressed }) => [
                          styles.cancelTicketBtn,
                          pressed && { opacity: 0.75 },
                        ]}
                      >
                        <Ionicons name="close-circle-outline" size={13} color={colors.redBright} />
                        <Text style={styles.cancelTicketText}>{t('account.cancelTicket')}</Text>
                      </Pressable>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLabelWrap}>
        <Ionicons name={icon} size={15} color={colors.goldBright} />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function OrderCard({ order, onOpen }: { order: Order; onOpen: () => void }) {
  const { t } = useSettings();
  const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META['Order Placed'];
  return (
    <Card onPress={onOpen} style={styles.orderCard}>
      <View style={styles.orderTopRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderId} numberOfLines={1}>
            #{order.id}
          </Text>
          <Text style={styles.orderDate}>
            {formatDate(order.placedAt, { month: 'short', day: 'numeric', year: 'numeric' })} •{' '}
            {t('admin.items', { n: order.items.reduce((sum, item) => sum + item.quantity, 0) })}
          </Text>
        </View>
        <View
          style={[
            styles.orderStatusPill,
            { backgroundColor: `${meta.color}18`, borderColor: `${meta.color}50` },
          ]}
        >
          <Ionicons name={meta.icon} size={11} color={meta.color} />
          <Text style={[styles.orderStatusText, { color: meta.color }]}>
            {t(meta.labelKey)}
          </Text>
        </View>
      </View>

      <View style={styles.orderBottomRow}>
        <View style={styles.orderThumbs}>
          {order.items.slice(0, 4).map((item, index) => (
            <View
              key={`${item.id}__${item.size ?? ''}`}
              style={[styles.orderThumb, index > 0 && { marginLeft: -9 }]}
            >
              <Image
                source={getProductImage(item.id, item.image)}
                style={styles.orderThumbImage}
                contentFit="contain"
                transition={120}
              />
            </View>
          ))}
          {order.items.length > 4 ? (
            <View style={[styles.orderThumb, styles.orderThumbMore, { marginLeft: -9 }]}>
              <Text style={styles.orderThumbMoreText}>+{order.items.length - 4}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.orderRight}>
          <Text style={styles.orderTotal}>{formatMoney(order.total)}</Text>
          <View style={styles.orderViewRow}>
            <Text style={styles.orderViewText}>{t('account.viewOrder')}</Text>
            <Ionicons name="chevron-forward" size={13} color={colors.redBright} />
          </View>
        </View>
      </View>
    </Card>
  );
}

function TicketFact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.ticketFact}>
      <Text style={styles.ticketFactLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.ticketFactValue} numberOfLines={2}>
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
    paddingTop: 14,
    paddingBottom: 44,
  },
  /* Auth */
  authContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 44,
  },
  authHero: {
    alignItems: 'center',
    marginBottom: 18,
  },
  authHeroIcon: {
    width: 70,
    height: 70,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    marginBottom: 14,
  },
  authTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: colors.text,
    textAlign: 'center',
  },
  authSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 7,
    maxWidth: 310,
  },
  authCard: {
    padding: 18,
    gap: 13,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: -4,
  },
  forgotText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.goldBright,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.24)',
  },
  successBannerText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    lineHeight: 16,
    color: '#86EFAC',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 2,
  },
  switchText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  switchLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.goldBright,
  },
  backToSignIn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  localNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 12,
  },
  localNoteText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.textDim,
    textAlign: 'center',
  },
  /* Profile */
  profileCard: {
    padding: 15,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
  },
  avatarText: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: '#FFFFFF',
  },
  welcomeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.goldBright,
    marginBottom: 2,
  },
  profileName: {
    fontFamily: fonts.display,
    fontSize: 19,
    letterSpacing: -0.3,
    color: colors.text,
  },
  profileEmail: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  tabScroll: {
    marginTop: 14,
  },
  tabRow: {
    gap: 8,
    paddingVertical: 2,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtnActive: {
    backgroundColor: colors.red,
    borderColor: colors.redBright,
  },
  tabText: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontFamily: fonts.bodyBold,
  },
  tabBody: {
    marginTop: 14,
    gap: 12,
  },
  infoCard: {
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
  },
  infoLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
    maxWidth: '48%',
  },
  infoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textMuted,
    flexShrink: 1,
  },
  infoValue: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: 12.5,
    color: colors.text,
    textAlign: 'right',
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  activeTypeRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.5,
    color: colors.redBright,
  },
  statLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  /* Orders */
  orderCard: {
    padding: 14,
    gap: 12,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  orderId: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    letterSpacing: 0.3,
    color: colors.text,
  },
  orderDate: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 3,
  },
  orderStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
    flexShrink: 0,
  },
  orderStatusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  orderBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  orderThumbs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderThumb: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D1017',
    borderWidth: 1.5,
    borderColor: colors.card,
    padding: 5,
    overflow: 'hidden',
  },
  orderThumbImage: {
    width: '100%',
    height: '100%',
  },
  orderThumbMore: {
    backgroundColor: colors.cardHi,
  },
  orderThumbMoreText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.textMuted,
  },
  orderRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  orderTotal: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.goldBright,
  },
  orderViewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  orderViewText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 0.5,
    color: colors.textMuted,
  },
  /* Wishlist */
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  /* Tickets */
  ticketCard: {
    padding: 14,
    gap: 7,
  },
  ticketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  ticketRefPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.24)',
  },
  ticketRefText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.goldBright,
  },
  ticketTotalPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(230,57,70,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.24)',
  },
  ticketTotalText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.redBright,
  },
  ticketFixture: {
    fontFamily: fonts.displaySemi,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: colors.text,
    marginTop: 2,
  },
  ticketMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ticketMetaText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
  },
  ticketDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 6,
  },
  ticketGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  ticketFact: {
    flex: 1,
    padding: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    gap: 3,
  },
  ticketFactLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textDim,
  },
  ticketFactValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    lineHeight: 15,
    color: colors.text,
  },
  ticketFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  ticketDate: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.textDim,
  },
  cancelTicketBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.2)',
  },
  cancelTicketText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.redBright,
  },
});
