export const notificationMessages = [
  '今天有什么开心的事吗？😊',
  '记录一件小确幸吧 ✨',
  '你的好心情日记在等你 📝',
  '又到了记录幸福的时间啦 💛',
  '今天发生了什么美好的事？🌈',
  '别忘了记录今天的美好时刻 🌟',
  '幸福需要被记录，快来写点什么吧 💕',
  '每一天都值得被珍藏 💫',
];

export const getRandomNotificationMessage = (): string => {
  const index = Math.floor(Math.random() * notificationMessages.length);
  return notificationMessages[index];
};
