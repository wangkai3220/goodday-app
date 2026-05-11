import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Record } from '../types';
import { getRecordById, deleteRecord } from '../store/recordStore';
import { TagChip, ConfirmDialog, useTheme } from '../components';
import { getTagByName } from '../constants/tags';

type RecordDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RecordDetail'>;

const RecordDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation<RecordDetailNavigationProp>();
  const { theme } = useTheme();

  const { id } = route.params as { id: string };
  const [record, setRecord] = useState<Record | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    loadRecord();
  }, [id]);

  const loadRecord = async () => {
    try {
      setLoading(true);
      const data = await getRecordById(id);
      setRecord(data);
    } catch (error) {
      console.error('Error loading record:', error);
      Alert.alert('错误', '无法加载记录详情');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigation.navigate('EditRecord', { id });
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteRecord(id);
      setShowDeleteConfirm(false);
      Alert.alert('删除成功', '记录已删除', [
        {
          text: '确定',
          onPress: () => {
            navigation.navigate('MainTabs');
          },
        },
      ]);
    } catch (error) {
      console.error('Error deleting record:', error);
      Alert.alert('错误', '删除失败');
    }
  };

  const getWeekDay = (dateStr: string) => {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const date = new Date(dateStr);
    return weekdays[date.getDay()];
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!record) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.textSecondary }]}>记录不存在</Text>
      </View>
    );
  }

  const dateParts = record.date.split('-');
  const month = parseInt(dateParts[1]);
  const day = parseInt(dateParts[2]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView style={styles.scrollView}>
        <View style={[styles.header, { backgroundColor: theme.card }]}>
          <Text style={[styles.dateDay, { color: theme.primary }]}>{month}月{day}日</Text>
          <Text style={[styles.dateWeekday, { color: theme.textSecondary }]}>
            {getWeekDay(record.date)}
          </Text>
        </View>

        <View style={[styles.contentSection, { backgroundColor: theme.card }]}>
          <Text style={[styles.contentText, { color: theme.text }]}>{record.content}</Text>
        </View>

        {record.imageUri && (
          <View style={styles.imageSection}>
            <Image source={{ uri: record.imageUri }} style={styles.recordImage} />
          </View>
        )}

        {record.tags.length > 0 && (
          <View style={[styles.tagsSection, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>标签</Text>
            <View style={styles.tagsContainer}>
              {record.tags.map((tagName) => {
                const tag = getTagByName(tagName);
                return (
                  <TagChip key={tagName} tag={tag!} selected size="small" />
                );
              })}
            </View>
          </View>
        )}

        {record.moodScore && (
          <View style={[styles.moodSection, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>心情评分</Text>
            <View style={styles.moodStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Text
                  key={star}
                  style={[
                    styles.star,
                    record.moodScore && record.moodScore >= star ? { color: '#FFD666' } : { color: '#DDD' },
                  ]}
                >
                  ★
                </Text>
              ))}
            </View>
          </View>
        )}

        <View style={[styles.infoSection, { backgroundColor: theme.card }]}>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            创建于 {new Date(record.createdAt).toLocaleString()}
          </Text>
          {record.createdAt !== record.updatedAt && (
            <Text style={[styles.infoText, { color: theme.textSecondary }]}>
              更新于 {new Date(record.updatedAt).toLocaleString()}
            </Text>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <View style={styles.buttonContainer}>
          <View style={[styles.button, styles.editButton, { backgroundColor: theme.border }]}>
            <Text style={[styles.buttonText, { color: theme.text }]} onPress={handleEdit}>
              编辑
            </Text>
          </View>
          <View style={[styles.button, styles.deleteButton, { backgroundColor: '#FFF0F0' }]}>
            <Text style={styles.deleteText} onPress={handleDelete}>删除</Text>
          </View>
        </View>
      </View>

      <ConfirmDialog
        visible={showDeleteConfirm}
        title="确认删除"
        message="删除后无法恢复，确定要删除这条记录吗？"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    padding: 20,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 30,
    alignItems: 'center',
  },
  dateDay: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  dateWeekday: {
    fontSize: 16,
  },
  contentSection: {
    margin: 20,
    padding: 20,
    borderRadius: 16,
  },
  contentText: {
    fontSize: 18,
    lineHeight: 28,
  },
  imageSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  recordImage: {
    width: '100%',
    height: 250,
    borderRadius: 12,
  },
  tagsSection: {
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodSection: {
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  moodStars: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    fontSize: 28,
  },
  infoSection: {
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 4,
  },
  bottomSpacing: {
    height: 120,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    borderTopWidth: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  editButton: {},
  deleteButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#F44336',
  },
});

export default RecordDetailScreen;
