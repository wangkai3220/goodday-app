export const encouragements: string[] = [
  '记录成功！生活因你而美好 ✨',
  '又是一个充满幸福的日子！',
  '你的快乐值得被记住 💛',
  '每一天都是新的开始！',
  '小确幸积累成大幸福 🌈',
  '用心生活，每天都有小惊喜',
  '美好的一天，从记录开始',
  '你值得拥有所有的美好！',
  '生活中的小确幸，值得珍藏',
  '今天也是闪闪发光的一天 ✨',
  '记录生活，发现美好',
  '幸福就在身边，用心感受',
  '每一个微笑都值得被记录',
  '生活不止眼前的苟且，还有小确幸',
  '把每一天都过成值得回忆的日子',
  '愿你每一天都充满阳光和温暖 ☀️',
  '记录美好，留住感动',
  '生活中的小确幸，是最好的礼物',
];

export const getRandomEncouragement = (): string => {
  const index = Math.floor(Math.random() * encouragements.length);
  return encouragements[index];
};
