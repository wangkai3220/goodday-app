import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTheme } from './ThemeContext';

interface MoodSelectorProps {
  value?: number;
  onChange: (score: number) => void;
}

const moodLabels: Record<number, string> = {
  1: '不太好',
  2: '一般',
  3: '还行',
  4: '不错',
  5: '很棒',
};

const MoodSelector: React.FC<MoodSelectorProps> = ({ value = 0, onChange }) => {
  const { theme } = useTheme();
  const animations = useRef(
    Array.from({ length: 5 }, () => new Animated.Value(1))
  ).current;

  const handlePress = (score: number) => {
    animations.forEach((anim, index) => {
      Animated.sequence([
        Animated.timing(anim, {
          toValue: index < score ? 1.3 : 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    });
    onChange(score);
  };

  return (
    <View style={styles.container}>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((score) => (
          <TouchableOpacity
            key={score}
            onPress={() => handlePress(score)}
            activeOpacity={0.7}
          >
            <Animated.Text
              style={[
                styles.star,
                {
                  color: value >= score ? '#FF8C6B' : '#DDDDDD',
                  transform: [{ scale: animations[score - 1] }],
                },
              ]}
            >
              {value >= score ? '★' : '☆'}
            </Animated.Text>
          </TouchableOpacity>
        ))}
      </View>
      {value > 0 && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {moodLabels[value]}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    fontSize: 36,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default MoodSelector;
