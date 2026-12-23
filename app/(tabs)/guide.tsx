import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii, shadow } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { getApiBaseUrl } from '../../src/lib/api';
import { getLocalAssistantReply } from '../../src/lib/localAssistant';
import { tap } from '../../src/lib/haptics';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const QUICK_PROMPTS: { key: string; query: string; icon: IconName }[] = [
  { key: 'guide.promptSchedule', query: 'match schedule', icon: 'calendar-outline' },
  { key: 'guide.promptCities', query: 'host cities', icon: 'business-outline' },
  { key: 'guide.promptStadiums', query: 'stadiums', icon: 'football-outline' },
  { key: 'guide.promptStore', query: 'official store', icon: 'bag-handle-outline' },
  { key: 'guide.promptCurrency', query: 'currency tips', icon: 'wallet-outline' },
];

const SYSTEM_PROMPT =
  'You are the official AI Assistant for the Morocco 2030 FIFA World Cup. ONLY answer questions about the World Cup, tourism in Morocco, stadiums, merchandise, tickets or currency. Keep answers short, friendly and straight to the point.';

export default function GuideScreen() {
  const { t } = useSettings();
  const apiBaseUrl = useMemo(() => getApiBaseUrl(), []);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'greeting', sender: 'bot', text: '' },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [backendLive, setBackendLive] = useState(Boolean(apiBaseUrl));

  const messageText = (message: ChatMessage) =>
    message.id === 'greeting' ? t('guide.greeting') : message.text;

  const send = async (rawText?: string, canonical?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || isTyping) return;

    tap('light');
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    let replyText = '';
    try {
      if (apiBaseUrl) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        try {
          const history = messages
            .filter((message) => message.id !== 'greeting')
            .map((message) => ({
              role: message.sender === 'user' ? 'user' : 'assistant',
              content: message.text,
            }));
          const response = await fetch(`${apiBaseUrl}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              model: 'openai',
              messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                ...history,
                { role: 'user', content: text },
              ],
            }),
          });

          if (response.ok) {
            const data = await response.json();
            const received =
              typeof data?.response === 'string'
                ? data.response
                : typeof data?.reply === 'string'
                ? data.reply
                : '';
            if (received.trim()) {
              replyText = received.trim();
              setBackendLive(true);
            } else {
              setBackendLive(false);
            }
          } else {
            setBackendLive(false);
          }
        } catch {
          setBackendLive(false);
        } finally {
          clearTimeout(timeout);
        }
      } else {
        setBackendLive(false);
      }

      if (!replyText) {
        replyText = getLocalAssistantReply(canonical ?? text);
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    } catch {
      replyText = getLocalAssistantReply(canonical ?? text);
    }

    setMessages((prev) => [
      ...prev,
      { id: `bot-${Date.now() + 1}`, sender: 'bot', text: replyText },
    ]);
    setIsTyping(false);
  };

  const confirmClear = () => {
    if (messages.length <= 1 && !isTyping) return;
    Alert.alert(t('guide.clear'), t('guide.clearConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('guide.clear'),
        style: 'destructive',
        onPress: () => {
          tap('selection');
          setMessages([{ id: 'greeting', sender: 'bot', text: '' }]);
          setInput('');
          setBackendLive(Boolean(apiBaseUrl));
        },
      },
    ]);
  };

  const canSend = input.trim().length > 0 && !isTyping;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header card */}
      <View style={styles.topArea}>
        <View style={styles.titleRow}>
          <LinearGradient
            colors={[colors.redBright, colors.redDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.botAvatarLg}
          >
            <Ionicons name="sparkles" size={23} color="#FFFFFF" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {t('guide.title')}
            </Text>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: backendLive ? colors.green : colors.goldBright },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: backendLive ? '#86EFAC' : colors.goldBright },
                ]}
                numberOfLines={1}
              >
                {backendLive ? t('guide.statusLive') : t('guide.statusOffline')}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityLabel={t('guide.clear')}
            onPress={confirmClear}
            hitSlop={8}
            style={({ pressed }) => [
              styles.clearBtn,
              (messages.length <= 1 || pressed) && { opacity: messages.length <= 1 ? 0.4 : 0.7 },
            ]}
          >
            <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.subtitleRow}>
          <Ionicons name="chatbubble-ellipses-outline" size={12} color={colors.textDim} />
          <Text style={styles.subtitle} numberOfLines={1}>
            {t('guide.subtitle')}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.promptsRow}
          style={styles.promptsScroll}
          keyboardShouldPersistTaps="handled"
        >
          {QUICK_PROMPTS.map((prompt) => (
            <Pressable
              key={prompt.key}
              onPress={() => void send(t(prompt.key), prompt.query)}
              style={({ pressed }) => [
                styles.promptChip,
                pressed && { opacity: 0.78 },
                isTyping && { opacity: 0.55 },
              ]}
            >
              <Ionicons name={prompt.icon} size={12} color={colors.goldBright} />
              <Text style={styles.promptText}>{t(prompt.key)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => {
          const isUser = message.sender === 'user';
          const text = messageText(message);
          return (
            <View
              key={message.id}
              style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowBot]}
            >
              {!isUser ? (
                <View style={styles.botAvatar}>
                  <Ionicons name="sparkles" size={13} color="#FFFFFF" />
                </View>
              ) : null}
              <View
                style={[
                  styles.bubble,
                  isUser ? styles.bubbleUser : styles.bubbleBot,
                  { maxWidth: '82%' },
                ]}
              >
                <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>{text}</Text>
              </View>
            </View>
          );
        })}

        {isTyping ? (
          <View style={[styles.messageRow, styles.messageRowBot]}>
            <View style={styles.botAvatar}>
              <Ionicons name="sparkles" size={13} color="#FFFFFF" />
            </View>
            <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
              <ActivityIndicator size="small" color={colors.redBright} />
              <Text style={styles.typingText}>{t('guide.typing')}</Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Composer */}
      <View style={styles.composer}>
        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={t('guide.inputPlaceholder')}
            placeholderTextColor={colors.textDim}
            selectionColor={colors.redBright}
            style={styles.input}
            multiline
            maxLength={500}
            returnKeyType="send"
          />
          <Pressable
            accessibilityLabel={t('guide.send')}
            onPress={() => void send()}
            disabled={!canSend}
            style={({ pressed }) => [
              styles.sendBtn,
              !canSend && { opacity: 0.4 },
              pressed && canSend && { opacity: 0.82, transform: [{ scale: 0.95 }] },
            ]}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" style={{ marginLeft: 2 }} />
          </Pressable>
        </View>
        <Text style={styles.disclaimer} numberOfLines={2}>
          {t('guide.disclaimer')}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topArea: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
    backgroundColor: colors.surface,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  botAvatarLg: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 21,
    letterSpacing: -0.4,
    color: colors.text,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 9,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: colors.textMuted,
    flex: 1,
  },
  promptsScroll: {
    marginHorizontal: -16,
    marginTop: 12,
  },
  promptsRow: {
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 2,
  },
  promptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptText: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    color: colors.textSoft,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  messageRowBot: {
    justifyContent: 'flex-start',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  botAvatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    marginBottom: 2,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleBot: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 5,
  },
  bubbleUser: {
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
    borderBottomRightRadius: 5,
  },
  bubbleText: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 20.5,
    color: colors.textSoft,
  },
  bubbleTextUser: {
    fontFamily: fonts.bodyMed,
    color: '#FFFFFF',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
  },
  typingText: {
    fontFamily: fonts.bodyMed,
    fontSize: 12,
    color: colors.textMuted,
  },
  composer: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.surface,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 96,
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'ios' ? 12 : 10,
    paddingBottom: Platform.OS === 'ios' ? 12 : 10,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.bodyMed,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderWidth: 1,
    borderColor: colors.redBright,
    ...shadow,
  },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 9.5,
    lineHeight: 13,
    color: colors.textDim,
    textAlign: 'center',
    marginTop: 8,
  },
});
