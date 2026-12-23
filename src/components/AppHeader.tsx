import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, fonts, radii } from '../theme';
import { logo } from '../assets';
import { useSettings } from '../context/SettingsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, type LanguageCode } from '../i18n';
import {
  CURRENCIES,
  CURRENCY_SYMBOLS,
  CurrencyCode,
  fetchRates,
  offlineRates,
} from '../lib/currency';
import { ModalSheet } from './ModalSheet';
import { tap } from '../lib/haptics';

export function AppHeader() {
  const router = useRouter();
  const { t, language } = useSettings();
  const { totalItems } = useStore();
  const { currentUser } = useAuth();
  const [langOpen, setLangOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  return (
    <>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              tap('light');
              router.navigate('/(tabs)');
            }}
            style={({ pressed }) => [styles.brand, pressed && { opacity: 0.8 }]}
          >
            <Image source={logo} style={styles.logo} contentFit="contain" />
            <View>
              <Text style={styles.brandText}>
                YALLA <Text style={{ color: colors.goldBright }}>30</Text>
              </Text>
              <Text style={styles.brandSub}>MOROCCO 2030</Text>
            </View>
          </Pressable>

          <View style={styles.actions}>
            <Pressable
              accessibilityLabel={t('header.language')}
              onPress={() => {
                tap('light');
                setLangOpen(true);
              }}
              style={({ pressed }) => [styles.langBtn, pressed && styles.pressed]}
            >
              <Ionicons name="globe-outline" size={14} color={colors.textSoft} />
              <Text style={styles.langCode}>{language.toUpperCase()}</Text>
            </Pressable>

            <Pressable
              accessibilityLabel={t('header.currency')}
              onPress={() => {
                tap('light');
                setCurrencyOpen(true);
              }}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="wallet-outline" size={17} color={colors.textSoft} />
            </Pressable>

            <Pressable
              accessibilityLabel={t('header.cart')}
              onPress={() => {
                tap('light');
                router.push('/cart');
              }}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="bag-handle-outline" size={17} color={colors.textSoft} />
              {totalItems > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{totalItems > 99 ? '99+' : totalItems}</Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              accessibilityLabel={t('header.account')}
              onPress={() => {
                tap('light');
                router.push('/account');
              }}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="person-outline" size={17} color={colors.textSoft} />
              {currentUser ? <View style={styles.onlineDot} /> : null}
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      <LanguageModal visible={langOpen} onClose={() => setLangOpen(false)} />
      <CurrencyModal visible={currencyOpen} onClose={() => setCurrencyOpen(false)} />
    </>
  );
}

