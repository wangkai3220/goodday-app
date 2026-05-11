import { Tag } from '../types';

export const presetTags: Tag[] = [
  { id: '1', name: '美食', icon: '🍜', color: '#FF8C6B' },
  { id: '2', name: '朋友', icon: '👥', color: '#7ECEC1' },
  { id: '3', name: '创作', icon: '🎨', color: '#C4B5E0' },
  { id: '4', name: '自然', icon: '🌿', color: '#7ECEC1' },
  { id: '5', name: '成就', icon: '💪', color: '#FFD666' },
  { id: '6', name: '爱情', icon: '❤️', color: '#FF8C6B' },
  { id: '7', name: '惊喜', icon: '🎉', color: '#FFD666' },
  { id: '8', name: '阅读', icon: '📚', color: '#C4B5E0' },
  { id: '9', name: '音乐', icon: '🎵', color: '#7ECEC1' },
  { id: '10', name: '旅行', icon: '✈️', color: '#FF8C6B' },
  { id: '11', name: '休息', icon: '😴', color: '#C4B5E0' },
  { id: '12', name: '萌宠', icon: '🐱', color: '#FFD666' },
];

export const getTagById = (id: string): Tag | undefined => {
  return presetTags.find(tag => tag.id === id);
};

export const getTagByName = (name: string): Tag | undefined => {
  return presetTags.find(tag => tag.name === name);
};
