import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, radii } from '../src/theme';
import { getProductImage } from '../src/assets';
import { useSettings } from '../src/context/SettingsContext';
import { useAuth } from '../src/context/AuthContext';
import { useStore, type OrderStatus } from '../src/context/StoreContext';
import { products } from '../src/data/products';
import { SubHeader } from '../src/components/SubHeader';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Field,
  SearchInput,
} from '../src/components/ui';
import { formatDate, formatMoney, formatNumber } from '../src/lib/format';
import { tap } from '../src/lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type AdminTab = 'overview' | 'orders' | 'products' | 'users';

const ADMIN_KEY = 'yalla30_admin';

const TABS: { id: AdminTab; labelKey: string; icon: IconName }[] = [
  { id: 'overview', labelKey: 'admin.tabOverview', icon: 'grid-outline' },
  { id: 'orders', labelKey: 'admin.tabOrders', icon: 'receipt-outline' },
  { id: 'products', labelKey: 'admin.tabProducts', icon: 'cube-outline' },
  { id: 'users', labelKey: 'admin.tabUsers', icon: 'people-outline' },
];

const STATUS_META: Record<
  OrderStatus,
  { labelKey: string; color: string; bg: string; border: string; icon: IconName }
> = {
  'Order Placed': {
    labelKey: 'order.statusPlaced',
    color: '#FCA5A5',
    bg: 'rgba(230,57,70,0.12)',
    border: 'rgba(230,57,70,0.3)',
    icon: 'time-outline',
  },
  Processing: {
    labelKey: 'order.statusProcessing',
    color: '#FDBA74',
    bg: 'rgba(249,115,22,0.12)',
    border: 'rgba(249,115,22,0.3)',
    icon: 'cube-outline',
  },
  Shipped: {
    labelKey: 'order.statusShipped',
    color: '#93C5FD',
    bg: 'rgba(59,130,246,0.12)',
    border: 'rgba(59,130,246,0.3)',
    icon: 'car-outline',
  },
  Delivered: {
    labelKey: 'order.statusDelivered',
    color: '#86EFAC',
    bg: 'rgba(34,197,94,0.12)',
    border: 'rgba(34,197,94,0.3)',
    icon: 'checkmark-circle-outline',
  },
};

const STATUSES: OrderStatus[] = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];