export function LanguageModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, language, setLanguage } = useSettings();

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={t('language.title')}
      subtitle={t('language.subtitle')}
      icon="language-outline"
    >
      <View style={styles.langGrid}>
        {LANGUAGES.map((item) => {
          const active = item.code === language;
          return (
            <Pressable
              key={item.code}
              onPress={() => {
                tap('selection');
                setLanguage(item.code as LanguageCode);
                onClose();
              }}
              style={({ pressed }) => [
                styles.langItem,
                active && styles.langItemActive,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.langFlag}>{item.flag}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.langLabel, active && { color: colors.text }]} numberOfLines={1}>
                  {item.label}
                </Text>
                <Text style={styles.langEnglish} numberOfLines={1}>
                  {item.english}
                </Text>
              </View>
              {active ? (
                <Ionicons name="checkmark-circle" size={18} color={colors.redBright} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </ModalSheet>
  );
}

export function CurrencyModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useSettings();
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState<CurrencyCode>('USD');
  const [to, setTo] = useState<CurrencyCode>('MAD');
  const [rates, setRates] = useState<Record<string, number>>(() => offlineRates('USD'));
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setLoading(true);
    setRates(offlineRates(from));
    fetchRates(from)
      .then((res) => {
        if (cancelled) return;
        setRates(res.rates);
        setLive(res.live);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, from]);

  const parsed = parseFloat(amount.replace(',', '.'));
  const effectiveRate = rates[to] ?? offlineRates(from)[to];
  const result = useMemo(() => {
    if (!Number.isFinite(parsed) || !Number.isFinite(effectiveRate)) return null;
    return parsed * effectiveRate;
  }, [parsed, effectiveRate]);

  const swap = () => {
    tap('selection');
    setFrom(to);
    setTo(from);
  };

  const onPickAmount = (value: string) => {
    setAmount(value.replace(/[^0-9.,]/g, ''));
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={t('currency.title')}
      icon="wallet-outline"
    >
      <Text style={styles.currencyLabel}>{t('currency.amount')}</Text>
      <TextInput
        value={amount}
        onChangeText={onPickAmount}
        keyboardType="decimal-pad"
        placeholder="100"
        placeholderTextColor={colors.textDim}
        selectionColor={colors.redBright}
        style={styles.amountInput}
      />

      <View style={styles.fromToRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.currencyLabel}>{t('currency.from')}</Text>
          <View style={styles.codePill}>
            <Text style={styles.codePillText}>{from}</Text>
            <Text style={styles.codePillSymbol}>{CURRENCY_SYMBOLS[from]}</Text>
          </View>
        </View>
        <Pressable
          accessibilityLabel={t('currency.swap')}
          onPress={swap}
          style={({ pressed }) => [styles.swapBtn, pressed && { opacity: 0.75 }]}
        >
          <Ionicons name="swap-horizontal" size={18} color={colors.redBright} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.currencyLabel}>{t('currency.to')}</Text>
          <View style={styles.codePill}>
            <Text style={styles.codePillText}>{to}</Text>
            <Text style={styles.codePillSymbol}>{CURRENCY_SYMBOLS[to]}</Text>
          </View>
        </View>
      </View>

      <View style={styles.currencySection}>
        <Text style={styles.currencyLabel}>{t('currency.from')}</Text>
        <View style={styles.codeGrid}>
          {CURRENCIES.map((code) => {
            const active = code === from;
            return (
              <Pressable
                key={`from-${code}`}
                onPress={() => {
                  tap('selection');
                  setFrom(code);
                }}
                style={[styles.codeChip, active && styles.codeChipActive]}
              >
                <Text style={[styles.codeChipText, active && { color: '#fff' }]}>{code}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.currencyLabel, { marginTop: 14 }]}>{t('currency.to')}</Text>
        <View style={styles.codeGrid}>
          {CURRENCIES.map((code) => {
            const active = code === to;
            return (
              <Pressable
                key={`to-${code}`}
                onPress={() => {
                  tap('selection');
                  setTo(code);
                }}
                style={[styles.codeChip, active && styles.codeChipActiveGold]}
              >
                <Text style={[styles.codeChipText, active && { color: colors.goldBright }]}>
                  {code}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.resultCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={styles.resultCode}>
            {amount || '0'} {from} =
          </Text>
          <View style={[styles.liveBadge, live ? styles.liveOn : styles.liveOff]}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.textMuted} style={{ transform: [{ scale: 0.6 }] }} />
            ) : (
              <View style={[styles.liveDot, { backgroundColor: live ? colors.green : colors.textMuted }]} />
            )}
            <Text style={[styles.liveText, { color: live ? '#4ADE80' : colors.textMuted }]}>
              {live ? t('currency.live') : t('currency.offline')}
            </Text>
          </View>
        </View>
        <Text style={styles.resultValue} numberOfLines={1} adjustsFontSizeToFit>
          {CURRENCY_SYMBOLS[to]}{' '}
          {result !== null
            ? result.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : '—'}
          <Text style={styles.resultCodeInline}> {to}</Text>
        </Text>
        {Number.isFinite(effectiveRate) ? (
          <Text style={styles.resultRate}>
            {t('currency.rate', {
              from,
              rate: effectiveRate >= 1 ? effectiveRate.toFixed(4) : effectiveRate.toFixed(6),
              to,
            })}
          </Text>
        ) : null}
      </View>

      <Text style={styles.currencyNote}>{t('currency.note')}</Text>
    </ModalSheet>
  );
}

export function CurrencyRow({
  amount,
  from,
  to,
  rates,
}: {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
  rates: Record<string, number>;
}) {
  const rate = rates[to];
  if (!rate) return null;
  return (
    <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 12 }}>
      {amount} {from} = {(amount * rate).toFixed(2)} {to}
    </Text>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  brandText: {
    fontFamily: fonts.display,
    fontSize: 16,
    letterSpacing: 0.6,
    color: colors.text,
    lineHeight: 19,
  },
  brandSub: {
    fontFamily: fonts.bodyBold,
    fontSize: 7,
    letterSpacing: 1.9,
    color: colors.textMuted,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langBtn: {
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  langCode: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.textSoft,
    letterSpacing: 0.5,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 3,
    borderRadius: 9,
    backgroundColor: colors.redBright,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8.5,
    color: '#fff',
    lineHeight: 11,
  },
  onlineDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.green,
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  langItem: {
    width: '48%',
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  langItemActive: {
    backgroundColor: 'rgba(230,57,70,0.11)',
    borderColor: 'rgba(230,57,70,0.45)',
  },
  langFlag: {
    fontSize: 22,
    lineHeight: 26,
  },
  langLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.textSoft,
  },
  langEnglish: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.textDim,
    marginTop: 1,
  },
  currencyLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 7,
  },
  amountInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.text,
  },
  fromToRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    height: 46,
  },
  codePillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
  },
  codePillSymbol: {
    fontFamily: fonts.bodyMed,
    fontSize: 12,
    color: colors.textMuted,
  },
  swapBtn: {
    width: 44,
    height: 46,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230,57,70,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.28)',
  },
  currencySection: {
    marginTop: 16,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  codeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  codeChip: {
    width: '18%',
    flexGrow: 1,
    flexBasis: '17%',
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  codeChipActive: {
    backgroundColor: colors.red,
    borderColor: colors.redBright,
  },
  codeChipActiveGold: {
    backgroundColor: 'rgba(212,175,55,0.14)',
    borderColor: 'rgba(212,175,55,0.5)',
  },
  codeChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  resultCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(230,57,70,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.22)',
  },
  resultCode: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: colors.textMuted,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  liveOn: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderColor: 'rgba(34,197,94,0.25)',
  },
  liveOff: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: colors.border,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  resultValue: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.text,
    marginTop: 10,
    letterSpacing: -0.5,
  },
  resultCodeInline: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: colors.textMuted,
  },
  resultRate: {
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: colors.textMuted,
    marginTop: 6,
  },
  currencyNote: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textDim,
    marginTop: 12,
    textAlign: 'center',
  },
});
