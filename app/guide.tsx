import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BouniAvatar } from '../src/components/BouniAvatar';
import { PhoneMock } from '../src/components/PhoneMock';
import { Card, Chip, PrimaryButton, useFontScale } from '../src/components/ui';
import { VoiceBar } from '../src/components/VoiceBar';
import { GUIDE_LESSONS, GuideLesson } from '../src/engine';
import { buildGuideLesson, parseGuideVoiceCommand } from '../src/services/guidePlanner';
import { SpeechSession, speakOut, startSpeechCapture, stopSpeaking } from '../src/services/speech';
import { useSettings } from '../src/store';
import { colors, radius, shadow, spacing } from '../src/theme';

const LESSON_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  paperclip: 'attach',
  video: 'videocam',
  mic: 'mic',
  wallet: 'wallet',
  call: 'call',
  settings: 'settings',
  download: 'cloud-download',
  ban: 'ban',
  book: 'book',
};

const VOICE_GUIDE_SAMPLES = [
  'EasyPaisa se bijli ka bill kaise dein?',
  'SIM ka balance kaise check karein?',
  'Wi-Fi kaise connect karein?',
  'WhatsApp par voice message kaise bhejte hain?',
];

export default function GuideScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; voice?: string }>();
  const f = useFontScale();
  const { ttsEnabled, language } = useSettings();

  const [lesson, setLesson] = useState<GuideLesson | null>(null);
  const [step, setStep] = useState(0);
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceCommandStatus, setVoiceCommandStatus] = useState<string | null>(null);

  const lastQueryRef = useRef<string | undefined>(undefined);
  const cmdSessionRef = useRef<SpeechSession | null>(null);

  const openLessonForQuery = useCallback((query: string) => {
    const built = buildGuideLesson(query);
    setLesson(built);
    setStep(0);
    setVoiceCommandStatus(null);
  }, []);

  useEffect(() => {
    if (params.q && params.q !== lastQueryRef.current) {
      lastQueryRef.current = params.q;
      openLessonForQuery(params.q);
    }
  }, [params.q, openLessonForQuery]);

  const current = lesson?.steps[step];

  const speakCurrentStep = useCallback(() => {
    if (!current) return;
    const textToSpeak = language === 'english' ? current.english : current.tts;
    speakOut(textToSpeak, language);
  }, [current, language]);

  useEffect(() => {
    if (!current || !ttsEnabled) return;
    speakCurrentStep();
    return () => {
      stopSpeaking();
    };
  }, [current, ttsEnabled, speakCurrentStep]);

  useEffect(() => {
    return () => {
      cmdSessionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const last = lesson ? step === lesson.steps.length - 1 : false;

  const finishLesson = useCallback(() => {
    cmdSessionRef.current?.abort();
    stopSpeaking();
    setVoiceActive(false);
    setVoiceCommandStatus(null);
    setLesson(null);
    setStep(0);
  }, []);

  const triggerStepVoiceCommand = useCallback(() => {
    if (voiceActive) {
      cmdSessionRef.current?.stop();
      setVoiceActive(false);
      return;
    }

    setVoiceCommandStatus('Listening — say "Next step", "Repeat", or "Done"…');
    setVoiceActive(true);
    const session = startSpeechCapture({
      lang: language === 'english' ? 'en-US' : 'ur-PK',
      onInterim: (t) => setVoiceCommandStatus(`Heard: “${t}”`),
      onFinal: (transcript) => {
        cmdSessionRef.current = null;
        setVoiceActive(false);
        const action = parseGuideVoiceCommand(transcript);
        if (action === 'next') {
          setVoiceCommandStatus(`Heard “${transcript}” → Next step`);
          if (lesson && step < lesson.steps.length - 1) {
            setStep((s) => s + 1);
          } else {
            finishLesson();
          }
        } else if (action === 'repeat') {
          setVoiceCommandStatus(`Heard “${transcript}” → Repeating step`);
          speakCurrentStep();
        } else if (action === 'prev') {
          setVoiceCommandStatus(`Heard “${transcript}” → Previous step`);
          setStep((s) => Math.max(0, s - 1));
        } else if (action === 'done') {
          finishLesson();
        } else {
          openLessonForQuery(transcript);
        }
      },
      onUnavailable: (reason) => {
        cmdSessionRef.current = null;
        setVoiceActive(false);
        setVoiceCommandStatus(
          reason === 'no-speech'
            ? 'No speech heard — tap Next step, Repeat, or Done below'
            : 'Mic unavailable — use the step buttons below'
        );
      },
      onEnd: () => {
        cmdSessionRef.current = null;
        setVoiceActive(false);
      },
    });

    if (session) cmdSessionRef.current = session;
  }, [finishLesson, language, lesson, openLessonForQuery, speakCurrentStep, step, voiceActive]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (lesson ? finishLesson() : router.back())}
          style={styles.back}
        >
          <Ionicons name={lesson ? 'close' : 'arrow-back'} size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>BOUNI GUIDE</Text>
          <Text style={{ fontSize: f.xs, color: colors.textDim }}>Interactive digital literacy</Text>
        </View>
        <View style={[styles.modeDot, { backgroundColor: colors.amberSoft }]}>
          <Ionicons name="bulb" size={16} color={colors.amber} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {!lesson ? (
          <>
            <Card style={styles.intro}>
              <BouniAvatar size={44} />
              <Text style={{ fontSize: f.md, color: colors.text, flex: 1, lineHeight: 22 }}>
                Main sikhati hoon — quick topic chunein ya Talk to Guide se koi bhi sawal poochein!
              </Text>
            </Card>

            {GUIDE_LESSONS.map((l) => (
              <TouchableOpacity
                key={l.id}
                activeOpacity={0.85}
                onPress={() => {
                  setLesson(l);
                  setStep(0);
                }}
                style={[styles.lessonCard, shadow.card]}
              >
                <View style={[styles.lessonIcon, { backgroundColor: colors.amberSoft }]}>
                  <Ionicons name={LESSON_ICONS[l.icon] ?? 'book'} size={22} color={colors.amber} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: f.lg, fontWeight: '800', color: colors.text }}>{l.title}</Text>
                  <Text style={{ fontSize: f.sm, color: colors.textDim }}>{l.subtitle}</Text>
                  <Text style={{ fontSize: f.xs, color: colors.textFaint, marginTop: 4 }}>
                    {l.steps.length} aasan qadam
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
              </TouchableOpacity>
            ))}

            <Card style={[styles.voiceGuideCard, shadow.card]}>
              <View style={styles.voiceGuideHead}>
                <Ionicons name="mic-circle" size={22} color={colors.amber} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>
                    Voice Guide Mode — Talk to Guide
                  </Text>
                  <Text style={{ fontSize: f.xs, color: colors.textDim }}>
                    Ask how to do any task and walk through numbered steps aloud.
                  </Text>
                </View>
              </View>

              <VoiceBar
                placeholder="Ask any how-to… e.g. EasyPaisa bill or SIM balance"
                onResult={(text) => openLessonForQuery(text)}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingTop: 4 }}
              >
                {VOICE_GUIDE_SAMPLES.map((q) => (
                  <Chip key={q} label={q} onPress={() => openLessonForQuery(q)} />
                ))}
              </ScrollView>
            </Card>
          </>
        ) : (
          <>
            <View style={styles.progressRow}>
              {lesson.steps.map((_, i) => (
                <View key={i} style={[styles.dot, i <= step && { backgroundColor: colors.amber }]} />
              ))}
              <Text style={{ fontSize: f.xs, color: colors.textDim, marginLeft: 'auto' }}>
                Step {step + 1}/{lesson.steps.length}
              </Text>
            </View>

            <View style={styles.lessonHeaderCard}>
              <View style={[styles.lessonIcon, { backgroundColor: colors.amberSoft }]}>
                <Ionicons name={LESSON_ICONS[lesson.icon] ?? 'book'} size={20} color={colors.amber} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>{lesson.title}</Text>
                <Text style={{ fontSize: f.xs, color: colors.textDim }}>{lesson.subtitle}</Text>
              </View>
            </View>

            {lesson.scene !== 'custom' ? (
              <PhoneMock scene={lesson.scene} highlight={current?.highlight} />
            ) : null}

            {current ? (
              <Card style={[styles.stepCard, shadow.card]}>
                <View style={styles.stepRow}>
                  <BouniAvatar size={40} speaking={ttsEnabled} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: f.xs, fontWeight: '800', color: colors.amber, marginBottom: 4 }}>
                      STEP {step + 1} OF {lesson.steps.length}
                    </Text>
                    <Text style={{ fontSize: f.lg, fontWeight: '700', color: colors.text, lineHeight: 26 }}>
                      {language === 'english' ? current.english : current.urdu}
                    </Text>
                    <Text style={{ fontSize: f.sm, color: colors.textDim, marginTop: 4 }}>
                      {language === 'english' ? current.urdu : current.english}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={speakCurrentStep}
                    style={styles.speakBtn}
                    accessibilityLabel="Repeat step aloud"
                  >
                    <Ionicons name="volume-high" size={18} color={colors.amber} />
                  </TouchableOpacity>
                </View>
              </Card>
            ) : null}

            <Card style={styles.checklistCard}>
              <Text style={{ fontSize: f.xs, fontWeight: '800', color: colors.textDim, marginBottom: 4 }}>
                ALL STEPS
              </Text>
              {lesson.steps.map((s, idx) => {
                const isCurrent = idx === step;
                const isDone = idx < step;
                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => setStep(idx)}
                    style={[styles.checklistRow, isCurrent && styles.checklistRowActive]}
                  >
                    <View
                      style={[
                        styles.stepNumber,
                        isCurrent && { backgroundColor: colors.amber },
                        isDone && { backgroundColor: colors.greenSoft },
                      ]}
                    >
                      {isDone ? (
                        <Ionicons name="checkmark" size={13} color={colors.green} />
                      ) : (
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '800',
                            color: isCurrent ? '#1B0E08' : colors.textDim,
                          }}
                        >
                          {idx + 1}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: f.sm,
                        color: isCurrent ? colors.text : colors.textDim,
                        fontWeight: isCurrent ? '700' : '500',
                      }}
                    >
                      {language === 'english' ? s.english : s.urdu}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </Card>

            <TouchableOpacity
              onPress={triggerStepVoiceCommand}
              style={[styles.voiceCmdBtn, voiceActive && styles.voiceCmdBtnActive]}
              accessibilityLabel="Voice step control"
            >
              <Ionicons
                name={voiceActive ? 'pulse' : 'mic'}
                size={18}
                color={voiceActive ? '#1B0E08' : colors.amber}
              />
              <Text
                style={{
                  fontSize: f.sm,
                  fontWeight: '800',
                  color: voiceActive ? '#1B0E08' : colors.amber,
                }}
              >
                {voiceActive ? 'Listening… say Next step, Repeat, or Done' : 'Voice Command (Next step / Repeat / Done)'}
              </Text>
            </TouchableOpacity>
            {voiceCommandStatus ? (
              <Text style={{ fontSize: f.xs, color: colors.textDim, textAlign: 'center' }}>
                {voiceCommandStatus}
              </Text>
            ) : null}

            {last ? (
              <View style={[styles.doneBanner, shadow.glow]}>
                <Ionicons name="ribbon" size={22} color={colors.amber} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>
                    Shabash! Aap ne seekh liya.
                  </Text>
                  <Text style={{ fontSize: f.xs, color: colors.textDim }}>
                    Great job — you completed all steps!
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.navRow}>
              <TouchableOpacity
                onPress={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                style={[styles.navBtn, step === 0 && { opacity: 0.35 }]}
              >
                <Text style={{ color: colors.text, fontSize: f.md, fontWeight: '700' }}>Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={speakCurrentStep} style={styles.navBtn}>
                <Text style={{ color: colors.amber, fontSize: f.md, fontWeight: '700' }}>Repeat</Text>
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                {last ? (
                  <PrimaryButton label="Done" color={colors.green} onPress={finishLesson} />
                ) : (
                  <PrimaryButton
                    label="Next step"
                    color={colors.amber}
                    onPress={() => setStep((s) => s + 1)}
                  />
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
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
  modeDot: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 40 },
  intro: { flexDirection: 'row', gap: 12, alignItems: 'center', borderColor: colors.borderStrong },
  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lessonHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lessonIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  voiceGuideCard: {
    gap: spacing.md,
    borderColor: colors.amber,
  },
  voiceGuideHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepCard: { borderColor: colors.amber },
  stepRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  speakBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checklistCard: {
    gap: 8,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSoft,
  },
  checklistRowActive: {
    borderColor: colors.amber,
    backgroundColor: colors.amberSoft,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceCmdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amber,
  },
  voiceCmdBtnActive: {
    backgroundColor: colors.amber,
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.amber,
    padding: spacing.lg,
  },
  navRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  navBtn: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
