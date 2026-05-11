import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Tag } from '../types';
import { useTheme } from './ThemeContext';

interface TagChipProps {
  tag: Tag;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium';
}

const TagChip: React.FC<TagChipProps> = ({
  tag,
  selected = false,
  onPress,
  size = 'medium',
}) => {
  const { theme } = useTheme();

  const isSmall = size === 'small';
  
  const containerStyle = [
    styles.container,
    isSmall && styles.containerSmall,
    selected
      ? { backgroundColor: tag.color }
      : { backgroundColor: theme.border },
  ];

  const textStyle = [
    styles.text,
    isSmall && styles.textSmall,
    selected ? { color: '#FFFFFF' } : { color: theme.text },
  ];

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.icon}>{tag.icon}</Text>
      <Text style={textStyle}>{tag.name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  containerSmall: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  icon: {
    fontSize: 16,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
  },
  textSmall: {
    fontSize: 12,
  },
});

export default TagChip;
