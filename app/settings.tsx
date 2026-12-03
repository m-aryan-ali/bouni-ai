import React from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../src/theme';
import { Card, Chip, SectionTitle, Toggle, useFontScale } from '../src/components/ui';
import { useSettings } from '../src/store';
import { BouniAvatar } from '../src/components/BouniAvatar';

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
  const { largeText, ttsEnabled, language, toggleLargeText, toggleTts, setLanguage } = useSettings();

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
  stackRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  stackIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' },
  about: { flexDirection: 'row', gap: 12, alignItems: 'center', borderColor: colors.borderStrong },
});