export default function AdminScreen() {
  const router = useRouter();
  const { t } = useSettings();
  const { users } = useAuth();
  const { orders, updateOrderStatus } = useStore();

  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');

  // Login form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(ADMIN_KEY)
      .then((value) => {
        if (!mounted) return;
        setAuthed(value === 'true');
        setChecking(false);
      })
      .catch(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== 'all' && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.shippingAddress.name.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
    );
  }, [productSearch]);

  const topProducts = useMemo(() => {
    const soldById = new Map<string, number>();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        soldById.set(item.id, (soldById.get(item.id) ?? 0) + item.quantity);
      });
    });
    return products
      .map((product) => ({ product, sold: soldById.get(product.id) ?? 0 }))
      .filter((entry) => entry.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);
  }, [orders]);

  const revenue = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0),
    [orders]
  );

  const login = () => {
    if (username.trim().toLowerCase() === 'admin' && password === 'admin') {
      setLoginError('');
      setUsername('');
      setPassword('');
      setAuthed(true);
      tap('success');
      AsyncStorage.setItem(ADMIN_KEY, 'true').catch(() => {});
    } else {
      setLoginError(t('admin.invalid'));
      tap('warning');
    }
  };

  const exitAdmin = () => {
    tap('warning');
    setAuthed(false);
    setTab('overview');
    AsyncStorage.removeItem(ADMIN_KEY).catch(() => {});
  };

  if (checking) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('admin.title')} />
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.goldBright} />
        </View>
      </View>
    );
  }

  /* ---------------------------------------------------------------------- */
  /*  Admin login                                                           */
  /* ---------------------------------------------------------------------- */
  if (!authed) {
    return (
      <View style={styles.screen}>
        <SubHeader title={t('admin.title')} />
        <KeyboardAvoidingView
          style={styles.screen}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.loginContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.loginHero}>
              <View style={styles.loginIcon}>
                <Ionicons name="lock-closed-outline" size={30} color={colors.goldBright} />
              </View>
              <Text style={styles.loginTitle}>{t('admin.title')}</Text>
              <Text style={styles.loginSub}>{t('admin.subtitle')}</Text>
            </View>

            <Card style={styles.loginCard}>
              <Field
                label={t('admin.username')}
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  if (loginError) setLoginError('');
                }}
                placeholder="admin"
                autoCapitalize="none"
                right={<Ionicons name="person-outline" size={18} color={colors.textDim} />}
              />
              <Field
                label={t('admin.password')}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (loginError) setLoginError('');
                }}
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={login}
                right={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={8}
                    accessibilityLabel={t('admin.password')}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={colors.textMuted}
                    />
                  </Pressable>
                }
              />

              {loginError ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={15} color={colors.redBright} />
                  <Text style={styles.errorBannerText}>{loginError}</Text>
                </View>
              ) : null}

              <Button
                label={t('admin.access')}
                icon="log-in-outline"
                size="lg"
                fullWidth
                onPress={login}
                style={{ marginTop: 16 }}
              />

              <View style={styles.demoHint}>
                <Ionicons name="information-circle-outline" size={13} color={colors.textMuted} />
                <Text style={styles.demoHintText}>{t('admin.demoHint')}</Text>
              </View>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  /* ---------------------------------------------------------------------- */
  /*  Admin panel                                                           */
  /* ---------------------------------------------------------------------- */
  const stats: { labelKey: string; value: string; icon: IconName; color: string }[] = [
    {
      labelKey: 'admin.revenue',
      value: formatMoney(revenue),
      icon: 'cash-outline',
      color: '#4ADE80',
    },
    {
      labelKey: 'admin.orders',
      value: formatNumber(orders.length),
      icon: 'receipt-outline',
      color: '#60A5FA',
    },
    {
      labelKey: 'admin.products',
      value: formatNumber(products.length),
      icon: 'cube-outline',
      color: colors.goldBright,
    },
    {
      labelKey: 'admin.users',
      value: formatNumber(users.length),
      icon: 'people-outline',
      color: '#C084FC',
    },
  ];

  const maxSold = topProducts[0]?.sold ?? 1;

  return (
    <View style={styles.screen}>
      <SubHeader
        title={t('admin.title')}
        right={
          <Pressable
            onPress={exitAdmin}
            accessibilityLabel={t('admin.signOut')}
            hitSlop={6}
            style={({ pressed }) => [styles.exitBtn, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.redBright} />
          </Pressable>
        }
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
          style={styles.tabScroll}
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  tap('selection');
                  setTab(item.id);
                }}
                style={({ pressed }) => [
                  styles.tabBtn,
                  active && styles.tabBtnActive,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={14}
                  color={active ? '#FFFFFF' : colors.textMuted}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t(item.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Overview */}
        {tab === 'overview' ? (
          <View style={styles.tabBody}>
            <View style={styles.pageHead}>
              <Text style={styles.pageTitle}>{t('admin.dashboard')}</Text>
              <Text style={styles.pageSub}>{t('admin.dashboardSub')}</Text>
            </View>

            <View style={styles.statGrid}>
              {stats.map((stat) => (
                <View key={stat.labelKey} style={styles.statCard}>
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: `${stat.color}18`, borderColor: `${stat.color}32` },
                    ]}
                  >
                    <Ionicons name={stat.icon} size={17} color={stat.color} />
                  </View>
                  <Text style={styles.statValue} numberOfLines={1}>
                    {stat.value}
                  </Text>
                  <Text style={styles.statLabel} numberOfLines={1}>
                    {t(stat.labelKey)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Recent orders */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{t('admin.recentOrders')}</Text>
              <Pressable
                onPress={() => {
                  tap('selection');
                  setTab('orders');
                }}
                hitSlop={6}
                style={({ pressed }) => [styles.viewAllBtn, pressed && { opacity: 0.7 }]}
              >
                <Text style={styles.viewAllText}>{t('admin.viewAll')}</Text>
                <Ionicons name="chevron-forward" size={13} color={colors.redBright} />
              </Pressable>
            </View>

            {orders.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="receipt-outline" size={28} color={colors.textDim} />
                <Text style={styles.emptyTitle}>{t('admin.noOrders')}</Text>
                <Text style={styles.emptySub}>{t('admin.noOrdersSub')}</Text>
              </Card>
            ) : (
              <View style={styles.recentList}>
                {orders.slice(0, 4).map((order) => {
                  const meta = STATUS_META[order.status] ?? STATUS_META['Order Placed'];
                  return (
                    <Card
                      key={order.id}
                      style={styles.recentCard}
                      onPress={() => {
                        tap('light');
                        router.push({ pathname: '/order/[id]', params: { id: order.id } });
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.recentId} numberOfLines={1}>
                          #{order.id}
                        </Text>
                        <Text style={styles.recentCustomer} numberOfLines={1}>
                          {order.shippingAddress.name} •{' '}
                          {formatDate(order.placedAt, { month: 'short', day: 'numeric' })}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Text style={styles.recentTotal}>{formatMoney(order.total)}</Text>
                        <View
                          style={[
                            styles.statusMiniPill,
                            { backgroundColor: meta.bg, borderColor: meta.border },
                          ]}
                        >
                          <Text style={[styles.statusMiniText, { color: meta.color }]}>
                            {t(meta.labelKey)}
                          </Text>
                        </View>
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}

            {/* Top products */}
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{t('admin.topProducts')}</Text>
            </View>

            {topProducts.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="cube-outline" size={28} color={colors.textDim} />
                <Text style={styles.emptyTitle}>{t('admin.noOrders')}</Text>
                <Text style={styles.emptySub}>{t('admin.productsSub')}</Text>
              </Card>
            ) : (
              <Card style={styles.topCard}>
                {topProducts.map((entry, index) => (
                  <View
                    key={entry.product.id}
                    style={[
                      styles.topRow,
                      index < topProducts.length - 1 && styles.topRowBorder,
                    ]}
                  >
                    <View style={styles.topRank}>
                      <Text style={styles.topRankText}>{index + 1}</Text>
                    </View>
                    <View style={styles.topImageWrap}>
                      <Image
                        source={getProductImage(entry.product.id, entry.product.image)}
                        style={styles.topImage}
                        contentFit="contain"
                        transition={120}
                      />
                    </View>
                    <View style={{ flex: 1, gap: 5 }}>
                      <Text style={styles.topName} numberOfLines={1}>
                        {entry.product.name}
                      </Text>
                      <View style={styles.topTrack}>
                        <View
                          style={[
                            styles.topFill,
                            { width: `${Math.max(8, (entry.sold / maxSold) * 100)}%` },
                          ]}
                        />
                      </View>
                    </View>
                    <View style={styles.topSoldWrap}>
                      <Text style={styles.topSold}>{entry.sold}</Text>
                      <Text style={styles.topSoldLabel} numberOfLines={1}>
                        {t('admin.items', { n: entry.sold })}
                      </Text>
                    </View>
                  </View>
                ))}
              </Card>
            )}
          </View>
        ) : null}

        {/* Orders management */}
        {tab === 'orders' ? (
          <View style={styles.tabBody}>
            <View style={styles.pageHead}>
              <Text style={styles.pageTitle}>{t('admin.ordersTitle')}</Text>
              <Text style={styles.pageSub}>{t('admin.ordersSub')}</Text>
            </View>

            <SearchInput
              value={orderSearch}
              onChangeText={setOrderSearch}
              placeholder={t('admin.searchOrders')}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
              style={{ marginHorizontal: -16 }}
            >
              <Chip
                label={t('admin.filterAll')}
                active={orderFilter === 'all'}
                onPress={() => setOrderFilter('all')}
              />
              {STATUSES.map((status) => (
                <Chip
                  key={status}
                  label={t(STATUS_META[status].labelKey)}
                  active={orderFilter === status}
                  onPress={() => setOrderFilter(status)}
                />
              ))}
            </ScrollView>

            {filteredOrders.length === 0 ? (
              <EmptyState
                icon="receipt-outline"
                title={t('admin.noOrders')}
                subtitle={orders.length === 0 ? t('admin.noOrdersSub') : t('admin.ordersSub')}
              />
            ) : (
              filteredOrders.map((order) => {
                const meta = STATUS_META[order.status] ?? STATUS_META['Order Placed'];
                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <Card key={order.id} style={styles.orderCard}>
                    <View style={styles.orderHead}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.orderId} numberOfLines={1}>
                          #{order.id}
                        </Text>
                        <Text style={styles.orderDate}>
                          {formatDate(order.placedAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: meta.bg, borderColor: meta.border },
                        ]}
                      >
                        <Ionicons name={meta.icon} size={11} color={meta.color} />
                        <Text style={[styles.statusText, { color: meta.color }]}>
                          {t(meta.labelKey)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.orderInfoGrid}>
                      <View style={styles.orderInfoCell}>
                        <Text style={styles.orderInfoLabel}>{t('admin.customer')}</Text>
                        <Text style={styles.orderInfoValue} numberOfLines={1}>
                          {order.shippingAddress.name}
                        </Text>
                      </View>
                      <View style={styles.orderInfoCell}>
                        <Text style={styles.orderInfoLabel}>{t('admin.total')}</Text>
                        <Text style={[styles.orderInfoValue, { color: colors.goldBright }]}>
                          {formatMoney(order.total)}
                        </Text>
                      </View>
                      <View style={styles.orderInfoCell}>
                        <Text style={styles.orderInfoLabel}>{t('admin.items', { n: itemCount })}</Text>
                        <Text style={styles.orderInfoValue} numberOfLines={1}>
                          {order.shippingAddress.city}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.orderDivider} />

                    <Text style={styles.updateLabel}>{t('admin.updateStatus')}</Text>
                    <View style={styles.statusOptions}>
                      {STATUSES.map((status) => {
                        const active = order.status === status;
                        const statusMeta = STATUS_META[status];
                        return (
                          <Pressable
                            key={status}
                            onPress={() => {
                              if (active) return;
                              tap('success');
                              updateOrderStatus(order.id, status);
                            }}
                            style={({ pressed }) => [
                              styles.statusOption,
                              active && {
                                backgroundColor: statusMeta.bg,
                                borderColor: statusMeta.border,
                              },
                              pressed && { opacity: 0.8 },
                            ]}
                          >
                            <View
                              style={[
                                styles.statusDot,
                                { backgroundColor: active ? statusMeta.color : colors.textDim },
                              ]}
                            />
                            <Text
                              style={[
                                styles.statusOptionText,
                                active && { color: statusMeta.color },
                              ]}
                              numberOfLines={1}
                            >
                              {t(statusMeta.labelKey)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Pressable
                      onPress={() => {
                        tap('light');
                        router.push({ pathname: '/order/[id]', params: { id: order.id } });
                      }}
                      style={({ pressed }) => [styles.detailsLink, pressed && { opacity: 0.7 }]}
                    >
                      <Text style={styles.detailsLinkText}>{t('account.viewOrder')}</Text>
                      <Ionicons name="chevron-forward" size={13} color={colors.redBright} />
                    </Pressable>
                  </Card>
                );
              })
            )}
          </View>
        ) : null}

        {/* Products catalog */}
        {tab === 'products' ? (
          <View style={styles.tabBody}>
            <View style={styles.pageHead}>
              <Text style={styles.pageTitle}>{t('admin.productsTitle')}</Text>
              <Text style={styles.pageSub}>{t('admin.productsSub')}</Text>
            </View>

            <SearchInput
              value={productSearch}
              onChangeText={setProductSearch}
              placeholder={t('admin.searchProducts')}
            />

            <View style={styles.readonlyNote}>
              <Ionicons name="lock-closed-outline" size={12} color={colors.textMuted} />
              <Text style={styles.readonlyText}>{t('admin.readonlyNote')}</Text>
            </View>

            {filteredProducts.length === 0 ? (
              <EmptyState
                icon="cube-outline"
                title={t('admin.noProducts')}
                subtitle={t('admin.noProductsSub')}
              />
            ) : (
              filteredProducts.map((product) => {
                const lowStock = product.stock < 20;
                return (
                  <Card key={product.id} style={styles.productCard}>
                    <View style={styles.productImageWrap}>
                      <Image
                        source={getProductImage(product.id, product.image)}
                        style={styles.productImage}
                        contentFit="contain"
                        transition={120}
                      />
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <View style={styles.productMetaRow}>
                        <View style={styles.categoryPill}>
                          <Text style={styles.categoryPillText}>{product.category}</Text>
                        </View>
                        <View style={styles.ratingPill}>
                          <Ionicons name="star" size={10} color={colors.goldBright} />
                          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
                        </View>
                      </View>
                      <View style={styles.productBottomRow}>
                        <Text style={styles.productPrice}>{formatMoney(product.price)}</Text>
                        <View
                          style={[
                            styles.stockPill,
                            lowStock
                              ? { backgroundColor: 'rgba(249,115,22,0.11)', borderColor: 'rgba(249,115,22,0.28)' }
                              : { backgroundColor: 'rgba(34,197,94,0.09)', borderColor: 'rgba(34,197,94,0.22)' },
                          ]}
                        >
                          <Text
                            style={[
                              styles.stockText,
                              { color: lowStock ? '#FB923C' : '#86EFAC' },
                            ]}
                          >
                            {lowStock
                              ? t('store.onlyLeft', { n: product.stock })
                              : `${formatNumber(product.stock)} ${t('store.inStock')}`}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        ) : null}

        {/* Users */}
        {tab === 'users' ? (
          <View style={styles.tabBody}>
            <View style={styles.pageHead}>
              <Text style={styles.pageTitle}>{t('admin.usersTitle')}</Text>
              <Text style={styles.pageSub}>{t('admin.usersSub')}</Text>
            </View>

            {users.length === 0 ? (
              <EmptyState
                icon="people-outline"
                title={t('admin.noUsers')}
                subtitle={t('admin.noUsersSub')}
              />
            ) : (
              users.map((user) => {
                const displayName = user.name || user.email.split('@')[0];
                const initial = displayName.trim().charAt(0).toUpperCase() || 'U';
                return (
                  <Card key={user.id} style={styles.userCard}>
                    <View style={styles.userAvatar}>
                      <Text style={styles.userAvatarText}>{initial}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName} numberOfLines={1}>
                        {displayName}
                      </Text>
                      <Text style={styles.userEmail} numberOfLines={1}>
                        {user.email}
                      </Text>
                      <Text style={styles.userMeta}>
                        {t('admin.date')} •{' '}
                        {formatDate(user.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Text>
                    </View>
                    <View style={styles.userBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#4ADE80" />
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 44,
  },
  loginContent: {
    paddingHorizontal: 16,
    paddingTop: 26,
    paddingBottom: 44,
  },
  loginHero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  loginIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
    marginBottom: 14,
  },
  loginTitle: {
    fontFamily: fonts.display,
    fontSize: 27,
    letterSpacing: -0.6,
    color: colors.text,
    textAlign: 'center',
  },
  loginSub: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 300,
  },
  loginCard: {
    padding: 18,
    gap: 13,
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
    color: '#FCA5A5',
  },
  demoHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 2,
  },
  demoHintText: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textDim,
  },
  exitBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  tabScroll: {
    marginBottom: 14,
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
    gap: 12,
  },
  pageHead: {
    marginBottom: 2,
  },
  pageTitle: {
    fontFamily: fonts.display,
    fontSize: 23,
    letterSpacing: -0.5,
    color: colors.text,
  },
  pageSub: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.textMuted,
    marginTop: 4,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '47%',
    flexGrow: 1,
    flexBasis: '45%',
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: 21,
    letterSpacing: -0.5,
    color: colors.text,
  },
  statLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 10,
    color: colors.textMuted,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: -2,
  },
  sectionTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 16.5,
    letterSpacing: -0.3,
    color: colors.text,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  viewAllText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.redBright,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 6,
  },
  emptyTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.text,
    marginTop: 4,
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.textMuted,
    textAlign: 'center',
  },
  recentList: {
    gap: 8,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
  },
  recentId: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.text,
  },
  recentCustomer: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 3,
  },
  recentTotal: {
    fontFamily: fonts.displaySemi,
    fontSize: 14,
    color: colors.goldBright,
  },
  statusMiniPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  statusMiniText: {
    fontFamily: fonts.bodyBold,
    fontSize: 7.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  topCard: {
    paddingHorizontal: 13,
    paddingVertical: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  topRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  topRank: {
    width: 22,
    height: 22,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
  },
  topRankText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.goldBright,
  },
  topImageWrap: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    overflow: 'hidden',
  },
  topImage: {
    width: '100%',
    height: '100%',
  },
  topName: {
    fontFamily: fonts.bodySemi,
    fontSize: 11.5,
    color: colors.text,
  },
  topTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  topFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.goldBright,
  },
  topSoldWrap: {
    alignItems: 'flex-end',
    minWidth: 46,
  },
  topSold: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.text,
  },
  topSoldLabel: {
    fontFamily: fonts.body,
    fontSize: 8.5,
    color: colors.textDim,
  },
  filterRow: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  orderCard: {
    padding: 14,
    gap: 11,
  },
  orderHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  orderId: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
  },
  orderDate: {
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
    flexShrink: 0,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  orderInfoGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  orderInfoCell: {
    flex: 1,
    padding: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    gap: 3,
  },
  orderInfoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 7.5,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textDim,
  },
  orderInfoValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.text,
  },
  orderDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  updateLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusOptionText: {
    fontFamily: fonts.bodySemi,
    fontSize: 10,
    color: colors.textMuted,
  },
  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 2,
    paddingVertical: 2,
  },
  detailsLinkText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    color: colors.redBright,
  },
  readonlyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  readonlyText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10.5,
    color: colors.textMuted,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
  },
  productImageWrap: {
    width: 66,
    height: 66,
    borderRadius: radii.md,
    backgroundColor: '#0D1017',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productName: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    lineHeight: 16,
    color: colors.text,
  },
  productMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: 'rgba(193,39,45,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.28)',
  },
  categoryPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 7.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#FCA5A5',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.goldBright,
  },
  productBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 1,
  },
  productPrice: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.goldBright,
  },
  stockPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  stockText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.24)',
  },
  userAvatarText: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.goldBright,
  },
  userName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  userEmail: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  userMeta: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    color: colors.textDim,
    marginTop: 3,
  },
  userBadge: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
  },
});
