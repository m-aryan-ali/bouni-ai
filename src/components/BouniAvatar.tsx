import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

export function BouniAvatar({ size = 56, speaking = false }: { size?: number; speaking?: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!speaking) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [speaking, pulse]);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });

  return (
    <View style={{ width: size, height: size }}>
      {speaking ? (
        <Animated.View
          style={[
            styles.pulseRing,
            { width: size, height: size, borderRadius: size / 2, transform: [{ scale: ringScale }], opacity: ringOpacity },
          ]}
        />
      ) : null}
      <Image
        source={require('../../assets/icon.png')}
        style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: colors.borderStrong }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pulseRing: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: colors.coral,
  },
});
