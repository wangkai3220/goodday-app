import { getAllRecords } from '../store/recordStore';

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isToday = (dateStr: string): boolean => {
  return dateStr === formatDate(new Date());
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const getMonthData = async (year: number, month: number): Promise<Array<{ date: string; day: number; hasRecord: boolean }>> => {
  const days = getDaysInMonth(year, month);
  const records = await getAllRecords();
  const recordDates = new Set(records.map(r => r.date));

  const result: Array<{ date: string; day: number; hasRecord: boolean }> = [];
  
  for (let i = 1; i <= days; i++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    result.push({
      date: dateStr,
      day: i,
      hasRecord: recordDates.has(dateStr),
    });
  }
  
  return result;
};

export const formatRelativeDate = (dateStr: string): string => {
  const today = new Date();
  const todayStr = formatDate(today);
  
  if (dateStr === todayStr) {
    return '今天';
  }
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);
  
  if (dateStr === yesterdayStr) {
    return '昨天';
  }
  
  const date = new Date(dateStr);
  const diffTime = today.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 7) {
    return `${diffDays}天前`;
  }
  
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 4) {
    return `${diffWeeks}周前`;
  }
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${diffMonths}个月前`;
  }
  
  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears}年前`;
};
