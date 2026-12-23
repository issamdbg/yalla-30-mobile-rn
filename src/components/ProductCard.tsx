import React, { useRef, useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Product } from '../data/products';
import { getProductImage } from '../assets';
import { colors, fonts, radii } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';
import { tap } from '../lib/haptics';

export function ProductCard({
  product,
  style,
}: {
  product: Product;
  style?: StyleProp<ViewStyle>;
}) {
  const router = useRouter();
  const { t } = useSettings();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wished = isWishlisted(product.id);
  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);

  const openProduct = () => {
    tap('light');
    router.push(`/product/${product.id}`);
  };

  const onAdd = () => {
    tap('success');
    addToCart(product);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  const onWish = () => {
    tap('selection');
    toggleWishlist(product);
  };

  return (
    <View style={[styles.card, style]}>
      <Pressable onPress={openProduct} style={styles.imageWrap}>
        <LinearGradient
          colors={['rgba(230,57,70,0.10)', 'rgba(212,175,55,0.04)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText} numberOfLines={1}>
            {product.category}
          </Text>
        </View>
        <Image
          source={getProductImage(product.id, product.image)}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
        <Pressable
          onPress={onWish}
          hitSlop={6}
          accessibilityLabel={t('store.wishlist')}
          style={({ pressed }) => [
            styles.heartBtn,
            wished && styles.heartBtnActive,
            pressed && { opacity: 0.8, transform: [{ scale: 0.94 }] },
          ]}
        >
          <Ionicons
            name={wished ? 'heart' : 'heart-outline'}
            size={15}
            color={wished ? '#fff' : colors.textSoft}
          />
        </Pressable>
      </Pressable>

      <View style={styles.body}>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={11} color={colors.goldBright} />
          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
          {product.stock < 20 ? (
            <Text style={styles.stockText} numberOfLines={1}>
              • {t('store.onlyLeft', { n: product.stock })}
            </Text>
          ) : null}
        </View>

        <Pressable onPress={openProduct}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
        </Pressable>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>{formatMoney(product.price)}</Text>
          {hasSizes ? (
            <Pressable
              onPress={openProduct}
              style={({ pressed }) => [styles.sizeBtn, pressed && { opacity: 0.75 }]}
            >
              <Text style={styles.sizeBtnText}>{t('store.selectSize')}</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={onAdd}
              accessibilityLabel={t('store.addToCart')}
              style={({ pressed }) => [
                styles.addBtn,
                added && { backgroundColor: colors.green, borderColor: colors.green },
                pressed && { opacity: 0.85, transform: [{ scale: 0.94 }] },
              ]}
            >
              <Ionicons
                name={added ? 'checkmark' : 'add'}
                size={18}
                color="#FFFFFF"
              />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

export function MiniProductCard({ product, style }: { product: Product; style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  const { t } = useSettings();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wished = isWishlisted(product.id);
  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);

  return (
    <View style={[styles.miniCard, style]}>
      <Pressable
        onPress={() => {
          tap('light');
          router.push(`/product/${product.id}`);
        }}
        style={styles.miniImageWrap}
      >
        <Image
          source={getProductImage(product.id, product.image)}
          style={styles.miniImage}
          contentFit="contain"
          transition={200}
        />
        <Pressable
          onPress={() => {
            tap('selection');
            toggleWishlist(product);
          }}
          hitSlop={6}
          style={[styles.miniHeart, wished && styles.heartBtnActive]}
        >
          <Ionicons name={wished ? 'heart' : 'heart-outline'} size={13} color={wished ? '#fff' : colors.textSoft} />
        </Pressable>
      </Pressable>
      <Text style={styles.miniName} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.miniPrice}>{formatMoney(product.price)}</Text>
      <Pressable
        onPress={() => {
          tap('success');
          if (hasSizes) router.push(`/product/${product.id}`);
          else addToCart(product);
        }}
        style={({ pressed }) => [styles.miniBtn, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.miniBtnText} numberOfLines={1}>
          {hasSizes ? t('store.selectSize') : t('store.addToCart')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 142,
    backgroundColor: '#0D1017',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 2,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(193,39,45,0.88)',
    maxWidth: '64%',
  },
  categoryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  heartBtnActive: {
    backgroundColor: colors.redBright,
    borderColor: colors.redBright,
  },
  body: {
    padding: 11,
    gap: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    color: colors.goldBright,
  },
  stockText: {
    fontFamily: fonts.bodyMed,
    fontSize: 9,
    color: colors.orange,
    flexShrink: 1,
  },
  name: {
    fontFamily: fonts.displaySemi,
    fontSize: 13,
    lineHeight: 17,
    color: colors.text,
    minHeight: 34,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 2,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.goldBright,
  },
  sizeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  sizeBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    color: colors.textSoft,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
  },
  miniCard: {
    width: 166,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 11,
    gap: 6,
  },
  miniImageWrap: {
    height: 106,
    borderRadius: radii.md,
    backgroundColor: '#0D1017',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    overflow: 'hidden',
  },
  miniImage: {
    width: '100%',
    height: '100%',
  },
  miniHeart: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  miniName: {
    fontFamily: fonts.displaySemi,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text,
    minHeight: 32,
  },
  miniPrice: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.goldBright,
  },
  miniBtn: {
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.textSoft,
  },
});
