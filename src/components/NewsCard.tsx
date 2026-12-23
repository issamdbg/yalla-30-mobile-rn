import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { NewsArticle } from '../data/news';
import { colors, fonts, radii } from '../theme';
import { formatDate } from '../lib/format';

export function NewsCard({ article, featured }: { article: NewsArticle; featured?: boolean }) {
  return (
    <View style={[styles.card, featured && styles.cardFeatured]}>
      <View style={[styles.imageWrap, featured && { height: 176 }]}>
        <Image
          source={{ uri: article.image }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
        />
        <View style={styles.imageShade} />
        <View style={styles.tagsRow}>
          {article.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.date}>{formatDate(article.date)}</Text>
        <Text style={[styles.title, featured && { fontSize: 17 }]} numberOfLines={2}>
          {article.title}
        </Text>
        <Text style={styles.summary} numberOfLines={featured ? 3 : 2}>
          {article.summary}
        </Text>
      </View>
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
    marginBottom: 12,
  },
  cardFeatured: {
    borderColor: colors.borderStrong,
  },
  imageWrap: {
    height: 132,
    backgroundColor: colors.cardAlt,
    position: 'relative',
  },
  imageShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8,10,15,0.18)',
  },
  tagsRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(8,10,15,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  tagText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.goldBright,
  },
  body: {
    padding: 14,
  },
  date: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.redBright,
    marginBottom: 6,
  },
  title: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
    marginBottom: 6,
  },
  summary: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
