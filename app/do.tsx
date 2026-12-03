import React, { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { colors, radius, shadow, spacing } from '../src/theme';
import { matchCommand, SAMPLE_COMMANDS, TaskPlan } from '../src/engine';
import { classifyIntent } from '../src/services/intentRouter';
import { PhoneMock } from '../src/components/PhoneMock';
import { VoiceBar } from '../src/components/VoiceBar';
import { Card, PrimaryButton, useFontScale } from '../src/components/ui';
import { useSettings } from '../src/store';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Phase = 'idle' | 'asr' | 'plan' | 'run' | 'done';

const STAGES = [
  { icon: 'mic' as const, label: 'ASR', sub: 'Whisper' },
  { icon: 'sparkles' as const, label: 'Intent', sub: 'Gemini' },
  { icon: 'hand-left' as const, label: 'Dispatch', sub: 'Accessibility' },
];

export default function DoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const f = useFontScale();
  const ttsEnabled = useSettings((s) => s.ttsEnabled);

  const [phase, setPhase] = useState<Phase>('idle');
  const [plan, setPlan] = useState<TaskPlan | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [scene, setScene] = useState('home');
  const [highlight, setHighlight] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const cancelRef = useRef(false);

  async function run(text: string) {
    cancelRef.current = false;
    const p = matchCommand(text);
    setPlan(p);
    setDoneCount(0);
    setScene('home');
    setHighlight(undefined);
    setPhase('asr');
    await sleep(1300);
    if (cancelRef.current) return;
    setPhase('plan');
    await sleep(1300);
    if (cancelRef.current) return;
    setPhase('run');
    for (let i = 0; i < p.actions.length; i++) {
      if (cancelRef.current) return;
      const a = p.actions[i];
      setScene(a.scene);
      setHighlight(a.highlight);
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (a.kind === 'SPEAK' && ttsEnabled) {
        Speech.speak(a.detail.replace(/"/g, ''), { language: 'hi-IN', rate: 0.95 });
      }
      await sleep(1100);
      if (cancelRef.current) return;
      setDoneCount(i + 1);
    }
    setPhase('done');
  }

  async function handleCommand(text: string) {
    const cleaned = text.trim();
    if (!cleaned || busy) return;
    const result = await classifyIntent(cleaned);
    console.info(
      `[DoScreen] intent=${result.intent} confidence=${(result.confidence * 100).toFixed(1)}% route=${result.route}`
    );
    if (result.route !== '/do') {
      router.push({ pathname: result.route, params: { q: result.text } });
      return;
    }
    await run(result.text);
  }

  useEffect(() => {
    if (params.q) run(params.q);
    return () => {
      cancelRef.current = true;
      Speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.q]);

  const stageIdx = phase === 'asr' ? 0 : phase === 'plan' ? 1 : phase === 'run' || phase === 'done' ? 2 : -1;
  const busy = phase === 'asr' || phase === 'plan' || phase === 'run';

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>BOUNI DO</Text>
          <Text style={{ fontSize: f.xs, color: colors.textDim }}>Autonomous task execution</Text>
        </View>
        <View style={[styles.modeDot, { backgroundColor: colors.coralSoft }]}>
          <Ionicons name="flash" size={16} color={colors.coral} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Likhein… e.g. Netflix kholo"
            placeholderTextColor={colors.textFaint}
            style={[styles.input, { fontSize: f.md }]}
            editable={!busy}
          />
          <TouchableOpacity onPress={() => input.trim() && void handleCommand(input.trim())} disabled={busy || !input.trim()} style={[styles.goBtn, (busy || !input.trim()) && { opacity: 0.4 }]}>
            <Ionicons name="arrow-forward" size={18} color="#1B0E08" />
          </TouchableOpacity>
        </View>

        <View style={styles.stageRow}>
          {STAGES.map((s, i) => {
            const active = i === stageIdx && busy;
            const passed = stageIdx > i || phase === 'done';
            return (
              <View key={s.label} style={[styles.stage, active && { borderColor: colors.coral }, passed && { borderColor: colors.green }]}>
                <Ionicons name={s.icon} size={16} color={passed ? colors.green : active ? colors.coral : colors.textFaint} />
                <View>
                  <Text style={[styles.stageLabel, { fontSize: f.xs, color: active || passed ? colors.text : colors.textDim }]}>{s.label}</Text>
                  <Text style={{ fontSize: 10, color: colors.textFaint }}>{s.sub}</Text>
                </View>
                {active ? <ActivityIndicator size="small" color={colors.coral} /> : passed ? <Ionicons name="checkmark" size={14} color={colors.green} /> : null}
              </View>
            );
          })}
        </View>

        {phase === 'asr' && plan ? (
          <Card style={styles.transcript}>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>WHISPER TRANSCRIPT</Text>
            <Text style={{ fontSize: f.md, color: colors.text, marginTop: 6 }}>“{plan.transcript}”</Text>
          </Card>
        ) : null}
        {phase === 'plan' && plan ? (
          <Card style={styles.transcript}>
            <Text style={{ fontSize: f.xs, color: colors.textDim }}>GEMINI INTENT</Text>
            <Text style={{ fontSize: f.md, color: colors.amber, marginTop: 6, fontWeight: '700' }}>{plan.intent}</Text>
          </Card>
        ) : null}

        {plan ? (
          <View style={styles.split}>
            <PhoneMock scene={scene} highlight={highlight} />
            <Card style={styles.actionCard}>
              <Text style={{ fontSize: f.xs, color: colors.textDim, marginBottom: 8 }}>ACTION PLAN</Text>
              {plan.actions.map((a, i) => {
                const done = i < doneCount;
                const running = phase === 'run' && i === doneCount;
                return (
                  <View key={i} style={styles.actionRow}>
                    {done ? (
                      <Ionicons name="checkmark-circle" size={16} color={colors.green} />
                    ) : running ? (
                      <ActivityIndicator size="small" color={colors.coral} />
                    ) : (
                      <Ionicons name="ellipse-outline" size={16} color={colors.textFaint} />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: f.sm, fontWeight: '700', color: done || running ? colors.text : colors.textFaint }}>{a.label}</Text>
                      <Text style={{ fontSize: f.xs, color: colors.textDim }} numberOfLines={1}>{a.detail}</Text>
                    </View>
                  </View>
                );
              })}
            </Card>
          </View>
        ) : (
          <View style={styles.samples}>
            <Text style={{ fontSize: f.sm, color: colors.textDim, marginBottom: 8 }}>Try one of these:</Text>
            {SAMPLE_COMMANDS.map((s) => (
              <TouchableOpacity key={s.id} onPress={() => run(s.utterance)} style={styles.sampleRow}>
                <Ionicons name="chatbubble-ellipses" size={14} color={colors.coral} />
                <Text style={{ fontSize: f.sm, color: colors.text, flex: 1 }}>“{s.utterance}”</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {phase === 'done' ? (
          <View style={[styles.doneBanner, shadow.glow]}>
            <Ionicons name="checkmark-circle" size={22} color={colors.green} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>Kaam ho gaya!</Text>
              <Text style={{ fontSize: f.xs, color: colors.textDim }}>Task completed successfully.</Text>
            </View>
            <TouchableOpacity onPress={() => { setPhase('idle'); setPlan(null); }} style={styles.resetBtn}>
              <Text style={{ fontSize: f.sm, color: colors.coral, fontWeight: '700' }}>Naya kaam</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {phase === 'idle' ? (
          <VoiceBar
            placeholder="Ya boliye — Bouni sun rahi hai"
            samples={SAMPLE_COMMANDS.map((s) => s.utterance)}
            onResult={(t) => {
              setInput(t);
              void handleCommand(t);
            }}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  modeDot: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 40 },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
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
  goBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' },
  stageRow: { flexDirection: 'row', gap: 8 },
  stage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  stageLabel: { fontWeight: '700' },
  transcript: { borderColor: colors.borderStrong },
  split: { gap: spacing.lg, alignItems: 'center' },
  actionCard: { alignSelf: 'stretch' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  samples: { gap: 8 },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.green,
    padding: spacing.lg,
  },
  resetBtn: { paddingHorizontal: 8 },
});
