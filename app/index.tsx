import React from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../src/theme';
import { BouniAvatar } from '../src/components/BouniAvatar';
import { VoiceBar } from '../src/components/VoiceBar';
import { useFontScale } from '../src/components/ui';
import { useProtect } from '../src/store';
import { SAMPLE_COMMANDS } from '../src/engine';

const MODES = [
  {
    route: '/do',
    icon: 'flash' as const,
    tint: colors.coral,
    soft: colors.coralSoft,
    title: 'BOUNI DO',
    desc: 'Kaam khud kar deti hoon — apps kholna, search, messages.',
    en: 'Autonomous task execution',
  },
  {
    route: '/guide',
    icon: 'bulb' as const,
    tint: colors.amber,
    soft: colors.amberSoft,
    title: 'BOUNI GUIDE',
    desc: 'Qadam ba qadam sikhati hoon, glowing rings ke saath.',
    en: 'Interactive digital literacy',
  },
  {
    route: '/protect',
    icon: 'shield-checkmark' as const,
    tint: colors.green,
    soft: colors.greenSoft,
    title: 'BOUNI PROTECT',
    desc: 'Fraud aur phishing se har waqt hifazat.',
    en: 'Automated safety & threat prevention',
  },
];

const HOME_SAMPLES = [
  ...SAMPLE_COMMANDS.map((s) => s.utterance),
  'Mujhe WhatsApp use karna sikhao',
  'Ye link safe hai ya fraud hai?',
  'Aj mausam kiven da ae?',
];

export default function Home() {
  const router = useRouter();
  const f = useFontScale();
  const blocked = useProtect((s) => s.blocked);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BouniAvatar size={52} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>Assalam-o-Alaikum!</Text>
            <Text style={{ fontSize: f.sm, color: colors.textDim }}>Main hoon Bouni — aapki digital saheli.</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.gear}>
            <Ionicons name="settings-outline" size={22} color={colors.textDim} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, shadow.card]}>
          <Text style={[styles.heroTitle, { fontSize: f.lg }]}>
            Screen par jo hai main <Text style={{ color: colors.amber }}>dekh</Text> sakti hoon,{' '}
            <Text style={{ color: colors.coral }}>sun</Text> sakti hoon, aur{' '}
            <Text style={{ color: colors.green }}>hifazat</Text> kar sakti hoon.
          </Text>
          <Text style={[styles.heroSub, { fontSize: f.sm }]}>
            I see your screen, understand your dialect, and keep you safe.
          </Text>
        </View>

        <View style={styles.modes}>
          {MODES.map((m) => (
            <TouchableOpacity key={m.route} activeOpacity={0.85} onPress={() => router.push(m.route as any)} style={[styles.modeCard, shadow.card]}>
              <View style={[styles.modeIcon, { backgroundColor: m.soft }]}>
                <Ionicons name={m.icon} size={24} color={m.tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: f.lg, fontWeight: '800', color: colors.text }}>{m.title}</Text>
                <Text style={{ fontSize: f.sm, color: colors.textDim, marginTop: 2 }}>{m.desc}</Text>
                <Text style={{ fontSize: f.xs, color: colors.textFaint, marginTop: 4 }}>{m.en}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.coral, fontSize: f.xl }]}>{SAMPLE_COMMANDS.length * 12}</Text>
            <Text style={[styles.statLabel, { fontSize: f.xs }]}>tasks done</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.amber, fontSize: f.xl }]}>3</Text>
            <Text style={[styles.statLabel, { fontSize: f.xs }]}>lessons</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.green, fontSize: f.xl }]}>{blocked}</Text>
            <Text style={[styles.statLabel, { fontSize: f.xs }]}>threats blocked</Text>
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push('/companion')} style={[styles.companionRow, shadow.card]}>
          <Ionicons name="chatbubbles" size={22} color={colors.violet} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>Bouni se baat karein</Text>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>Multilingual companion chat</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <VoiceBar
          placeholder="Bouni se boliye… e.g. “Netflix kholo”"
          samples={HOME_SAMPLES}
          onRoute={(result, meta) =>
            router.push({
              pathname: result.route,
              params: { q: result.text, voice: meta?.fromVoice ? '1' : '0' },
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  body: { padding: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xl },
  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroTitle: { color: colors.text, fontWeight: '700', lineHeight: 26 },
  heroSub: { color: colors.textDim, marginTop: 8 },
  modes: { gap: spacing.md },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontWeight: '800' },
  statLabel: { color: colors.textDim, marginTop: 2 },
  companionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: { padding: spacing.xl, paddingTop: spacing.sm },
});
