import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, FlatList, LayoutAnimation, UIManager, Platform } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Record } from '../types';
import { getAllRecords, getRecordsByDate } from '../store/recordStore';
import { formatDate } from '../utils/dateUtils';
import { RecordCard, EmptyState, FABButton, useTheme } from '../components';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type HomeNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const HomeScreen = () => {
  const navigation = useNavigation<HomeNavigationProp>();
  const { theme } = useTheme();
  
  const [todayRecords, setTodayRecords] = useState<Record[]>([]);
  const [recentRecords, setRecentRecords] = useState<Record[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return '早上好';
    if (hour >= 12 && hour < 18) return '下午好';
    return '晚上好';
  };

  const getWeekDay = (date: Date) => {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return weekdays[date.getDay()];
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const today = formatDate(new Date());
      const todayData = await getRecordsByDate(today);
      setTodayRecords(todayData);

      const allRecords = await getAllRecords();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = formatDate(sevenDaysAgo);

      const recent = allRecords
        .filter((record) => record.date >= sevenDaysAgoStr && record.date !== today)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setRecentRecords(recent);
    } catch (error) {
      console.error('Error loading records:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleRecordPress = (record: Record) => {
    navigation.navigate('RecordDetail', { id: record.id });
  };

  const handleStartRecord = () => {
    navigation.navigate('NewRecord');
  };

  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日 ${getWeekDay(today)}`;

  const renderRecentItem = ({ item, index }: { item: Record; index: number }) => {
    return (
      <RecordCard
        record={item}
        compact
        onPress={() => handleRecordPress(item)}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: theme.text }]}>
            {getGreeting()}，今天也要开心哦
          </Text>
          <Text style={[styles.date, { color: theme.textSecondary }]}>
            {dateStr}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>今日记录</Text>
          {loading ? (
            <View style={styles.loading}>
              <Text style={[styles.loadingText, { color: theme.textSecondary }]}>加载中...</Text>
            </View>
          ) : todayRecords.length > 0 ? (
            <RecordCard
              record={todayRecords[0]}
              onPress={() => handleRecordPress(todayRecords[0])}
            />
          ) : (
            <EmptyState
              icon="📝"
              title="今天还没有记录"
              subtitle="记录一件让你开心的小事吧"
              actionLabel="开始记录"
              onAction={handleStartRecord}
            />
          )}
        </View>

        {recentRecords.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>最近的好心情</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={recentRecords}
              keyExtractor={(record) => record.id}
              renderItem={renderRecentItem}
              style={styles.horizontalList}
              contentContainerStyle={styles.listContent}
            />
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <FABButton onPress={handleStartRecord} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 30,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  date: {
    fontSize: 16,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  loading: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  horizontalList: {
    marginTop: -8,
  },
  listContent: {
    paddingRight: 20,
  },
  bottomSpacing: {
    height: 120,
  },
});

export default HomeScreen;
