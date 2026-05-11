export const lightTheme = {
  primary: '#FF8C6B',
  background: '#FFF8F0',
  accent: {
    mint: '#7ECEC1',
    purple: '#C4B5E0',
    yellow: '#FFD666',
  },
  text: '#2D2D2D',
  textSecondary: '#666666',
  border: '#E8E8E8',
  card: '#FFFFFF',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
};

export const darkTheme = {
  primary: '#FF8C6B',
  background: '#1A1A1A',
  accent: {
    mint: '#6AB8AF',
    purple: '#A899C7',
    yellow: '#E8C45A',
  },
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  border: '#333333',
  card: '#2D2D2D',
  success: '#66BB6A',
  warning: '#FFA726',
  error: '#EF5350',
};

export type Theme = typeof lightTheme;
