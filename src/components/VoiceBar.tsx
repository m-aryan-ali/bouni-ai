import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { classifyIntent, IntentRouterResponse } from '../services/intentRouter';
import { SpeechSession, startSpeechCapture } from '../services/speech';
import { useSettings } from '../store';
import { colors, radius } from '../theme';
import { useFontScale } from './ui';

const BADGE_COLORS: Record<IntentRouterResponse['intent'], string> = {
  DO: colors.coral,
  GUIDE: colors.amber,
  PROTECT: colors.green,
  UNKNOWN: colors.violet,
};

export interface SubmissionMeta {
  fromVoice: boolean;
}

/** Real Web Speech API microphone + text command bar connected to the BOUNI intent router. */
export function VoiceBar({
  placeholder,
  onResult,
  onRoute,
}: {
  placeholder: string;
  onResult?: (text: string, meta?: SubmissionMeta) => void;
  onRoute?: (result: IntentRouterResponse, meta?: SubmissionMeta) => void;
  samples?: string[];
}) {
  const f = useFontScale();
  const appLanguage = useSettings((s) => s.language);
  const [speechLang, setSpeechLang] = useState<'en-US' | 'ur-PK'>(
    appLanguage === 'english' ? 'en-US' : 'ur-PK'
  );
  const [listening, setListening] = useState(false);
  const [routing, setRouting] = useState(false);
  const [draft, setDraft] = useState('');
  const [interim, setInterim] = useState('');
  const [statusHint, setStatusHint] = useState<string | null>(null);
  const [lastMatch, setLastMatch] = useState<IntentRouterResponse | null>(null);
  const wave = useRef(new Animated.Value(0)).current;
  const sessionRef = useRef<SpeechSession | null>(null);
  const inputRef = useRef<TextInput | null>(null);

  useEffect(() => {
    setSpeechLang(appLanguage === 'english' ? 'en-US' : 'ur-PK');
  }, [appLanguage]);

  const handleSubmission = useCallback(
    async (rawText: string, fromVoice: boolean) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;
      setStatusHint(null);

      if (onRoute) {
        setRouting(true);
        try {
          const result = await classifyIntent(cleaned);
          setLastMatch(result);
          console.info(
            `[VoiceBar] intent=${result.intent} confidence=${(result.confidence * 100).toFixed(1)}% route=${result.route} source=${result.source} via=${fromVoice ? 'voice' : 'text'}`
          );
          onRoute(result, { fromVoice });
        } finally {
          setRouting(false);
        }
        return;
      }

      onResult?.(cleaned, { fromVoice });
    },
    [onResult, onRoute]
  );

  useEffect(() => {
    if (!listening) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(wave, { toValue: 0, duration: 350, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [listening, wave]);

  useEffect(() => {
    return () => {
      sessionRef.current?.abort();
      sessionRef.current = null;
    };
  }, []);

  const focusInput = useCallback(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  const toggleMic = useCallback(() => {
    if (routing) return;

    if (listening) {
      sessionRef.current?.stop();
      setListening(false);
      return;
    }

    setStatusHint(null);
    setInterim('');
    setListening(true);

    const session = startSpeechCapture({
      lang: speechLang,
      onInterim: (transcript) => {
        setInterim(transcript);
      },
      onFinal: (transcript) => {
        sessionRef.current = null;
        setListening(false);
        setInterim('');
        setDraft(transcript);
        void handleSubmission(transcript, true);
      },
      onUnavailable: (reason) => {
        sessionRef.current = null;
        setListening(false);
        setInterim('');
        if (reason === 'no-speech') {
          setStatusHint('No speech heard — try again or type below');
        } else if (reason === 'unsupported' && Platform.OS !== 'web') {
          setStatusHint('Expo Go mic unavailable — type command below (or use Web for browser mic)');
        } else {
          setStatusHint('Mic unavailable — type below');
        }
        focusInput();
      },
      onEnd: () => {
        sessionRef.current = null;
        setListening(false);
      },
    });

    if (session) {
      sessionRef.current = session;
    }
  }, [focusInput, handleSubmission, listening, routing, speechLang]);

  function submitDraft() {
    const cleaned = draft.trim();
    if (!cleaned || listening || routing) return;
    setDraft('');
    void handleSubmission(cleaned, false);
  }

  const scale = wave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });

  return (
    <View style={styles.container}>
      <View style={styles.wrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={toggleMic}
          style={[styles.mic, listening && styles.micActive]}
          accessibilityLabel={listening ? 'Stop listening' : 'Speak to Bouni'}
        >
          <Animated.View style={{ transform: [{ scale: listening ? scale : 1 }] }}>
            <Ionicons name={listening ? 'pulse' : 'mic'} size={26} color={listening ? '#1B0E08' : '#fff'} />
          </Animated.View>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          {listening ? (
            <Text style={[styles.hint, { fontSize: f.md, color: colors.amber }]} numberOfLines={2}>
              {interim ? `Listening: “${interim}”` : 'Listening...'}
            </Text>
          ) : (
            <TextInput
              ref={inputRef}
              value={draft}
              onChangeText={(val) => {
                setDraft(val);
                if (statusHint) setStatusHint(null);
              }}
              placeholder={placeholder}
              placeholderTextColor={colors.textDim}
              style={[styles.input, { fontSize: f.md }]}
              returnKeyType="send"
              onSubmitEditing={submitDraft}
              editable={!routing}
            />
          )}
        </View>

        <TouchableOpacity
          onPress={() => setSpeechLang((prev) => (prev === 'en-US' ? 'ur-PK' : 'en-US'))}
          style={styles.langPill}
          accessibilityLabel="Switch speech recognition language"
        >
          <Text style={styles.langPillText}>{speechLang === 'ur-PK' ? 'UR' : 'EN'}</Text>
        </TouchableOpacity>

        {routing ? (
          <ActivityIndicator size="small" color={colors.coral} />
        ) : draft.trim() && !listening ? (
          <TouchableOpacity
            onPress={submitDraft}
            style={styles.sendBtn}
            accessibilityLabel="Send command to Bouni"
          >
            <Ionicons name="arrow-forward" size={18} color="#1B0E08" />
          </TouchableOpacity>
        ) : null}
      </View>

      {statusHint ? (
        <View style={styles.badgeRow}>
          <Ionicons name="information-circle-outline" size={13} color={colors.amber} />
          <Text style={[styles.badgeText, { fontSize: f.xs, color: colors.amber }]}>{statusHint}</Text>
        </View>
      ) : null}

      {lastMatch ? (
        <View style={styles.badgeRow}>
          <View style={[styles.badgeDot, { backgroundColor: BADGE_COLORS[lastMatch.intent] }]} />
          <Text style={[styles.badgeText, { fontSize: f.xs }]}>
            {lastMatch.intent} · {Math.round(lastMatch.confidence * 100)}% → {lastMatch.route}
            {lastMatch.source === 'fallback' ? ' (offline)' : ''}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    paddingRight: 12,
  },
  mic: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micActive: { backgroundColor: colors.amber },
  hint: { color: colors.textDim, fontWeight: '600' },
  input: {
    color: colors.text,
    fontWeight: '600',
    paddingVertical: 6,
  },
  langPill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  langPillText: {
    color: colors.textDim,
    fontSize: 11,
    fontWeight: '800',
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    color: colors.textFaint,
    fontWeight: '600',
  },
});
