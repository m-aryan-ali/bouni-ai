import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BouniAvatar } from '../src/components/BouniAvatar';
import { Chip, useFontScale } from '../src/components/ui';
import {
  ChatMessage,
  buildRouteHandoffMessage,
  detectConversationalLanguage,
  generateCompanionReply,
  resolveFollowUpRedirect,
} from '../src/services/companionResponder';
import { classifyIntent } from '../src/services/intentRouter';
import { SpeechSession, speakOut, startSpeechCapture, stopSpeaking } from '../src/services/speech';
import { useSettings } from '../src/store';
import { colors, radius, spacing } from '../src/theme';

const QUICK = [
  'Salam Bouni, kya haal hai?',
  'Mujhe email likhna batao',
  'Mera bank OTP maanga ja raha hai',
  'Mujhe ek mazeedar joke sunao',
];

export default function CompanionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; voice?: string }>();
  const f = useFontScale();
  const { ttsEnabled, toggleTts, language } = useSettings();

  const [msgs, setMsgs] = useState<ChatMessage[]>([
    {
      id: 0,
      who: 'bouni',
      text: 'Assalam-o-Alaikum! Main Bouni hoon — aapki saheli, teacher, aur bodyguard. Boliye, kya madad karoon?',
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [micHint, setMicHint] = useState<string | null>(null);

  const nextId = useRef(1);
  const msgsRef = useRef<ChatMessage[]>(msgs);
  const lastQueryRef = useRef<string | undefined>(undefined);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionRef = useRef<SpeechSession | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const inputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    msgsRef.current = msgs;
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [msgs, typing]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      sessionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const navigateWithHandoff = useCallback(
    (route: '/do' | '/guide' | '/protect', query: string, ackText: string, fromVoice: boolean) => {
      const bouniMsg: ChatMessage = { id: nextId.current++, who: 'bouni', text: ackText };
      setTyping(false);
      setMsgs((prev) => [...prev, bouniMsg]);

      if (ttsEnabled || fromVoice) {
        const detected = detectConversationalLanguage(ackText);
        speakOut(ackText, detected === 'english' ? 'english' : 'urdu');
      }

      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      navTimerRef.current = setTimeout(() => {
        router.push({
          pathname: route,
          params: { q: query, voice: fromVoice ? '1' : undefined },
        });
      }, 650);
    },
    [router, ttsEnabled]
  );

  const send = useCallback(
    async (text: string, fromVoice = false) => {
      const clean = text.trim();
      if (!clean) return;
      setInput('');
      setMicHint(null);

      const priorHistory = msgsRef.current;
      const userMsg: ChatMessage = { id: nextId.current++, who: 'user', text: clean };
      const snapshot = [...priorHistory, userMsg];
      msgsRef.current = snapshot;
      setMsgs(snapshot);
      setTyping(true);

      // 1. Check if this is a multi-turn confirmation ("yes", "teach me", "kar do") for a prior topic
      const followUp = resolveFollowUpRedirect(clean, priorHistory);
      if (followUp) {
        navigateWithHandoff(followUp.route, followUp.query, followUp.ackText, fromVoice);
        return;
      }

      // 2. Run live intent classification first so DO, GUIDE, and PROTECT auto-navigate
      const routed = await classifyIntent(clean);
      if (routed.route !== '/companion') {
        const ackText = buildRouteHandoffMessage(routed.route, clean);
        navigateWithHandoff(routed.route, clean, ackText, fromVoice);
        return;
      }

      // 3. Otherwise handle as conversational chat inside Companion
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const replyText = generateCompanionReply(clean, snapshot);
        const bouniMsg: ChatMessage = { id: nextId.current++, who: 'bouni', text: replyText };
        setTyping(false);
        setMsgs((prev) => [...prev, bouniMsg]);

        if (ttsEnabled || fromVoice) {
          const detected = detectConversationalLanguage(replyText);
          speakOut(replyText, detected === 'english' ? 'english' : 'urdu');
        }
      }, 450);
    },
    [navigateWithHandoff, ttsEnabled]
  );

  useEffect(() => {
    if (params.q && params.q !== lastQueryRef.current) {
      lastQueryRef.current = params.q;
      void send(params.q, params.voice === '1');
    }
  }, [params.q, params.voice, send]);

  const toggleMic = useCallback(() => {
    if (listening) {
      sessionRef.current?.stop();
      setListening(false);
      return;
    }

    setMicHint(null);
    setListening(true);
    const session = startSpeechCapture({
      lang: language === 'english' ? 'en-US' : 'ur-PK',
      onInterim: (transcript) => setInput(transcript),
      onFinal: (transcript) => {
        sessionRef.current = null;
        setListening(false);
        void send(transcript, true);
      },
      onUnavailable: (reason) => {
        sessionRef.current = null;
        setListening(false);
        setMicHint(reason === 'no-speech' ? 'No speech heard — try again or type below' : 'Mic unavailable — type below');
        setTimeout(() => inputRef.current?.focus(), 60);
      },
      onEnd: () => {
        sessionRef.current = null;
        setListening(false);
      },
    });
    if (session) sessionRef.current = session;
  }, [language, listening, send]);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            stopSpeaking();
            router.back();
          }}
          style={styles.back}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <BouniAvatar size={40} speaking={typing} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: f.lg, fontWeight: '800', color: colors.text }}>Bouni Companion</Text>
          <Text style={{ fontSize: f.xs, color: colors.green }}>● sun rahi hai — multilingual</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            if (ttsEnabled) stopSpeaking();
            toggleTts();
          }}
          style={styles.ttsBtn}
          accessibilityLabel={ttsEnabled ? 'Mute voice replies' : 'Enable voice replies'}
        >
          <Ionicons
            name={ttsEnabled ? 'volume-high' : 'volume-mute'}
            size={18}
            color={ttsEnabled ? colors.violet : colors.textDim}
          />
        </TouchableOpacity>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {msgs.map((m) => (
          <View key={m.id} style={[styles.bubbleWrap, m.who === 'user' && { alignItems: 'flex-end' }]}>
            <View style={[styles.bubble, m.who === 'user' ? styles.bubbleUser : styles.bubbleBouni]}>
              <Text style={{ fontSize: f.md, color: colors.text, lineHeight: 22 }}>{m.text}</Text>
            </View>
          </View>
        ))}
        {typing ? (
          <View style={styles.bubbleWrap}>
            <View style={[styles.bubble, styles.bubbleBouni]}>
              <View style={styles.typingRow}>
                <Ionicons name="ellipsis-horizontal" size={18} color={colors.textDim} />
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {micHint ? (
          <Text style={{ fontSize: f.xs, color: colors.amber, paddingHorizontal: 6 }}>{micHint}</Text>
        ) : null}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 40 }}
          contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
        >
          {QUICK.map((q) => (
            <Chip key={q} label={q} onPress={() => void send(q)} />
          ))}
        </ScrollView>
        <View style={styles.inputRow}>
          <TouchableOpacity
            onPress={toggleMic}
            style={[styles.micBtn, listening && styles.micBtnActive]}
            accessibilityLabel={listening ? 'Stop voice input' : 'Speak to Bouni Companion'}
          >
            <Ionicons name={listening ? 'pulse' : 'mic'} size={18} color={listening ? '#1B0E08' : '#fff'} />
          </TouchableOpacity>
          <TextInput
            ref={inputRef}
            value={input}
            onChangeText={(val) => {
              setInput(val);
              if (micHint) setMicHint(null);
            }}
            placeholder={listening ? 'Listening...' : 'Likhein ya boliye…'}
            placeholderTextColor={colors.textFaint}
            style={[styles.input, { fontSize: f.md }]}
            onSubmitEditing={() => void send(input)}
          />
          <TouchableOpacity onPress={() => void send(input)} style={styles.sendBtn}>
            <Ionicons name="send" size={18} color="#1B0E08" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ttsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  body: { padding: spacing.xl, gap: 10, paddingBottom: 16 },
  bubbleWrap: { alignItems: 'flex-start' },
  bubble: { maxWidth: '85%', borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleBouni: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 6,
  },
  bubbleUser: {
    backgroundColor: colors.coralSoft,
    borderWidth: 1,
    borderColor: colors.coral,
    borderBottomRightRadius: 6,
  },
  typingRow: { paddingVertical: 2 },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: 8 },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  micBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: colors.amber,
  },
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
