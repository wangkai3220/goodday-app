import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { UserPreference } from '../types';
import { getPreference, savePreference } from '../store/preferenceStore';
import { getAllRecords } from '../store/recordStore';
import { scheduleDailyReminder, cancelAllNotifications } from '../utils/notificationService';
import { useTheme } from '../components';

type ProfileNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

interface MenuItem {
  id: string;
  title: string;
  icon: string;
  onPress: () => void;
}

const ProfileScreen = () => {
  const navigation = useNavigation<ProfileNavigationProp>();
  const { theme, isDark, toggleTheme } = useTheme();

  const [preference, setPreference] = useState<UserPreference | null>(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('21:00');

  useEffect(() => {
    loadPreference();
  }, []);

  const loadPreference = async () => {
    try {
      const prefs = await getPreference();
      setPreference(prefs);
      setReminderEnabled(prefs.reminderEnabled);
      setReminderTime(prefs.reminderTime);
    } catch (error) {
      console.error('Error loading preference:', error);
    }
  };

  const handleSavePreference = async (updates: Partial<UserPreference>) => {
    try {
      const newPref = { ...preference!, ...updates };
      await savePreference(newPref);
      setPreference(newPref);
    } catch (error) {
      console.error('Error saving preference:', error);
    }
  };

  const handleToggleTheme = async () => {
    toggleTheme();
    await handleSavePreference({ theme: isDark ? 'light' : 'dark' });
  };

  const handleToggleReminder = async (enabled: boolean) => {
    setReminderEnabled(enabled);
    await handleSavePreference({ reminderEnabled: enabled });

    if (enabled) {
      await scheduleDailyReminder(reminderTime);
    } else {
      await cancelAllNotifications();
    }
  };

  const handleSaveReminderTime = async () => {
    await handleSavePreference({ reminderTime });
    if (reminderEnabled) {
      await cancelAllNotifications();
      await scheduleDailyReminder(reminderTime);
    }
    setShowReminderModal(false);
  };

  const handleExportData = async () => {
    try {
      const records = await getAllRecords();
      const exportData = {
        exportTime: new Date().toISOString(),
        appName: '今日小确幸',
        version: '1.0.0',
        totalRecords: records.length,
        records: records,
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      Alert.alert('数据导出', `已准备好 ${records.length} 条记录的数据`);
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('导出失败', '无法导出数据，请稍后重试');
    }
  };

  const menuItems: MenuItem[] = [
    {
      id: 'stats',
      title: '我的统计',
      icon: '📊',
      onPress: () => navigation.navigate('Stats'),
    },
    {
      id: 'reminder',
      title: '提醒设置',
      icon: '🔔',
      onPress: () => setShowReminderModal(true),
    },
    {
      id: 'theme',
      title: '主题切换',
      icon: '🌙',
      onPress: handleToggleTheme,
    },
    {
      id: 'privacy',
      title: '隐私锁',
      icon: '🔒',
      onPress: () => Alert.alert('隐私锁', '此功能即将推出'),
    },
    {
      id: 'export',
      title: '数据导出',
      icon: '📤',
      onPress: handleExportData,
    },
    {
      id: 'about',
      title: '关于',
      icon: 'ℹ️',
      onPress: () => setShowAboutModal(true),
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>🌟</Text>
        </View>
        <Text style={[styles.appName, { color: theme.text }]}>今日小确幸</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>记录每一天的小幸福</Text>
      </View>

      <View style={styles.menuSection}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.menuItem, { backgroundColor: theme.card }]}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={[styles.menuTitle, { color: theme.text }]}>{item.title}</Text>
            </View>
            <Text style={[styles.menuArrow, { color: theme.textSecondary }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Modal
        visible={showReminderModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowReminderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>提醒设置</Text>

            <View style={styles.reminderRow}>
              <Text style={[styles.reminderLabel, { color: theme.text }]}>每日提醒</Text>
              <Switch
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                trackColor={{ false: '#E0E0E0', true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {reminderEnabled && (
              <View style={styles.timeRow}>
                <Text style={[styles.reminderLabel, { color: theme.text }]}>提醒时间</Text>
                <TouchableOpacity
                  style={[styles.timeButton, { backgroundColor: theme.border }]}
                  onPress={() => {
                    Alert.prompt(
                      '设置时间',
                      '请输入时间（格式：HH:mm）',
                      (text) => {
                        if (text && /^\d{2}:\d{2}$/.test(text)) {
                          setReminderTime(text);
                        }
                      },
                      'plain-text',
                      reminderTime
                    );
                  }}
                >
                  <Text style={[styles.timeText, { color: theme.text }]}>{reminderTime}</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.border }]}
                onPress={() => setShowReminderModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: theme.text }]}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
                onPress={handleSaveReminderTime}
              >
                <Text style={styles.modalButtonTextLight}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAboutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAboutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={styles.aboutEmoji}>🌟</Text>
            <Text style={[styles.modalTitle, { color: theme.text }]}>今日小确幸</Text>
            <Text style={[styles.versionText, { color: theme.textSecondary }]}>版本 1.0.0</Text>
            <Text style={[styles.aboutDesc, { color: theme.textSecondary }]}>
              每天记录一件好事，让幸福被看见
            </Text>
            <Text style={styles.madeWith}>Made with ❤️</Text>

            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: theme.primary }]}
              onPress={() => setShowAboutModal(false)}
            >
              <Text style={styles.closeButtonText}>知道了</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 40,
    paddingTop: 50,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 40,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  menuSection: {
    paddingHorizontal: 20,
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuTitle: {
    fontSize: 16,
  },
  menuArrow: {
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    maxWidth: 340,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  reminderLabel: {
    fontSize: 16,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeText: {
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalButtonTextLight: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  aboutEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  versionText: {
    fontSize: 14,
    marginBottom: 12,
  },
  aboutDesc: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  madeWith: {
    fontSize: 14,
    color: '#999',
    marginBottom: 24,
  },
  closeButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 120,
  },
});

export default ProfileScreen;
