import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Product } from '../data/products';
import { colors, fonts, radii } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { tap } from '../lib/haptics';
import { ModalSheet } from './ModalSheet';
import { Button, Field } from './ui';

export function ReviewModal({
  visible,
  product,
  onClose,
}: {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
}) {
  const { t } = useSettings();
  const { addReview, hasReviewed } = useStore();
  const { currentUser } = useAuth();

  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(currentUser?.name ?? '');
      setRating(0);
      setComment('');
      setError('');
      setSubmitted(false);
    }
  }, [visible, product?.id, currentUser?.name]);

  if (!product) return null;

  const alreadyReviewed = hasReviewed(product.id);

  const submit = () => {
    if (alreadyReviewed) return;
    if (!name.trim() || rating < 1 || !comment.trim()) {
      setError(t('store.reviewError'));
      tap('selection');
      return;
    }
    addReview({
      productId: product.id,
      userName: name.trim(),
      rating,
      comment: comment.trim(),
    });
    setError('');
    setSubmitted(true);
    tap('success');
  };

  if (submitted) {
    return (
      <ModalSheet
        visible={visible}
        onClose={onClose}
        title={t('store.reviewModalTitle')}
        subtitle={product.name}
        icon="chatbubble-ellipses-outline"
        scrollable={false}
        footer={
          <Button
            label={t('common.close')}
            fullWidth
            size="lg"
            onPress={onClose}
            style={{ marginBottom: 4 }}
          />
        }
      >
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={34} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>{t('store.reviewThanks')}</Text>
          <Text style={styles.successSub} numberOfLines={2}>
            {product.name}
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Ionicons
                key={i}
                name={i <= rating ? 'star' : 'star-outline'}
                size={18}
                color={colors.goldBright}
              />
            ))}
          </View>
        </View>
      </ModalSheet>
    );
  }

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={t('store.reviewModalTitle')}
      subtitle={product.name}
      icon="chatbubble-ellipses-outline"
      footer={
        <View style={{ paddingBottom: 4 }}>
          <Button
            label={t('store.submitReview')}
            icon="send-outline"
            fullWidth
            size="lg"
            disabled={alreadyReviewed}
            onPress={submit}
          />
        </View>
      }
    >
      {alreadyReviewed ? (
        <View style={styles.reviewedBanner}>
          <Ionicons name="checkmark-circle" size={16} color={colors.green} />
          <Text style={styles.reviewedText}>{t('order.reviewed')}</Text>
        </View>
      ) : null}

      <Field
        label={t('store.reviewName')}
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError('');
        }}
        placeholder={t('store.reviewNamePlaceholder')}
        autoCapitalize="words"
      />

      <Text style={styles.label}>{t('store.reviewRating')}</Text>
      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= rating;
          return (
            <Pressable
              key={star}
              accessibilityLabel={`${star} stars`}
              onPress={() => {
                tap('selection');
                setRating(star);
                if (error) setError('');
              }}
              hitSlop={6}
              style={({ pressed }) => [styles.starBtn, pressed && { opacity: 0.75, transform: [{ scale: 0.92 }] }]}
            >
              <Ionicons
                name={active ? 'star' : 'star-outline'}
                size={30}
                color={active ? colors.goldBright : 'rgba(255,255,255,0.22)'}
              />
            </Pressable>
          );
        })}
        {rating > 0 ? (
          <Text style={styles.ratingValue}>{rating}.0</Text>
        ) : (
          <Text style={styles.ratingHint}>★</Text>
        )}
      </View>

      <Text style={[styles.label, { marginTop: 16 }]}>{t('store.reviewComment')}</Text>
      <TextInput
        value={comment}
        onChangeText={(text) => {
          setComment(text);
          if (error) setError('');
        }}
        placeholder={t('store.reviewPlaceholder')}
        placeholderTextColor={colors.textDim}
        selectionColor={colors.redBright}
        multiline
        maxLength={600}
        style={styles.commentInput}
      />

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={14} color={colors.redBright} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 7,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  starBtn: {
    padding: 2,
  },
  ratingValue: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.goldBright,
    marginLeft: 6,
  },
  ratingHint: {
    fontSize: 12,
    color: colors.textDim,
    marginLeft: 6,
  },
  commentInput: {
    minHeight: 104,
    textAlignVertical: 'top',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.bodyMed,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(230,57,70,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(230,57,70,0.25)',
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodyMed,
    fontSize: 11.5,
    color: '#FCA5A5',
  },
  reviewedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.22)',
  },
  reviewedText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: '#86EFAC',
  },
  successWrap: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  successIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
    marginBottom: 14,
  },
  successTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.text,
    textAlign: 'center',
  },
  successSub: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 14,
  },
});
