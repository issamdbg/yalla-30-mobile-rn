import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardTypeOptions,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, radii, shared } from '../theme';
import { tap } from '../lib/haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/* -------------------------------------------------------------------------- */
/*  Text helpers                                                              */
/* -------------------------------------------------------------------------- */

export function Eyebrow({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[shared.sectionLabel, style]}>{children}</Text>;
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  subtitle,
  center,
  right,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  subtitle?: string;
  center?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      {(eyebrow || right) && (
        <View style={styles.eyebrowRow}>
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : <View />}
          {right}
        </View>
      )}
      <Text style={[styles.h2, center && { textAlign: 'center' }]}>
        {title}
        {accent ? <Text style={{ color: colors.redBright }}> {accent}</Text> : null}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, center && { textAlign: 'center' }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                   */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'gold' | 'secondary' | 'ghost' | 'outline';

export function Button({
  label,
  onPress,
  icon,
  iconRight,
  variant = 'primary',
  size = 'md',
  fullWidth,
  disabled,
  loading,
  style,
  textStyle,
  haptic = 'light',
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  iconRight?: IconName;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  haptic?: 'light' | 'medium' | 'success' | 'selection' | 'none';
}) {
  const handlePress = () => {
    if (disabled || loading) return;
    if (haptic !== 'none') tap(haptic);
    onPress?.();
  };

  const padV = size === 'sm' ? 10 : size === 'lg' ? 16 : 13;
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 15 : 13.5;
  const textColor =
    variant === 'primary' || variant === 'gold'
      ? '#FFFFFF'
      : variant === 'outline'
      ? colors.redBright
      : variant === 'ghost'
      ? colors.textSoft
      : colors.text;

  const content = (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : icon ? (
        <Ionicons name={icon} size={fontSize + 3} color={textColor} />
      ) : null}
      <Text
        style={[
          {
            fontFamily: fonts.bodyBold,
            fontSize,
            color: textColor,
            letterSpacing: 0.2,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {iconRight ? <Ionicons name={iconRight} size={fontSize + 3} color={textColor} /> : null}
    </>
  );

  const base: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: padV,
    paddingHorizontal: size === 'sm' ? 12 : 18,
    borderRadius: radii.md + 2,
    overflow: 'hidden',
    opacity: disabled ? 0.45 : 1,
    ...(fullWidth ? { width: '100%' } : {}),
  };

  const bg =
    variant === 'secondary'
      ? { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: colors.border }
      : variant === 'ghost'
      ? { backgroundColor: 'transparent' }
      : variant === 'outline'
      ? { borderWidth: 1.5, borderColor: colors.redBright, backgroundColor: 'transparent' }
      : null;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        base,
        bg,
        shadowSoft,
        pressed && !disabled ? { opacity: 0.86, transform: [{ scale: 0.98 }] } : null,
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={[colors.redBright, colors.red] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radii.md + 2 }]}
        />
      ) : null}
      {variant === 'gold' ? (
        <LinearGradient
          colors={[colors.goldBright, colors.gold] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radii.md + 2 }]}
        />
      ) : null}
      {content}
    </Pressable>
  );
}

const shadowSoft = {
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 5 },
  elevation: 4,
};

