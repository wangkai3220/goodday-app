export interface Record {
  id: string;
  date: string;
  content: string;
  tags: string[];
  imageUri?: string;
  moodScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface UserPreference {
  reminderEnabled: boolean;
  reminderTime: string;
  theme: 'light' | 'dark';
  privacyLockEnabled: boolean;
}
