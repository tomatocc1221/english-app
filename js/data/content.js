export const shadowingContent = [
  // L1 - 入门
  { id: 's1', level: 1, scene: 'daily', title: '自我介绍', text: "Hi, my name is John. Nice to meet you.", translation: "你好，我叫约翰。很高兴认识你。", keywords: ['nice to meet you'], audioText: "Hi, my name is John. Nice to meet you." },
  { id: 's2', level: 1, scene: 'daily', title: '问候', text: "Good morning! How are you today?", translation: "早上好！你今天怎么样？", keywords: ['good morning', 'how are you'], audioText: "Good morning! How are you today?" },
  { id: 's3', level: 1, scene: 'daily', title: '道别', text: "See you later. Have a nice day!", translation: "待会见。祝你有美好的一天！", keywords: ['see you later', 'have a nice day'], audioText: "See you later. Have a nice day!" },
  { id: 's4', level: 1, scene: 'travel', title: '问路', text: "Excuse me, where is the nearest subway station?", translation: "打扰一下，最近的地铁站在哪里？", keywords: ['excuse me', 'nearest', 'subway station'], audioText: "Excuse me, where is the nearest subway station?" },
  { id: 's5', level: 1, scene: 'travel', title: '打车', text: "Could you take me to the airport, please?", translation: "请送我去机场好吗？", keywords: ['take me to', 'airport'], audioText: "Could you take me to the airport, please?" },

  // L2 - 进阶
  { id: 's6', level: 2, scene: 'daily', title: '点餐', text: "I'd like to order a coffee and a sandwich, please. Could I have that to go?", translation: "我想点一杯咖啡和一个三明治。可以打包吗？", keywords: ['order', 'to go'], audioText: "I'd like to order a coffee and a sandwich, please. Could I have that to go?" },
  { id: 's7', level: 2, scene: 'social', title: '相约', text: "Hey, do you want to grab lunch together this weekend? I know a great place nearby.", translation: "嘿，这周末一起吃午饭吗？我知道附近有个好地方。", keywords: ['grab lunch', 'weekend', 'nearby'], audioText: "Hey, do you want to grab lunch together this weekend? I know a great place nearby." },
  { id: 's8', level: 2, scene: 'social', title: '赞美', text: "I really like your outfit! Where did you get it?", translation: "我很喜欢你的穿搭！在哪里买的？", keywords: ['outfit'], audioText: "I really like your outfit! Where did you get it?" },
  { id: 's9', level: 2, scene: 'travel', title: '酒店入住', text: "I have a reservation under the name of Smith. I'd like to check in, please.", translation: "我用史密斯的名字预订了。我想办理入住。", keywords: ['reservation', 'check in'], audioText: "I have a reservation under the name of Smith. I'd like to check in, please." },
  { id: 's10', level: 2, scene: 'work', title: '自我介绍(工作)', text: "I work as a software developer. I've been in this field for about three years.", translation: "我是一名软件开发者。我在这个领域工作了大约三年。", keywords: ['software developer', 'in this field'], audioText: "I work as a software developer. I've been in this field for about three years." },

  // L3 - 中级
  { id: 's11', level: 3, scene: 'social', title: '表达观点', text: "I think learning a new language opens up so many opportunities. You get to experience different cultures and meet interesting people.", translation: "我认为学习一门新语言能打开许多机会。你能体验不同的文化，结识有趣的人。", keywords: ['opens up', 'opportunities', 'experience'], audioText: "I think learning a new language opens up so many opportunities. You get to experience different cultures and meet interesting people." },
  { id: 's12', level: 3, scene: 'work', title: '开会', text: "Let's go over the project timeline. We need to finalize the design by Friday and start development next Monday.", translation: "我们过一遍项目时间表。周五前要定稿设计，下周一启动开发。", keywords: ['go over', 'timeline', 'finalize'], audioText: "Let's go over the project timeline. We need to finalize the design by Friday and start development next Monday." },
  { id: 's13', level: 3, scene: 'travel', title: '购物', text: "I'm looking for a gift for my friend. Do you have any recommendations? Something around fifty dollars would be great.", translation: "我在给朋友找礼物。你有什么推荐吗？大概五十美元左右的就行。", keywords: ['looking for', 'recommendations', 'around'], audioText: "I'm looking for a gift for my friend. Do you have any recommendations? Something around fifty dollars would be great." },
  { id: 's14', level: 3, scene: 'daily', title: '看病', text: "I've been feeling a bit under the weather lately. I think I might need to see a doctor.", translation: "我最近有点不舒服。我觉得可能需要去看医生。", keywords: ['under the weather', 'see a doctor'], audioText: "I've been feeling a bit under the weather lately. I think I might need to see a doctor." },
  { id: 's15', level: 3, scene: 'social', title: '推荐电影', text: "If you're into sci-fi movies, you should definitely check out the new one that just came out. The special effects are amazing.", translation: "如果你喜欢科幻电影，一定要看看刚上映的那部新片。特效太棒了。", keywords: ['sci-fi', 'check out', 'came out', 'special effects'], audioText: "If you're into sci-fi movies, you should definitely check out the new one that just came out. The special effects are amazing." },
];

export function getContentByLevel(level) { return shadowingContent.filter(c => c.level === level); }
export function getContentByScene(scene) { return shadowingContent.filter(c => c.scene === scene); }
export function getContentById(id) { return shadowingContent.find(c => c.id === id); }
export function getLevelLabels() { return { 1: '入门', 2: '进阶', 3: '中级', 4: '中高级', 5: '高级' }; }
