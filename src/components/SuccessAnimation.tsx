import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { getRandomEncouragement } from '../constants/encouragements';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SuccessAnimationProps {
  onComplete: () => void;
  duration?: number;
}

const Particle: React.FC<{ delay: number; startX: number; startY: number; emoji: string }> = ({
  delay,
  startX,
  startY,
  emoji,
}) => {
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const endX = (Math.random() - 0.5) * 200;
    const endY = -Math.random() * 300 - 100;

    scale.value = withDelay(
      delay,
      withSequence(
        withSpring(1, { damping: 8 }),
        withDelay(500, withTiming(0.5, { duration: 500 }))
      )
    );

    translateX.value = withDelay(
      delay,
      withTiming(endX, { duration: 1500 })
    );

    translateY.value = withDelay(
      delay,
      withTiming(endY, { duration: 1500 })
    );

    opacity.value = withDelay(
      delay + 800,
      withTiming(0, { duration: 700 })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.particle, animatedStyle]}>
      {emoji}
    </Animated.Text>
  );
};

const SuccessAnimation: React.FC<SuccessAnimationProps> = ({
  onComplete,
  duration = 1500,
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);
  const encouragementOpacity = useSharedValue(0);
  const encouragementTranslateY = useSharedValue(30);

  const emojis = ['✨', '💫', '⭐', '🌟', '💛', '🎉', '💖'];
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: i * 50,
    startX: (Math.random() - 0.5) * 100,
    startY: Math.random() * 50,
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
  }));

  useEffect(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 100 });
    opacity.value = withTiming(1, { duration: 200 });
    rotation.value = withSequence(
      withTiming(-10, { duration: 100 }),
      withTiming(10, { duration: 100 }),
      withTiming(-5, { duration: 100 }),
      withTiming(0, { duration: 100 })
    );

    encouragementOpacity.value = withDelay(400, withTiming(1, { duration: 300 }));
    encouragementTranslateY.value = withDelay(
      400,
      withSpring(0, { damping: 12 })
    );

    const timeout = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 300 }, () => {
        runOnJS(onComplete)();
      });
    }, duration);

    return () => clearTimeout(timeout);
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  const encouragementStyle = useAnimatedStyle(() => ({
    opacity: encouragementOpacity.value,
    transform: [{ translateY: encouragementTranslateY.value }],
  }));

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.container, containerStyle]}>
        <Animated.Text style={[styles.emoji, emojiStyle]}>🎉</Animated.Text>
        <Animated.View style={encouragementStyle}>
          <Text style={styles.text}>{getRandomEncouragement()}</Text>
        </Animated.View>

        {particles.map((particle) => (
          <Particle
            key={particle.id}
            delay={particle.delay}
            startX={particle.startX}
            startY={particle.startY}
            emoji={particle.emoji}
          />
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 100,
    marginBottom: 20,
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  particle: {
    position: 'absolute',
    fontSize: 24,
  },
});

export default SuccessAnimation;
