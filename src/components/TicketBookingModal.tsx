import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Match } from '../data/matches';
import { teams } from '../data/teams';
import { stadiums } from '../data/stadiums';
import { colors, fonts, radii } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { useStore, type TicketBooking } from '../context/StoreContext';
import { formatMatchDate, formatMatchTime, formatMoney } from '../lib/format';
import { TICKET_CATEGORIES } from '../lib/tickets';
import { tap } from '../lib/haptics';
import { ModalSheet } from './ModalSheet';
import { Button, QuantityStepper } from './ui';

export function TicketBookingModal({
  visible,
  match,
  onClose,
}: {
  visible: boolean;
  match: Match | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const { t } = useSettings();
  const { bookTicket } = useStore();
  const [category, setCategory] = useState('cat3');
  const [quantity, setQuantity] = useState(1);
  const [booked, setBooked] = useState<TicketBooking | null>(null);

  useEffect(() => {
    if (visible) {
      setCategory('cat3');
      setQuantity(1);
      setBooked(null);
    }
  }, [visible, match?.id]);

  const selected = useMemo(
    () => TICKET_CATEGORIES.find((item) => item.id === category) ?? TICKET_CATEGORIES[0],
    [category]
  );
  const total = selected.price * quantity;

  if (!match) return null;

  const home = teams.find((team) => team.id === match.homeTeamId);
  const away = teams.find((team) => team.id === match.awayTeamId);
  const stadium = stadiums.find((item) => item.id === match.stadiumId);
  const fixture = `${home?.nameKey ?? match.homeTeamId.toUpperCase()} vs ${
    away?.nameKey ?? match.awayTeamId.toUpperCase()
  }`;

  const confirm = () => {
    const booking = bookTicket({
      matchId: match.id,
      category: selected.id,
      quantity,
      unitPrice: selected.price,
      total,
    });
    setBooked(booking);
    tap('success');
  };

  const closeAndGoToTickets = () => {
    onClose();
    router.push({ pathname: '/account', params: { tab: 'tickets' } });
  };

  if (booked) {
    return (
      <ModalSheet
        visible={visible}
        onClose={onClose}
        title={t('matches.bookingSuccess')}
        subtitle={t('matches.bookingSuccessBody')}
        icon="checkmark-circle-outline"
        scrollable={false}
        footer={
          <View style={styles.footer}>
            <Button
              label={t('matches.viewTickets')}
              icon="ticket-outline"
              fullWidth
              size="lg"
              onPress={closeAndGoToTickets}
            />
            <Button
              label={t('common.close')}
              variant="secondary"
              fullWidth
              onPress={onClose}
            />
          </View>
        }
      >
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>{t('matches.bookingSuccess')}</Text>
          <Text style={styles.successBody}>{t('matches.bookingSuccessBody')}</Text>

          <View style={styles.ticketStub}>
            <View style={styles.stubTop}>
              <Text style={styles.stubLabel}>{t('matches.bookingSuccess')}</Text>
              <Text style={styles.stubRef}>{booked.id}</Text>
            </View>
            <View style={styles.stubDivider} />
            <Text style={styles.stubMatch} numberOfLines={1}>
              {fixture}
            </Text>
            <Text style={styles.stubMeta} numberOfLines={1}>
              {formatMatchDate(match.date)} • {formatMatchTime(match.date)}
            </Text>
            <View style={styles.stubRow}>
              <Text style={styles.stubMeta}>
                {t(selected.key)} × {booked.quantity}
              </Text>
              <Text style={styles.stubTotal}>{formatMoney(booked.total)}</Text>
            </View>
          </View>
        </View>
      </ModalSheet>
    );
  }

  return (
    <>
      <ModalSheet
        visible={visible}
        onClose={onClose}
        title={t('matches.ticketModalTitle')}
        subtitle={`${fixture} • ${stadium?.name ?? ''}`}
        icon="ticket-outline"
        footer={
          <View style={styles.footer}>
            <View style={styles.footerTotalRow}>
              <View>
                <Text style={styles.footerLabel}>{t('matches.ticketModalTotal')}</Text>
                <Text style={styles.footerHint}>
                  {formatMoney(selected.price)} × {quantity}
                </Text>
              </View>
              <Text style={styles.footerTotal}>{formatMoney(total)}</Text>
            </View>
            <Button
              label={t('matches.confirmBooking')}
              icon="ticket-outline"
              fullWidth
              size="lg"
              onPress={confirm}
            />
          </View>
        }
      >
        <View style={styles.matchBox}>
          <View style={styles.matchTopRow}>
            <View style={styles.livePill}>
              <Ionicons name="calendar-outline" size={11} color={colors.goldBright} />
              <Text style={styles.livePillText}>
                {formatMatchDate(match.date)} • {formatMatchTime(match.date)}
              </Text>
            </View>
          </View>
          <Text style={styles.matchTeams}>{fixture}</Text>
          <View style={styles.matchVenueRow}>
            <Ionicons name="location-outline" size={12} color={colors.textMuted} />
            <Text style={styles.matchVenue} numberOfLines={1}>
              {stadium?.name ?? '—'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t('matches.ticketModalCategory')}</Text>
        <View style={styles.categoryGrid}>
          {TICKET_CATEGORIES.map((item) => {
            const active = item.id === category;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  tap('selection');
                  setCategory(item.id);
                }}
                style={({ pressed }) => [
                  styles.categoryCard,
                  active && { borderColor: item.accent, backgroundColor: `${item.accent}14` },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={styles.categoryTopRow}>
                  <View style={[styles.categoryDot, { backgroundColor: item.accent }]} />
                  <Text
                    style={[styles.categoryName, active && { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {t(item.key)}
                  </Text>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={16} color={item.accent} />
                  ) : null}
                </View>
                <View style={styles.categoryPriceRow}>
                  <Text style={[styles.categoryPrice, active && { color: item.accent }]}>
                    {formatMoney(item.price)}
                  </Text>
                  <Text style={styles.categoryPer}>{t('matches.ticketPerTicket')}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.qtyRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionLabel}>{t('matches.ticketModalQty')}</Text>
            <Text style={styles.qtyHint}>{t('matches.ticketPerTicket')}</Text>
          </View>
          <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={8} />
        </View>

        <View style={styles.perkRow}>
          <Ionicons name="shield-checkmark-outline" size={14} color={colors.green} />
          <Text style={styles.perkText}>{t('matches.freeCancel')}</Text>
        </View>
      </ModalSheet>
    </>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: 10,
    paddingBottom: 4,
  },
  footerTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  footerHint: {
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: colors.textDim,
    marginTop: 2,
  },
  footerTotal: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.goldBright,
    letterSpacing: -0.4,
  },
  matchBox: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 16,
    gap: 6,
  },
  matchTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(245,197,24,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(245,197,24,0.22)',
  },
  livePillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    color: colors.goldBright,
  },
  matchTeams: {
    fontFamily: fonts.displaySemi,
    fontSize: 17,
    color: colors.text,
    letterSpacing: -0.2,
  },
  matchVenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  matchVenue: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: colors.textMuted,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  categoryCard: {
    width: '48%',
    flexGrow: 1,
    flexBasis: '45%',
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  categoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  categoryName: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.textSoft,
  },
  categoryPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    flexWrap: 'wrap',
  },
  categoryPrice: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.text,
  },
  categoryPer: {
    fontFamily: fonts.body,
    fontSize: 9,
    color: colors.textDim,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  qtyHint: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textDim,
    marginTop: -4,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.16)',
  },
  perkText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11,
    color: '#86EFAC',
  },
  successWrap: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 8,
  },
  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
    marginBottom: 14,
  },
  successTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.text,
    textAlign: 'center',
  },
  successBody: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
  ticketStub: {
    width: '100%',
    marginTop: 18,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(230,57,70,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.25)',
    gap: 5,
  },
  stubTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stubLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.redBright,
  },
  stubRef: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.goldBright,
  },
  stubDivider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginVertical: 8,
  },
  stubMatch: {
    fontFamily: fonts.displaySemi,
    fontSize: 16,
    color: colors.text,
  },
  stubMeta: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
  },
  stubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stubTotal: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.goldBright,
  },
});
