import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { colors, radius } from '../theme';
import { useSettings } from '../store';
import { fonts } from '../theme';

export function useFontScale() {
  const large = useSettings((s) => s.largeText);
  return fonts(large ? 1.18 : 1);
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({
  label,
  active,
  onPress,
  color = colors.coral,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  const f = useFontScale();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.chip, active && { backgroundColor: color + '26', borderColor: color }]}
    >
      <Text style={[{ fontSize: f.sm, color: active ? color : colors.textDim }, styles.chipText]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <TouchableOpacity
      onPress={onChange}
      activeOpacity={0.8}
      style={[styles.toggle, value && { backgroundColor: colors.green }]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
    >
      <Animated.View style={[styles.knob, value && { transform: [{ translateX: 20 }] }]} />
    </TouchableOpacity>
  );
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const f = useFontScale();
  return (
    <View style={styles.sectionWrap}>
      <Text style={{ fontSize: f.xl, fontWeight: '800', color: colors.text }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: f.sm, color: colors.textDim, marginTop: 2 }}>{subtitle}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  color = colors.coral,
  disabled,
}: {
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
}) {
  const f = useFontScale();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[styles.primary, { backgroundColor: color, opacity: disabled ? 0.4 : 1 }]}
    >
      <Text style={{ color: '#1B0E08', fontSize: f.md, fontWeight: '800' }}>{label}</Text>
    </TouchableOpacity>
  );
}

/** Glowing focus ring used by GUIDE/DO overlays around the target element. */
export function Target({
  active,
  children,
  style,
}: {
  active: boolean;
  children?: React.ReactNode;
  style?: ViewStyle;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.25] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  return (
    <View style={[{ position: 'relative' }, style]}>
      {active ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            { opacity: ringOpacity, transform: [{ scale: ringScale }] },
          ]}
        />
      ) : null}
      <View style={active ? styles.targetInner : undefined}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSoft,
  },
  chipText: { fontWeight: '600' },
  sectionWrap: { marginBottom: 12 },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  primary: {
    borderRadius: radius.full,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: radius.md + 6,
    borderWidth: 3,
    borderColor: colors.amber,
    backgroundColor: 'rgba(255,196,107,0.12)',
  },
  targetInner: {
    borderRadius: radius.md,
  },
});
