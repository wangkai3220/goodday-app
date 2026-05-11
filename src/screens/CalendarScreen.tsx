import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Record } from '../types';
import { getAllRecords, getRecordsByDate } from '../store/recordStore';
import { formatDate } from '../utils/dateUtils';
import { CalendarGrid, RecordCard, EmptyState, useTheme } from '../components';

type CalendarNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const CalendarScreen = () => {
  const navigation = useNavigation<CalendarNavigationProp>();
  const { theme } = useTheme();

  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [recordsInMonth, setRecordsInMonth] = useState<string[]>([]);
  const [selectedDateRecords, setSelectedDateRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);

  const isCurrentMonth = currentYear === today.getFullYear() && currentMonth === today.getMonth() + 1;

  const loadMonthRecords = useCallback(async (year: number, month: number) => {
    try {
      setLoading(true);
      const allRecords = await getAllRecords();
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const daysInMonth = new Date(year, month, 0).getDate();
      const endDate = `${year}-${String(month).padStart(2, '0')}-${daysInMonth}`;

      const monthRecords = allRecords.filter(
        (record) => record.date >= startDate && record.date <= endDate
      );
      const recordDates = [...new Set(monthRecords.map((r) => r.date))];
      setRecordsInMonth(recordDates);
    } catch (error) {
      console.error('Error loading month records:', error);
      setRecordsInMonth([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDateRecords = useCallback(async (date: string) => {
    try {
      const records = await getRecordsByDate(date);
      setSelectedDateRecords(records);
    } catch (error) {
      console.error('Error loading date records:', error);
      setSelectedDateRecords([]);
    }
  }, []);

  useEffect(() => {
    loadMonthRecords(currentYear, currentMonth);
  }, [currentYear, currentMonth, loadMonthRecords]);

  useEffect(() => {
    loadDateRecords(selectedDate);
  }, [selectedDate, loadDateRecords]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  const handleGoToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth() + 1);
    setSelectedDate(formatDate(today));
  };

  const handleRecordPress = (record: Record) => {
    navigation.navigate('RecordDetail', { id: record.id });
  };

  const getWeekDay = (dateStr: string) => {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const date = new Date(dateStr);
    return weekdays[date.getDay()];
  };

  const selectedDateParts = selectedDate.split('-');
  const selectedDay = parseInt(selectedDateParts[2]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.card }]}>
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
            <Text style={[styles.navText, { color: theme.text }]}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: theme.text }]}>
            {currentYear}年{currentMonth}月
          </Text>
          <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
            <Text style={[styles.navText, { color: theme.text }]}>›</Text>
          </TouchableOpacity>
        </View>
        
        {!isCurrentMonth && (
          <TouchableOpacity onPress={handleGoToToday} style={styles.todayButton}>
            <Text style={[styles.todayText, { color: theme.primary }]}>回到今天</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.calendarSection}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <CalendarGrid
            year={currentYear}
            month={currentMonth}
            recordDates={recordsInMonth}
            onDateSelect={handleDateSelect}
            selectedDate={selectedDate}
          />
        )}
      </View>

      <View style={styles.recordsSection}>
        <View style={styles.recordsHeader}>
          <Text style={[styles.recordsTitle, { color: theme.text }]}>
            {selectedDay}日 {getWeekDay(selectedDate)}
          </Text>
          <Text style={[styles.recordsCount, { color: theme.textSecondary }]}>
            {selectedDateRecords.length} 条记录
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={theme.primary} />
          </View>
        ) : selectedDateRecords.length > 0 ? (
          <FlatList
            data={selectedDateRecords}
            keyExtractor={(record) => record.id}
            renderItem={({ item }) => (
              <RecordCard
                record={item}
                onPress={() => handleRecordPress(item)}
              />
            )}
            style={styles.recordsList}
          />
        ) : (
          <EmptyState
            icon="📝"
            title="当天还没有记录"
            subtitle="点击下方按钮添加记录"
            actionLabel="添加记录"
            onAction={() => navigation.navigate('NewRecord')}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8F0',
    borderRadius: 8,
  },
  navText: {
    fontSize: 24,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  todayButton: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  todayText: {
    fontSize: 14,
    fontWeight: '500',
  },
  calendarSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  recordsSection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  recordsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  recordsCount: {
    fontSize: 14,
  },
  recordsList: {
    flex: 1,
  },
});

export default CalendarScreen;
