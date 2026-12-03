import React, { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../src/theme';
import { SAFE_TIPS, THREAT_FEED, Threat } from '../src/engine';
import { Card, useFontScale } from '../src/components/ui';
import { useProtect } from '../src/store';

const VERDICT_STYLE: Record<Threat['verdict'], { label: string; color: string; soft: string }> = {
  scam: { label: 'SCAM', color: colors.red, soft: colors.redSoft },
  phishing: { label: 'PHISHING', color: colors.red, soft: colors.redSoft },
  suspicious: { label: 'SUSPICIOUS', color: colors.amber, soft: colors.amberSoft },
  safe: { label: 'SAFE', color: colors.green, soft: colors.greenSoft },
};

export default function ProtectScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const f = useFontScale();
  const { blocked, recordBlock } = useProtect();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [blockedIds, setBlockedIds] = useState<Set<string>>(new Set());
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (params.q) {
      setScanned(false);
      setScanning(true);
    }
  }, [params.q]);

  useEffect(() => {
    if (!scanning) return;
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1200, useNativeDriver: true })
    );
    loop.start();
    const t = setTimeout(() => {
      setScanning(false);
      setScanned(true);
    }, 1800);
    return () => {
      loop.stop();
      clearTimeout(t);
    };
  }, [scanning, spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>BOUNI PROTECT</Text>
          <Text style={{ fontSize: f.xs, color: colors.textDim }}>Automated safety & threat prevention</Text>
        </View>
        <View style={[styles.modeDot, { backgroundColor: colors.greenSoft }]}>
          <Ionicons name="shield-checkmark" size={16} color={colors.green} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={[styles.shieldCard, shadow.card]}>
          <View style={styles.shieldRow}>
            <View style={styles.shieldIconWrap}>
              <Ionicons name="shield-checkmark" size={34} color={colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: f.lg, fontWeight: '800', color: colors.text }}>Hifazat faal hai</Text>
              <Text style={{ fontSize: f.sm, color: colors.textDim }}>Protection active — screen states inspected continuously.</Text>
            </View>
          </View>
          <View style={styles.shieldStats}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: f.xxl, fontWeight: '800', color: colors.green }}>{blocked}</Text>
              <Text style={{ fontSize: f.xs, color: colors.textDim }}>threats blocked</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: f.xxl, fontWeight: '800', color: colors.text }}>24/7</Text>
              <Text style={{ fontSize: f.xs, color: colors.textDim }}>monitoring</Text>
            </View>
            <TouchableOpacity onPress={() => { setScanned(false); setScanning(true); }} disabled={scanning} style={styles.scanBtn}>
              {scanning ? (
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <Ionicons name="sync" size={18} color="#1B0E08" />
                </Animated.View>
              ) : (
                <Ionicons name="scan" size={18} color="#1B0E08" />
              )}
              <Text style={{ color: '#1B0E08', fontWeight: '800', fontSize: f.sm }}>
                {scanning ? 'Scanning…' : 'Scan now'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {scanned ? (
          <>
            <View style={styles.feedTitle}>
              <Ionicons name="warning" size={16} color={colors.red} />
              <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>Aaj pakray gaye khatray</Text>
              <Text style={{ fontSize: f.xs, color: colors.textDim, marginLeft: 'auto' }}>{THREAT_FEED.length} alerts</Text>
            </View>
            {THREAT_FEED.map((t) => {
              const v = VERDICT_STYLE[t.verdict];
              const isBlocked = blockedIds.has(t.id);
              const open = expanded === t.id;
              return (
                <Card key={t.id} style={[styles.threat, isBlocked && { opacity: 0.55 }]}>
                  <TouchableOpacity onPress={() => setExpanded(open ? null : t.id)} style={styles.threatHead}>
                    <View style={[styles.channelChip, { backgroundColor: v.soft }]}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: v.color }}>{t.channel}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: f.sm, fontWeight: '700', color: colors.text }} numberOfLines={1}>{t.sender}</Text>
                      <Text style={{ fontSize: f.xs, color: colors.textDim }} numberOfLines={2}>{t.body}</Text>
                    </View>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textFaint} />
                  </TouchableOpacity>

                  <View style={styles.riskRow}>
                    <View style={styles.riskTrack}>
                      <View style={[styles.riskFill, { width: `${t.risk}%`, backgroundColor: v.color }]} />
                    </View>
                    <Text style={{ fontSize: f.xs, fontWeight: '800', color: v.color }}>{t.risk}%</Text>
                    <View style={[styles.verdictChip, { backgroundColor: v.soft }]}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: v.color }}>{v.label}</Text>
                    </View>
                  </View>

                  {open ? (
                    <View style={styles.reasons}>
                      {t.reasons.map((r) => (
                        <View key={r} style={styles.reasonRow}>
                          <Ionicons name="alert-circle" size={13} color={v.color} />
                          <Text style={{ fontSize: f.xs, color: colors.textDim, flex: 1 }}>{r}</Text>
                        </View>
                      ))}
                      <TouchableOpacity
                        onPress={() => {
                          if (!isBlocked) {
                            setBlockedIds((prev) => new Set(prev).add(t.id));
                            recordBlock(t.sender);
                          }
                        }}
                        disabled={isBlocked}
                        style={[styles.blockBtn, { backgroundColor: isBlocked ? colors.cardSoft : colors.red }]}
                      >
                        <Ionicons name={isBlocked ? 'checkmark' : 'hand-left'} size={15} color={isBlocked ? colors.textDim : '#fff'} />
                        <Text style={{ fontSize: f.sm, fontWeight: '800', color: isBlocked ? colors.textDim : '#fff' }}>
                          {isBlocked ? 'Blocked' : 'Block & Report'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </>
        ) : null}

        <Card style={styles.tips}>
          <View style={styles.tipsTitle}>
            <Ionicons name="heart" size={16} color={colors.coral} />
            <Text style={{ fontSize: f.md, fontWeight: '800', color: colors.text }}>Bouni ke mashware</Text>
          </View>
          {SAFE_TIPS.map((tip) => (
            <View key={tip} style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={14} color={colors.green} />
              <Text style={{ fontSize: f.sm, color: colors.textDim, flex: 1 }}>{tip}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  modeDot: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.xl, gap: spacing.md, paddingBottom: 40 },
  shieldCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.green, padding: spacing.lg, gap: spacing.lg },
  shieldRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  shieldIconWrap: { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  shieldStats: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scanBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  feedTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.sm },
  threat: { gap: 10 },
  threatHead: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  channelChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  riskRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  riskTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.cardSoft, overflow: 'hidden' },
  riskFill: { height: 6, borderRadius: 3 },
  verdictChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  reasons: { gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  reasonRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  blockBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 4,
  },
  tips: { gap: 8 },
  tipsTitle: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 4 },
  tipRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
});
