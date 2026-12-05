import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../src/theme';
import { Card, Chip, SectionTitle, Toggle, useFontScale } from '../src/components/ui';
import { DEFAULT_ROUTER_URL, useSettings } from '../src/store';
import { BouniAvatar } from '../src/components/BouniAvatar';
import { checkRouterHealth, RouterHealthResult } from '../src/services/intentRouter';

const STACK = [
  { icon: 'mic' as const, name: 'Whisper ASR', role: 'multi-dialect speech → text' },
  { icon: 'sparkles' as const, name: 'Gemini LLM', role: 'intent → action list' },
  { icon: 'eye' as const, name: 'OmniParser', role: 'screen grounding (x, y)' },
  { icon: 'hand-left' as const, name: 'AccessibilityService', role: 'gesture dispatch' },
  { icon: 'volume-high' as const, name: 'Piper TTS', role: 'localized voice output' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const f = useFontScale();
  const {
    largeText,
    ttsEnabled,
    language,
    routerUrl,
    toggleLargeText,
    toggleTts,
    setLanguage,
    setRouterUrl,
    resetRouterUrl,
  } = useSettings();

  const [draftUrl, setDraftUrl] = useState(routerUrl);
  const [testing, setTesting] = useState(false);
  const [health, setHealth] = useState<RouterHealthResult | null>(null);

  useEffect(() => {
    setDraftUrl(routerUrl);
  }, [routerUrl]);

  async function saveAndTest() {
    setRouterUrl(draftUrl);
    setTesting(true);
    try {
      const result = await checkRouterHealth(draftUrl);
      setHealth(result);
    } finally {
      setTesting(false);
    }
  }

  function handleReset() {
    resetRouterUrl();
    setDraftUrl(DEFAULT_ROUTER_URL);
    setHealth(null);
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <SectionTitle title="Accessibility" subtitle="Har nazar ke liye aasan" />
        <Card style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: f.md, fontWeight: '700', color: colors.text }}>Bara text</Text>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>Larger text for elderly users</Text>
          </View>
          <Toggle value={largeText} onChange={toggleLargeText} />
        </Card>
        <Card style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: f.md, fontWeight: '700', color: colors.text }}>Bouni ki awaaz (TTS)</Text>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>Spoken instructions in local language</Text>
          </View>
          <Toggle value={ttsEnabled} onChange={toggleTts} />
        </Card>

        <SectionTitle title="Language" subtitle="Primary instruction language" />
        <View style={styles.langRow}>
          <Chip label="Roman Urdu" active={language === 'urdu'} onPress={() => setLanguage('urdu')} color={colors.coral} />
          <Chip label="English" active={language === 'english'} onPress={() => setLanguage('english')} color={colors.blue} />
        </View>
        <Text style={{ fontSize: f.xs, color: colors.textFaint }}>
          Bouni samajhti hai: Urdu · Pashto · Hindko · English (“Urlish”) — code-switched speech welcome.
        </Text>

        <SectionTitle
          title="Router Backend (Mobile LAN)"
          subtitle="Use laptop LAN IP when testing on Android Expo Go"
        />
        <Card style={styles.routerCard}>
          <TextInput
            value={draftUrl}
            onChangeText={setDraftUrl}
            placeholder="http://192.168.1.42:8000"
            placeholderTextColor={colors.textFaint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={[styles.urlInput, { fontSize: f.sm }]}
          />
          <View style={styles.urlActions}>
            <TouchableOpacity
              onPress={() => void saveAndTest()}
              disabled={testing}
              activeOpacity={0.85}
              style={styles.testBtn}
            >
              {testing ? (
                <ActivityIndicator size="small" color="#1B0E08" />
              ) : (
                <Ionicons name="pulse" size={16} color="#1B0E08" />
              )}
              <Text style={{ fontSize: f.sm, fontWeight: '800', color: '#1B0E08' }}>
                {testing ? 'Testing…' : 'Save & Test'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
              <Text style={{ fontSize: f.sm, fontWeight: '700', color: colors.textDim }}>Reset</Text>
            </TouchableOpacity>
          </View>
          {health ? (
            <View style={styles.healthRow}>
              <Ionicons
                name={health.ok ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={health.ok ? colors.green : colors.amber}
              />
              <Text style={{ fontSize: f.xs, color: health.ok ? colors.green : colors.amber, flex: 1 }}>
                {health.ok
                  ? `Connected to ${health.url} (${health.latencyMs} ms)`
                  : `${health.error ?? 'Unreachable'} — offline fallback active`}
              </Text>
            </View>
          ) : null}
          <Text style={{ fontSize: f.xs, color: colors.textFaint }}>
            On your laptop run serve.py, find your IP (ip addr / hostname -I), and keep phone + laptop on the same Wi-Fi.
          </Text>
        </Card>

        <SectionTitle title="Under the hood" subtitle="Unified cross-platform core (simulated in MVP)" />
        {STACK.map((s) => (
          <Card key={s.name} style={styles.stackRow}>
            <View style={styles.stackIcon}>
              <Ionicons name={s.icon} size={16} color={colors.violet} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: f.sm, fontWeight: '700', color: colors.text }}>{s.name}</Text>
              <Text style={{ fontSize: f.xs, color: colors.textDim }}>{s.role}</Text>
            </View>
          </Card>
        ))}

        <Card style={styles.about}>
          <BouniAvatar size={44} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>BOUNI AI v1.0</Text>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>
              Cross-platform multimodal personal agent & digital inclusion companion. Android + Windows unified core.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  body: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  langRow: { flexDirection: 'row', gap: 8 },
  routerCard: { gap: 10 },
  urlInput: {
    backgroundColor: colors.cardSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontWeight: '600',
  },
  urlActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.coral,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSoft,
  },
  healthRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stackRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  stackIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' },
  about: { flexDirection: 'row', gap: 12, alignItems: 'center', borderColor: colors.borderStrong },
});
