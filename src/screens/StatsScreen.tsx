import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { Record as RecordType } from '../types';
import { getAllRecords, getStreak } from '../store/recordStore';
import { formatDate } from '../utils/dateUtils';
import { StatCard, EmptyState, useTheme } from '../components';
import { getTagByName } from '../constants/tags';

const screenWidth = Dimensions.get('window').width;

interface Stats {
  totalRecords: number;
  currentStreak: number;
  monthRecords: number;
  longestStreak: number;
  tagFrequency: { tag: string; count: number; color: string }[];
  moodTrend: { date: string; avgMood: number | null }[];
}

const StatsScreen = () => {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const allRecords = await getAllRecords();
      const streak = await getStreak();

      if (allRecords.length === 0) {
        setStats(null);
        setLoading(false);
        return;
      }

      const totalRecords = allRecords.length;
      const currentStreak = streak;

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
      const monthRecords = allRecords.filter(r => r.date >= monthStart).length;

      const tagCount: Record<string, number> = {};
      allRecords.forEach((record: RecordType) => {
        record.tags.forEach((tag: string) => {
          tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
      });
      const tagFrequency: { tag: string; count: number; color: string }[] = Object.entries(tagCount)
        .map(([tag, count]: [string, number]) => {
          const tagInfo = getTagByName(tag);
          return { tag, count, color: tagInfo?.color || theme.primary };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const thirtyDaysAgoStr = formatDate(thirtyDaysAgo);
      const recentRecords = allRecords.filter(r => r.date >= thirtyDaysAgoStr);

      const moodByDate: Record<string, number[]> = {};
      recentRecords.forEach((record: RecordType) => {
        if (record.moodScore) {
          if (!moodByDate[record.date]) {
            moodByDate[record.date] = [];
          }
          moodByDate[record.date].push(record.moodScore);
        }
      });

      const moodTrend: { date: string; avgMood: number | null }[] = [];
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = formatDate(date);
        const moods = moodByDate[dateStr];
        if (moods && moods.length > 0) {
          const avg = moods.reduce((a: number, b: number) => a + b, 0) / moods.length;
          moodTrend.push({ date: dateStr, avgMood: Math.round(avg * 10) / 10 });
        } else {
          moodTrend.push({ date: dateStr, avgMood: null });
        }
      }

      const sortedRecords = [...allRecords].sort((a: RecordType, b: RecordType) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      let longestStreak = 1;
      let currentRun = 1;
      let prevDate: Date | null = null;
      for (const record of sortedRecords) {
        const recordDate = new Date(record.date);
        if (prevDate) {
          const diffDays = Math.round((recordDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            currentRun++;
            longestStreak = Math.max(longestStreak, currentRun);
          } else {
            currentRun = 1;
          }
        }
        prevDate = recordDate;
      }

      setStats({
        totalRecords,
        currentStreak,
        monthRecords,
        longestStreak,
        tagFrequency,
        moodTrend,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, [theme.primary]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>正在加载统计...</Text>
      </View>
    );
  }

  if (!stats || stats.totalRecords === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <EmptyState
          icon="📊"
          title="暂无统计数据"
          subtitle="开始记录你的好心情吧！"
        />
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: theme.card,
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(255, 140, 107, ${opacity})`,
    labelColor: () => theme.textSecondary,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#FF8C6B',
    },
  };

  const barChartData = {
    labels: stats.tagFrequency.map(t => getTagByName(t.tag)?.icon || '📝'),
    datasets: [
      {
        data: stats.tagFrequency.map(t => t.count),
      },
    ],
  };

  const validMoodData = stats.moodTrend.filter(d => d.avgMood !== null);
  const lineChartLabels = stats.moodTrend
    .filter((_, i) => i % 7 === 0)
    .map(d => {
      const date = new Date(d.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });

  const lineChartData = {
    labels: lineChartLabels,
    datasets: [
      {
        data: validMoodData.length > 0 
          ? validMoodData.map(d => d.avgMood!)
          : [0],
        color: () => '#FF8C6B',
        strokeWidth: 2,
      },
    ],
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>我的好心情统计</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.statsRow}>
          <StatCard
            label="总记录数"
            value={stats.totalRecords}
            icon="📝"
            color={theme.primary}
          />
          <View style={styles.statGap} />
          <StatCard
            label="连续打卡"
            value={`${stats.currentStreak}天`}
            icon="🔥"
            color="#FFD666"
          />
          <View style={styles.statGap} />
          <StatCard
            label="本月记录"
            value={stats.monthRecords}
            icon="📅"
            color={theme.accent.mint}
          />
        </View>
      </View>

      {stats.tagFrequency.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>最爱标签 TOP 8</Text>
          <View style={[styles.chartContainer, { backgroundColor: theme.card }]}>
            <BarChart
              data={barChartData}
              width={screenWidth - 60}
              height={220}
              yAxisLabel=""
              yAxisSuffix="次"
              chartConfig={{
                ...chartConfig,
                barPercentage: 0.7,
              }}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
            />
          </View>
        </View>
      )}

      {validMoodData.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>心情趋势（近30天）</Text>
          <View style={[styles.chartContainer, { backgroundColor: theme.card }]}>
            <LineChart
              data={lineChartData}
              width={screenWidth - 60}
              height={220}
              chartConfig={{
                ...chartConfig,
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: theme.border,
                },
              }}
              style={styles.chart}
              bezier
              fromZero
              yAxisSuffix=""
              segments={4}
            />
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>最长连续记录</Text>
        <View style={[styles.streakCard, { backgroundColor: theme.card }]}>
          <Text style={styles.streakEmoji}>🏆</Text>
          <Text style={[styles.streakValue, { color: theme.primary }]}>{stats.longestStreak}天</Text>
          <Text style={[styles.streakText, { color: theme.textSecondary }]}>
            {stats.longestStreak >= 7
              ? '太棒了！你已经养成了记录的好习惯 🎉'
              : stats.longestStreak >= 3
              ? '继续保持，美好正在积累 💪'
              : '开始你的连续记录之旅吧 ✨'}
          </Text>
        </View>
      </View>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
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
  statsRow: {
    flexDirection: 'row',
  },
  statGap: {
    width: 12,
  },
  chartContainer: {
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  streakCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  streakEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  streakValue: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  streakText: {
    fontSize: 16,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 120,
  },
});

export default StatsScreen;
