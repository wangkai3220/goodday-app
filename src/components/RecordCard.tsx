import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Record } from '../types';
import { useTheme } from './ThemeContext';
import { formatRelativeDate } from '../utils/dateUtils';
import { getTagByName } from '../constants/tags';

interface RecordCardProps {
  record: Record;
  onPress?: () => void;
  compact?: boolean;
}

const RecordCard: React.FC<RecordCardProps> = ({ record, onPress, compact = false }) => {
  const { theme } = useTheme();

  const visibleTags = record.tags.slice(0, 3);
  const remainingCount = record.tags.length - 3;

  const renderTags = () => {
    if (visibleTags.length === 0) return null;

    return (
      <View style={styles.tagsContainer}>
        {visibleTags.map((tagName) => {
          const tag = getTagByName(tagName);
          return (
            <View
              key={tagName}
              style={[styles.tagBadge, { backgroundColor: tag?.color || theme.accent.mint }]}
            >
              <Text style={styles.tagText}>{tag?.icon} {tagName}</Text>
            </View>
          );
        })}
        {remainingCount > 0 && (
          <View style={[styles.tagBadge, { backgroundColor: theme.border }]}>
            <Text style={[styles.tagText, { color: theme.textSecondary }]}>+{remainingCount}</Text>
          </View>
        )}
      </View>
    );
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { backgroundColor: theme.card }]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.compactDate, { color: theme.textSecondary }]}>
          {formatRelativeDate(record.date)}
        </Text>
        <Text style={[styles.compactContent]} numberOfLines={4}>
          {record.content}
        </Text>
        {record.moodScore && (
          <View style={styles.compactMood}>
            <Text style={styles.moodStars}>
              {'★'.repeat(record.moodScore)}{'☆'.repeat(5 - record.moodScore)}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={[styles.date, { color: theme.textSecondary }]}>
          {record.date}
        </Text>
        {record.moodScore && (
          <Text style={styles.moodStars}>
            {'★'.repeat(record.moodScore)}{'☆'.repeat(5 - record.moodScore)}
          </Text>
        )}
      </View>

      <Text style={[styles.content, { color: theme.text }]} numberOfLines={3}>
        {record.content}
      </Text>

      {renderTags()}

      {record.imageUri && (
        <Image source={{ uri: record.imageUri }} style={styles.thumbnail} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  compactCard: {
    width: 140,
    height: 180,
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
  },
  moodStars: {
    fontSize: 14,
    color: '#FFD666',
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },
  compactDate: {
    fontSize: 12,
    marginBottom: 8,
  },
  compactContent: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  compactMood: {
    marginTop: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  thumbnail: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginTop: 12,
  },
});

export default RecordCard;
