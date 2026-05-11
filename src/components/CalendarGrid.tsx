import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from './ThemeContext';
import { getDaysInMonth } from '../utils/dateUtils';

interface CalendarGridProps {
  year: number;
  month: number;
  recordDates: string[];
  onDateSelect: (date: string) => void;
  selectedDate?: string;
}

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

const CalendarGrid: React.FC<CalendarGridProps> = ({
  year,
  month,
  recordDates,
  onDateSelect,
  selectedDate,
}) => {
  const { theme } = useTheme();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const recordDateSet = new Set(recordDates);

  const renderDays = () => {
    const days: React.ReactNode[] = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = dateStr === todayStr;
      const isSelected = dateStr === selectedDate;
      const hasRecord = recordDateSet.has(dateStr);

      days.push(
        <TouchableOpacity
          key={day}
          style={styles.dayCell}
          onPress={() => onDateSelect(dateStr)}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.dayContent,
              isToday && !isSelected && { backgroundColor: theme.border },
              isSelected && { backgroundColor: theme.primary },
            ]}
          >
            <Text
              style={[
                styles.dayText,
                { color: theme.text },
                isSelected && { color: '#FFFFFF' },
              ]}
            >
              {day}
            </Text>
          </View>
          {hasRecord && (
            <View
              style={[styles.recordDot, { backgroundColor: theme.primary }]}
            />
          )}
        </TouchableOpacity>
      );
    }

    return days;
  };

  return (
    <View style={styles.container}>
      <View style={styles.weekHeader}>
        {weekDays.map((day) => (
          <View key={day} style={styles.weekDayCell}>
            <Text style={[styles.weekDayText, { color: theme.textSecondary }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>
      <View style={[styles.grid, { backgroundColor: theme.card }]}>
        {renderDays()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 14,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: 16,
    padding: 12,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dayContent: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 16,
  },
  recordDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
});

export default CalendarGrid;
