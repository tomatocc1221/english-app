export const selfTalkPrompts = [
  // L1 - 简单描述
  { id: 'p1', level: 1, title: '描述你的早餐', hint: 'What did you eat? How did it taste?', prep: ['P: I had...', 'R: Because...', 'E: For example...'] },
  { id: 'p2', level: 1, title: '今天的计划', hint: 'What are you going to do today?', prep: ['P: Today I plan to...', 'R: I need to do this because...'] },
  { id: 'p3', level: 1, title: '介绍你的房间', hint: 'Describe what your room looks like.', prep: ['P: My room is...', 'E: There is a.../There are...'] },
  { id: 'p4', level: 1, title: '说说你的爱好', hint: 'What do you like to do in your free time? Why?', prep: ['P: I enjoy...', 'R: I like it because...'] },
  { id: 'p5', level: 1, title: '你的一天', hint: 'Walk through your typical day.', prep: ['P: My typical day starts with...', 'R: Then I...'] },

  // L2 - 观点表达
  { id: 'p6', level: 2, title: '最喜欢的季节', hint: 'Which season do you like best and why? Compare with another season.', prep: ['P: My favorite season is...', 'R: The main reason is...', 'E: Last summer/winter...'] },
  { id: 'p7', level: 2, title: '理想的工作', hint: 'What would your dream job be and why?', prep: ['P: My dream job would be...', 'R: Because...', 'E: If I had this job, I would...'] },
  { id: 'p8', level: 2, title: '手机依赖', hint: 'Do you think people spend too much time on phones?', prep: ['P: I think...', 'R: The reason I say this is...', 'E: For example...'] },
  { id: 'p9', level: 2, title: '养宠物', hint: 'Should everyone have a pet? Why or why not?', prep: ['P: In my opinion...', 'R: First of all...', 'E: My friend has a dog...'] },
  { id: 'p10', level: 2, title: '外卖 vs 做饭', hint: 'Which is better: ordering food or cooking at home?', prep: ['P: I prefer...', 'R: There are several reasons...', 'E: Last week...'] },

  // L3 - 深度讨论
  { id: 'p11', level: 3, title: '学英语最好的方法', hint: 'Based on your experience, what works best?', prep: ['P: The most effective way is...', 'R: Research shows...', 'E: In my own experience...'] },
  { id: 'p12', level: 3, title: '旅行的意义', hint: 'Why do people travel? What do they gain from it?', prep: ['P: Travel is important because...', 'R: It broadens...', 'E: When I went to...'] },
  { id: 'p13', level: 3, title: '线上 vs 线下社交', hint: 'Has technology changed how we make friends?', prep: ['P: I believe...', 'R: On one hand... On the other...', 'E: A good example is...'] },
  { id: 'p14', level: 3, title: '城市生活 vs 乡村生活', hint: 'Which is better and why?', prep: ['P: If I had to choose...', 'R: The biggest advantage is...', 'E: When I lived in...'] },
  { id: 'p15', level: 3, title: '未来的英语学习', hint: 'How will people learn languages in 10 years?', prep: ['P: I predict that...', 'R: Technology will...', 'E: Already we see...'] },

  // L4 - 中高级
  { id: 'p16', level: 4, title: '描述一个挑战', hint: 'Describe a challenging project or situation you faced. How did you handle it?', prep: ['P: One of the biggest challenges I faced was...', 'R: It was difficult because...', 'E: To overcome it, I...', 'P: Looking back, I learned that...'] },
  { id: 'p17', level: 4, title: '远程办公的利弊', hint: 'Should companies allow permanent remote work? Why or why not?', prep: ['P: In my opinion, remote work...', 'R: The main reason is...', 'E: For instance, many companies found that...', 'P: So overall, I believe...'] },
  { id: 'p18', level: 4, title: '理想的假期', hint: 'Describe your ideal vacation in detail. Where, what, why?', prep: ['P: My ideal vacation would be...', 'R: I chose this because...', 'E: Activities I would do include...', 'P: This kind of trip would...'] },
  { id: 'p19', level: 4, title: '什么样的领导是好领导', hint: 'What qualities make a great leader? Give examples.', prep: ['P: A great leader needs three key qualities...', 'R: First,... because...', 'E: For example, [person] demonstrated this when...', 'P: In conclusion, leadership is about...'] },
  { id: 'p20', level: 4, title: '如何应对压力', hint: 'How do you handle stress and pressure? What strategies work?', prep: ['P: When I feel stressed, I usually...', 'R: This works because...', 'E: Last month, when I had a tight deadline...', 'P: The key is to...'] },

  // L5 - 高级
  { id: 'p21', level: 5, title: '科技与社交', hint: 'Is technology making us more connected or more isolated?', prep: ['P: I believe technology is a double-edged sword...', 'R: On one hand,... On the other hand...', 'E: Take social media for example...', 'P: Ultimately, it depends on how we use it...'] },
  { id: 'p22', level: 5, title: '教育是否应该免费', hint: 'Should higher education be free for everyone?', prep: ['P: The question of free education is complex...', 'R: Proponents argue that... However, critics point out...', 'E: Countries like Germany have shown that...', 'P: My view is that...'] },
  { id: 'p23', level: 5, title: '成功的定义', hint: 'What does success mean to you personally?', prep: ['P: To me, success is not just about...', 'R: Society often measures success by..., but I think...', 'E: I know someone who... yet they feel...', 'P: True success, in my view, means...'] },
  { id: 'p24', level: 5, title: '气候变化：个人 vs 系统', hint: 'Can individuals make a difference, or is systemic change required?', prep: ['P: When it comes to climate change...', 'R: Individual actions matter because... However...', 'E: For example, even if everyone recycled...', 'P: So I believe the solution requires both...'] },
  { id: 'p25', level: 5, title: '如果能改变社会一件事', hint: 'If you could change one thing about society, what would it be and why?', prep: ['P: If I could change one thing, it would be...', 'R: I chose this because it affects...', 'E: In countries where this has been addressed...', 'P: Changing this would lead to...'] },
];