export function IconButton({
  name,
  onPress,
  badge,
  badgeColor = colors.redBright,
  color = colors.textSoft,
  size = 20,
  buttonSize = 40,
  style,
  onDark,
}: {
  name: IconName;
  onPress?: () => void;
  badge?: number;
  badgeColor?: string;
  color?: string;
  size?: number;
  buttonSize?: number;
  style?: StyleProp<ViewStyle>;
  onDark?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      hitSlop={6}
      style={({ pressed }) => [
        {
          width: buttonSize,
          height: buttonSize,
          borderRadius: 13,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: onDark ? 'rgba(8,10,15,0.55)' : 'rgba(255,255,255,0.05)',
          borderWidth: 1,
          borderColor: colors.border,
        },
        pressed && { opacity: 0.75, transform: [{ scale: 0.94 }] },
        style,
      ]}
    >
      <Ionicons name={name} size={size} color={color} />
      {badge !== undefined && badge > 0 ? (
        <View style={[styles.iconBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.iconBadgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/*  Chips & badges                                                            */
/* -------------------------------------------------------------------------- */

export function Chip({
  label,
  active,
  onPress,
  icon,
  style,
  textStyle,
  tone = 'red',
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  tone?: 'red' | 'gold';
}) {
  const activeBg = tone === 'gold' ? 'rgba(212,175,55,0.16)' : colors.red;
  const activeBorder = tone === 'gold' ? colors.gold : colors.red;
  const activeText = tone === 'gold' ? colors.goldBright : '#FFFFFF';
  return (
    <Pressable
      onPress={() => {
        if (onPress) {
          tap('selection');
          onPress();
        }
      }}
      style={({ pressed }) => [
        styles.chip,
        active
          ? { backgroundColor: activeBg, borderColor: activeBorder }
          : { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: colors.border },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={13} color={active ? activeText : colors.textMuted} />
      ) : null}
      <Text
        style={[
          styles.chipText,
          { color: active ? activeText : colors.textMuted },
          active && { fontFamily: fonts.bodyBold },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const TONES: Record<string, { bg: string; text: string; border: string }> = {
  neutral: { bg: 'rgba(255,255,255,0.06)', text: colors.textMuted, border: colors.border },
  gold: { bg: 'rgba(212,175,55,0.12)', text: colors.goldBright, border: 'rgba(212,175,55,0.28)' },
  red: { bg: 'rgba(230,57,70,0.13)', text: colors.redBright, border: 'rgba(230,57,70,0.3)' },
  green: { bg: 'rgba(34,197,94,0.12)', text: '#4ADE80', border: 'rgba(34,197,94,0.28)' },
  blue: { bg: 'rgba(59,130,246,0.13)', text: '#60A5FA', border: 'rgba(59,130,246,0.3)' },
  orange: { bg: 'rgba(249,115,22,0.13)', text: '#FB923C', border: 'rgba(249,115,22,0.3)' },
  purple: { bg: 'rgba(168,85,247,0.13)', text: '#C084FC', border: 'rgba(168,85,247,0.3)' },
};

export function Badge({
  label,
  tone = 'neutral',
  icon,
  style,
  textStyle,
}: {
  label: string;
  tone?: keyof typeof TONES;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const t = TONES[tone] ?? TONES.neutral;
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 4,
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: radii.full,
          backgroundColor: t.bg,
          borderWidth: 1,
          borderColor: t.border,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={10} color={t.text} /> : null}
      <Text
        style={[
          {
            fontFamily: fonts.bodyBold,
            fontSize: 10,
            letterSpacing: 0.7,
            textTransform: 'uppercase',
            color: t.text,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cards                                                                     */
/* -------------------------------------------------------------------------- */

export function Card({
  children,
  style,
  onPress,
  padded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  padded?: boolean;
}) {
  const base = [shared.card, padded && { padding: 16 }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [base, pressed && { opacity: 0.9, transform: [{ scale: 0.992 }] }]}
    >
      {children}
    </Pressable>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: 1, backgroundColor: colors.border, marginVertical: 12 }, style]} />;
}

/* -------------------------------------------------------------------------- */
/*  Inputs                                                                    */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  right,
  error,
  multiline,
  maxLength,
  style,
  inputStyle,
  autoFocus,
  returnKeyType,
  onSubmitEditing,
}: {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  right?: React.ReactNode;
  error?: boolean;
  multiline?: boolean;
  maxLength?: number;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  autoFocus?: boolean;
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      {label ? (
        <Text style={[styles.fieldLabel, error && { color: colors.redBright }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          focused && { borderColor: 'rgba(230,57,70,0.65)', backgroundColor: 'rgba(255,255,255,0.055)' },
          error && { borderColor: colors.redBright },
          multiline && { alignItems: 'flex-start', paddingVertical: 4 },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textDim}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          multiline={multiline}
          maxLength={maxLength}
          autoFocus={autoFocus}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={colors.redBright}
          style={[
            styles.input,
            multiline && { minHeight: 92, textAlignVertical: 'top', paddingTop: 10 },
            inputStyle,
          ]}
        />
        {right ? <View style={{ paddingRight: 10 }}>{right}</View> : null}
      </View>
    </View>
  );
}

export function SearchInput({
  value,
  onChangeText,
  placeholder,
  style,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.searchWrap, style]}>
      <Ionicons name="search-outline" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textDim}
        selectionColor={colors.redBright}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={styles.searchInput}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          style={({ pressed }) => [pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  compact,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  compact?: boolean;
}) {
  const btn = compact ? 28 : 34;
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => {
          if (value > min) {
            tap('selection');
            onChange(value - 1);
          }
        }}
        style={({ pressed }) => [
          styles.stepperBtn,
          { width: btn, height: btn, opacity: value <= min ? 0.35 : 1 },
          pressed && { backgroundColor: 'rgba(255,255,255,0.12)' },
        ]}
      >
        <Ionicons name="remove" size={compact ? 14 : 16} color={colors.text} />
      </Pressable>
      <Text style={[styles.stepperValue, compact && { fontSize: 13, minWidth: 24 }]}>{value}</Text>
      <Pressable
        onPress={() => {
          if (value < max) {
            tap('selection');
            onChange(value + 1);
          }
        }}
        style={({ pressed }) => [
          styles.stepperBtn,
          { width: btn, height: btn, opacity: value >= max ? 0.35 : 1 },
          pressed && { backgroundColor: 'rgba(255,255,255,0.12)' },
        ]}
      >
        <Ionicons name="add" size={compact ? 14 : 16} color={colors.text} />
      </Pressable>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ratings & empty states                                                    */
/* -------------------------------------------------------------------------- */

export function RatingStars({
  rating,
  size = 14,
  showValue,
  valueColor = colors.goldBright,
}: {
  rating: number;
  size?: number;
  showValue?: boolean;
  valueColor?: string;
}) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {stars.map((i) => (
        <Ionicons
          key={i}
          name={rating >= i ? 'star' : rating >= i - 0.5 ? 'star-half' : 'star-outline'}
          size={size}
          color={rating >= i - 0.5 ? colors.goldBright : 'rgba(255,255,255,0.16)'}
        />
      ))}
      {showValue ? (
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: size - 2, color: valueColor, marginLeft: 5 }}>
          {rating.toFixed(1)}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  subtitle,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  style,
}: {
  icon?: IconName;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.empty, style]}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.gold} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} icon="arrow-forward" style={{ marginTop: 18 }} />
      ) : null}
      {secondaryLabel && onSecondary ? (
        <Button
          label={secondaryLabel}
          onPress={onSecondary}
          variant="ghost"
          style={{ marginTop: 6 }}
        />
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Animation helpers                                                         */
/* -------------------------------------------------------------------------- */

export function FadeInView({
  children,
  delay = 0,
  style,
  offset = 14,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  offset?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offset)).current;
  useEffect(() => {
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 480,
        delay,
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [delay, offset, opacity, translateY]);
  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Layout helpers                                                            */
/* -------------------------------------------------------------------------- */

export function Row({
  children,
  style,
  gap = 8,
  align = 'center',
  justify = 'flex-start',
  wrap,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
}) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: align,
          justifyContent: justify,
          gap,
          flexWrap: wrap ? 'wrap' : 'nowrap',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PageHero({
  eyebrow,
  eyebrowIcon,
  title,
  accent,
  subtitle,
  children,
}: {
  eyebrow: string;
  eyebrowIcon?: IconName;
  title: string;
  accent?: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <LinearGradient
      colors={['#151923', '#0E1117', '#080A0F'] as const}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.pageHero}
    >
      <View style={styles.heroGlowRed} />
      <View style={styles.heroGlowGold} />
      <View style={styles.heroPill}>
        {eyebrowIcon ? <Ionicons name={eyebrowIcon} size={12} color={colors.goldBright} /> : null}
        <Text style={styles.heroPillText}>{eyebrow}</Text>
      </View>
      <Text style={styles.heroTitle}>
        {title}
        {accent ? <Text style={{ color: colors.redBright }}> {accent}</Text> : null}
      </Text>
      {subtitle ? <Text style={styles.heroSub}>{subtitle}</Text> : null}
      {children}
    </LinearGradient>
  );
}

export function ListRow({
  icon,
  label,
  value,
  valueColor,
  style,
  iconColor = colors.gold,
}: {
  icon?: IconName;
  label: string;
  value: string;
  valueColor?: string;
  style?: StyleProp<ViewStyle>;
  iconColor?: string;
}) {
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
        {icon ? <Ionicons name={icon} size={14} color={iconColor} /> : null}
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.textMuted }}>{label}</Text>
      </View>
      <Text
        style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: valueColor ?? colors.text, textAlign: 'right', flexShrink: 1 }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.textMuted,
    marginTop: 8,
  },
  iconBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  iconBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    color: '#FFFFFF',
    lineHeight: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 7,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.bodyMed,
    fontSize: 14,
    color: colors.text,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md + 2,
    paddingHorizontal: 14,
    paddingVertical: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontFamily: fonts.bodyMed,
    fontSize: 14,
    color: colors.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    padding: 3,
    gap: 2,
  },
  stepperBtn: {
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  stepperValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
    minWidth: 28,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.18)',
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 19,
    color: colors.text,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 300,
  },
  pageHero: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    padding: 20,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  heroGlowRed: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(230,57,70,0.12)',
  },
  heroGlowGold: {
    position: 'absolute',
    bottom: -90,
    left: -30,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(212,175,55,0.07)',
  },
  heroPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  heroPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.9,
    color: colors.text,
  },
  heroSub: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.textMuted,
    marginTop: 8,
  },
});
