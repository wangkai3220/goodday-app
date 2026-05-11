import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { Record } from '../types';
import { getRecordById, updateRecord } from '../store/recordStore';
import { formatDate } from '../utils/dateUtils';
import { presetTags } from '../constants/tags';
import { TagChip, MoodSelector, ConfirmDialog, SuccessAnimation, useTheme } from '../components';

type EditRecordNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditRecord'>;

const MAX_TAGS = 3;
const MAX_CONTENT_LENGTH = 500;

const EditRecordScreen = () => {
  const route = useRoute();
  const navigation = useNavigation<EditRecordNavigationProp>();
  const { theme } = useTheme();

  const { id } = route.params as { id: string };
  const [originalRecord, setOriginalRecord] = useState<Record | null>(null);
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [moodScore, setMoodScore] = useState<number | undefined>(undefined);
  const [recordDate, setRecordDate] = useState(formatDate(new Date()));
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  useEffect(() => {
    loadRecord();
  }, [id]);

  const loadRecord = async () => {
    try {
      setLoading(true);
      const record = await getRecordById(id);
      if (record) {
        setOriginalRecord(record);
        setContent(record.content);
        setSelectedTags(record.tags);
        setImageUri(record.imageUri || null);
        setMoodScore(record.moodScore);
        setRecordDate(record.date);
      }
    } catch (error) {
      console.error('Error loading record:', error);
      Alert.alert('错误', '无法加载记录');
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = () => {
    if (!originalRecord) return false;
    return (
      content !== originalRecord.content ||
      JSON.stringify(selectedTags) !== JSON.stringify(originalRecord.tags) ||
      imageUri !== (originalRecord.imageUri || null) ||
      moodScore !== originalRecord.moodScore
    );
  };

  const toggleTag = (tagName: string) => {
    if (selectedTags.includes(tagName)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagName));
    } else if (selectedTags.length < MAX_TAGS) {
      setSelectedTags([...selectedTags, tagName]);
    } else {
      Alert.alert('提示', `最多选择 ${MAX_TAGS} 个标签`);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0].uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('错误', '无法选择图片，请重试');
    }
  };

  const removeImage = () => {
    setImageUri(null);
  };

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert('提示', '请输入记录内容');
      return;
    }

    try {
      setSaving(true);
      await updateRecord(id, {
        content: content.trim(),
        tags: selectedTags,
        imageUri: imageUri || undefined,
        moodScore,
        updatedAt: new Date().toISOString(),
      });

      setShowSuccessAnimation(true);
    } catch (error) {
      console.error('Error updating record:', error);
      Alert.alert('错误', '更新失败');
    } finally {
      setSaving(false);
    }
  };

  const handleAnimationComplete = () => {
    setShowSuccessAnimation(false);
    navigation.goBack();
  };

  const handleCancel = () => {
    if (!hasChanges()) {
      navigation.goBack();
      return;
    }
    setShowConfirm(true);
  };

  const confirmCancel = () => {
    setShowConfirm(false);
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
          <Text style={[styles.cancelText, { color: theme.textSecondary }]}>返回</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>编辑记录</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveButton}>
          <Text style={[styles.saveText, saving ? { color: '#999' } : { color: theme.primary }]}>
            {saving ? '保存中...' : '保存'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body}>
        <View style={[styles.dateSection, { backgroundColor: theme.card }]}>
          <Text style={[styles.dateLabel, { color: theme.textSecondary }]}>日期</Text>
          <Text style={[styles.dateValue, { color: theme.text }]}>{recordDate}</Text>
        </View>

        <View style={styles.inputSection}>
          <TextInput
            style={[styles.contentInput, { backgroundColor: theme.card, color: theme.text }]}
            placeholder="今天发生了什么开心的事？"
            placeholderTextColor="#999"
            multiline
            numberOfLines={6}
            value={content}
            onChangeText={(text) => setContent(text.slice(0, MAX_CONTENT_LENGTH))}
            maxLength={MAX_CONTENT_LENGTH}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: content.length >= MAX_CONTENT_LENGTH ? '#F44336' : theme.textSecondary }]}>
            {content.length}/{MAX_CONTENT_LENGTH}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>今天的心情标签</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.tagsContainer}>
              {presetTags.map((tag) => (
                <TagChip
                  key={tag.id}
                  tag={tag}
                  selected={selectedTags.includes(tag.name)}
                  onPress={() => toggleTag(tag.name)}
                  size="medium"
                />
              ))}
            </View>
          </ScrollView>
          {selectedTags.length === MAX_TAGS && (
            <Text style={styles.tagHint}>已选满 {MAX_TAGS} 个标签</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>上传图片</Text>
          {imageUri ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <TouchableOpacity onPress={removeImage} style={styles.removeImageButton}>
                <Text style={styles.removeImageText}>×</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: theme.card }]}
              onPress={pickImage}
            >
              <Text style={styles.uploadIcon}>📷</Text>
              <Text style={[styles.uploadText, { color: theme.textSecondary }]}>点击上传图片</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>今天的心情</Text>
          <MoodSelector value={moodScore} onChange={setMoodScore} />
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <ConfirmDialog
        visible={showConfirm}
        title="确认放弃"
        message="您的修改还未保存，确定要放弃吗？"
        onConfirm={confirmCancel}
        onCancel={() => setShowConfirm(false)}
      />

      {showSuccessAnimation && (
        <SuccessAnimation onComplete={handleAnimationComplete} duration={1500} />
      )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  cancelButton: {
    padding: 8,
  },
  cancelText: {
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    padding: 8,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '500',
  },
  body: {
    flex: 1,
    padding: 20,
  },
  dateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 14,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  inputSection: {
    marginBottom: 20,
  },
  contentInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  tagHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E8E8E8',
  },
  uploadIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  uploadText: {
    fontSize: 16,
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: 200,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    fontSize: 24,
    color: '#FFFFFF',
    lineHeight: 24,
  },
  bottomSpacing: {
    height: 40,
  },
});

export default EditRecordScreen;
