// SoftSpeak v6.0 — Science-Backed CEFR A1→A2 Daily Practical (60%) + Foreign Trade (40%) Spiral Curriculum
// Inspired by Speak (Pattern + Substitution Drills + Multi-Turn Roleplay), Pimsleur (Anticipation Recall),
// Liulishuo (Chunk Shadowing + Blind Retell), Babbel/Busuu (CEFR Can-Do Syllabus + 10s Native Logic Tips),
// and SpeakGuru (Zero-Freeze Rescue Hints).
//
// Vocabulary rule: 100% junior-high simple words, natural 6-10 word complete sentences that work in real life.

export const STAGES = [
  {
    id: 'armor',
    num: 1,
    cefr: 'A1 生存防弹衣',
    track: 'daily',
    emoji: '🛡️',
    title: '开口防弹衣',
    subtitle: '听不懂请慢说、确认没听错、体面买时间，开口绝不冷场',
    color: '#FDF2D7',
    accent: '#9A6314',
  },
  {
    id: 'life',
    num: 2,
    cefr: 'A1-A2 吃喝逛买',
    track: 'daily',
    emoji: '☕',
    title: '吃喝逛买提需求',
    subtitle: '点饮品改糖冰、逛街讲预算尺码、商品有问题礼貌退换',
    color: '#FBE9DC',
    accent: '#C7693F',
  },
  {
    id: 'travel',
    num: 3,
    cefr: 'A2 出行与救急',
    track: 'daily',
    emoji: '✈️',
    title: '出行住宿与救急',
    subtitle: '酒店入住延时退房、问路算车程、突发状况清晰求助',
    color: '#E8F3EC',
    accent: '#3B7254',
  },
  {
    id: 'social',
    num: 4,
    cefr: 'A2 自然闲聊',
    track: 'daily',
    emoji: '💬',
    title: '自然社交聊得来',
    subtitle: '自我介绍聊工作、自然约饭约咖啡、说出真实想法不冷场',
    color: '#F2EBFB',
    accent: '#634A94',
  },
  {
    id: 'trade_pitch',
    num: 5,
    cefr: '外贸实战 · 上',
    track: 'trade',
    emoji: '🤝',
    title: '外贸破冰与谈价',
    subtitle: '展会留客、简单词讲透产品卖点、问目标价和优雅守底价',
    color: '#E6F1FA',
    accent: '#2D6086',
  },
  {
    id: 'trade_deal',
    num: 6,
    cefr: '外贸实战 · 下',
    track: 'trade',
    emoji: '📦',
    title: '样品、交期与跟单',
    subtitle: '安排寄样、报生产海空运交期、稳住延期客、带老外吃火锅',
    color: '#E5F5F0',
    accent: '#226E5B',
  },
];

// Kept for backward compatibility with any components importing CATEGORIES
export const CATEGORIES = [
  { id: 'all', label: '全部课程', emoji: '🧭' },
  ...STAGES.map((s) => ({ id: s.id, label: s.title, emoji: s.emoji })),
];

export const UNITS = [
  // =========================================================================
  // STAGE 1 · 🛡️ 开口防弹衣 (Daily 1-3)
  // =========================================================================
  {
    id: 'armor-slower',
    stageId: 'armor',
    track: 'daily',
    emoji: '🛡️',
    title: '听不懂老外说话，大方请慢说',
    canDo: '学会礼貌让对方放慢语速、重复或写下来',
    duration: '2-3 分钟',
    patternFormula: 'Sorry, could you [动作] for me?',
    patternZh: '不好意思，您能帮我[做某事]吗？',
    nativeTip:
      '真实交流最怕听不懂装懂！老外语速快时，用「Sorry, could you...」开头既礼貌又大方，对方 99% 会微笑放慢语速配合你。',
    hero: {
      en: 'Sorry, could you say that a bit slower?',
      zh: '不好意思，您能稍微说慢一点吗？',
      rhythm: '**SOR**-ry, could you **SAY** that a bit **SLOW**-er?',
      orderTip: '先礼貌道歉（Sorry），再用 could you 提请求，最后加上 a bit slower（慢一点点）。',
      chunks: [
        { en: 'Sorry,', zh: '不好意思，' },
        { en: 'could you say that', zh: '您能把那句说得' },
        { en: 'a bit slower?', zh: '稍微慢一点吗？' },
      ],
      blocks: [
        { en: 'Sorry,', zh: '不好意思，', role: 'extra' },
        { en: 'could you', zh: '您能否', role: 'who' },
        { en: 'say that', zh: '说那句', role: 'action' },
        { en: 'a bit slower?', zh: '稍微慢点？', role: 'what' },
      ],
      wordNotes: {
        slower: { zh: '更慢一点', tip: 'a bit slower = 稍微慢一丢丢，听着特别客气！' },
      },
    },
    drills: [
      {
        sceneZh: '没听清对方刚报的数字，请再说一遍',
        before: 'Sorry, could you ',
        after: ', please?',
        slot: 'say that again',
        choices: ['say that again', 'eat that again', 'go home now'],
        fullEn: 'Sorry, could you say that again, please?',
        fullZh: '不好意思，请问能再说一遍吗？',
      },
      {
        sceneZh: '对方报了英文名或邮箱，请拼读一下',
        before: 'Sorry, could you ',
        after: ' for me?',
        slot: 'spell your name',
        choices: ['spell your name', 'buy your bag', 'open the door'],
        fullEn: 'Sorry, could you spell your name for me?',
        fullZh: '不好意思，能帮我拼一下您的名字吗？',
      },
      {
        sceneZh: '地址或价格太难记，请对方写下来',
        before: 'Sorry, could you ',
        after: ' for me?',
        slot: 'write that down',
        choices: ['write that down', 'sleep right now', 'walk too fast'],
        fullEn: 'Sorry, could you write that down for me?',
        fullZh: '不好意思，能帮我把那个写下来吗？',
      },
    ],
    roleplay: {
      setting: '你在机场柜台领登机牌，伦敦地勤 Emma 语速飞快，你用刚学的防弹衣稳稳沟通！',
      partner: { name: 'Emma', role: '伦敦机场地勤', avatar: '🛫' },
      turns: [
        {
          npcEn: 'Welcome! Your flight leaves from Gate 24B in forty minutes, boarding starts soon.',
          npcZh: '欢迎！您的航班 40 分钟后从 24B 登机口起飞，马上就开始登机了。',
          goalZh: '她语速太快没听清，礼貌请她稍微说慢一点',
          replies: [
            {
              en: 'Sorry, could you say that a bit slower?',
              zh: '不好意思，您能稍微说慢一点吗？',
              tag: '今日主角骨架',
            },
            {
              en: 'Sorry, could you say that again, please?',
              zh: '不好意思，请问能再说一遍吗？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Of course! Your gate is twenty-four B. And here is your boarding pass.',
          npcZh: '当然可以！您的登机口是 24B。这是您的登机牌。',
          goalZh: '怕记混登机口，顺手请她帮你写下来',
          replies: [
            {
              en: 'Sorry, could you write that down for me?',
              zh: '不好意思，能帮我把那个写下来吗？',
              tag: '换词实战',
            },
            {
              en: 'Got it! Gate twenty-four B, right?',
              zh: '明白了！是 24B 登机口对吧？',
              tag: '自然确认',
            },
          ],
        },
        {
          npcEn: 'Sure, I wrote it right here on your ticket. Have a safe flight!',
          npcZh: '好呀，我直接写在您的机票上了。祝您一路平安！',
          goalZh: '开心道谢并告别',
          replies: [
            {
              en: 'Thank you so much! You are so kind.',
              zh: '太感谢啦！您人真好。',
              tag: '温暖收尾',
            },
            {
              en: 'Thanks a lot! Have a nice day.',
              zh: '非常感谢！祝您今天愉快。',
              tag: '礼貌告别',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'armor-mean',
    stageId: 'armor',
    track: 'daily',
    emoji: '🔍',
    title: '只听懂一半？优雅确认没误会',
    canDo: '用「您是指……吗？」把关键信息核对清楚',
    duration: '2-3 分钟',
    patternFormula: 'Wait, do you mean [你理解的意思]?',
    patternZh: '等等，您的意思是[……]吗？',
    nativeTip:
      '老外说一大段只听懂两三个关键词时，别慌！用「Do you mean...」把你猜的重点复述一遍，既自然又能避免约错时间、听错价格的大坑。',
    hero: {
      en: 'Wait, do you mean we can pick it up today?',
      zh: '等等，您的意思是我们今天就能来取吗？',
      rhythm: '**WAIT**, do you **MEAN** we can **PICK** it up to-**DAY**?',
      orderTip: '「do you mean」后面直接接一个正常语序的简单句，完全不用倒装！',
      chunks: [
        { en: 'Wait, do you mean', zh: '等等，您的意思是' },
        { en: 'we can pick it up', zh: '我们可以取货' },
        { en: 'today?', zh: '就在今天吗？' },
      ],
      blocks: [
        { en: 'Wait,', zh: '等等，', role: 'extra' },
        { en: 'do you mean', zh: '您是指', role: 'action' },
        { en: 'we can pick it up', zh: '我们能去取', role: 'what' },
        { en: 'today?', zh: '今天吗？', role: 'time' },
      ],
      wordNotes: {
        mean: { zh: '意思是/指', tip: 'Do you mean...? 确认理解第一神句！' },
        pick: { zh: '取/拿(pick up)', tip: 'pick it up = 去取件/取餐/接人' },
      },
    },
    drills: [
      {
        sceneZh: '跟卖家或客户确认：这个价格包含运费吗？',
        before: 'Wait, do you mean ',
        after: '?',
        slot: 'this price includes shipping',
        choices: ['this price includes shipping', 'you like hot coffee', 'the weather is cold'],
        fullEn: 'Wait, do you mean this price includes shipping?',
        fullZh: '等等，您的意思是这个价格已经含运费了吗？',
      },
      {
        sceneZh: '确认见面时间：您是指明天下午三点吗？',
        before: 'Wait, do you mean ',
        after: '?',
        slot: 'three o\'clock tomorrow',
        choices: ["three o'clock tomorrow", 'two cups of water', 'a big red apple'],
        fullEn: "Wait, do you mean three o'clock tomorrow?",
        fullZh: '等等，您是指明天三点整吗？',
      },
      {
        sceneZh: '在店里确认对方是不是要黑色小号',
        before: 'Wait, do you mean ',
        after: '?',
        slot: 'the small size in black',
        choices: ['the small size in black', 'walk to the park', 'close the window'],
        fullEn: 'Wait, do you mean the small size in black?',
        fullZh: '等等，您是指黑色的那个小号吗？',
      },
    ],
    roleplay: {
      setting: '你在干洗店/取件柜台问衣服好了没，店员 Leo 说了好几句，你一步步核对清楚！',
      partner: { name: 'Leo', role: '门店小哥', avatar: '🛍️' },
      turns: [
        {
          npcEn: 'Oh, your jacket is almost done! Just come back after three.',
          npcZh: '哦，您的外套快弄好了！三点以后回来拿就行。',
          goalZh: '确认一下是不是今天就能取走',
          replies: [
            {
              en: 'Wait, do you mean we can pick it up today?',
              zh: '等等，您的意思是我们今天就能来取吗？',
              tag: '今日主角骨架',
            },
            {
              en: 'Sorry, could you say that a bit slower?',
              zh: '不好意思，您能稍微说慢一点吗？',
              tag: '复现第1课防弹衣',
            },
          ],
        },
        {
          npcEn: 'Yes, today at three! And the total is twenty dollars, all included.',
          npcZh: '对，今天三点！总共 20 美元，全部包含在内。',
          goalZh: '顺手确认这个价格是不是已经包含所有费用/运费',
          replies: [
            {
              en: 'Wait, do you mean this price includes shipping?',
              zh: '等等，您的意思是这个价格含运费吗？',
              tag: '换词实战',
            },
            {
              en: 'Great! Can I pay by card or phone now?',
              zh: '太好了！我现在可以刷卡还是用手机付？',
              tag: '自然追问',
            },
          ],
        },
        {
          npcEn: 'Yes, all included, and card is totally fine! See you at three.',
          npcZh: '对，全都包了，刷卡完全没问题！三点见。',
          goalZh: '轻松确认并约好三点见',
          replies: [
            {
              en: 'Sounds great! See you at three o\'clock.',
              zh: '听起来太棒了！三点见。',
              tag: '地道收尾',
            },
            {
              en: 'Perfect! Thanks a lot for your help.',
              zh: '完美！非常感谢你的帮忙。',
              tag: '礼貌收尾',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'armor-check',
    stageId: 'armor',
    track: 'daily',
    emoji: '⏱️',
    title: '答不上来先买时间，体面晚点回',
    canDo: '学会职场与生活最通用的「我查一下再回复您」',
    duration: '2-3 分钟',
    patternFormula: 'Let me [先去查/问的事] and get back to you.',
    patternZh: '让我先[去查/问一下]，待会回复您。',
    nativeTip:
      '不管是朋友约饭、领导问进度，还是老外客户突然问价格/运费，千万别结巴！这句「Let me... and get back to you」全网商务人士每天都在用，一说就显得超专业。',
    hero: {
      en: 'Let me check my schedule and get back to you.',
      zh: '让我看一下我的日程，待会回复你。',
      rhythm: '**LET** me **CHECK** my **SCHED**-ule and get **BACK** to you.',
      orderTip: '记住固定尾巴「get back to you」= 查完回头联系你！',
      chunks: [
        { en: 'Let me check', zh: '让我查看一下' },
        { en: 'my schedule', zh: '我的日程安排' },
        { en: 'and get back to you.', zh: '然后回复你。' },
      ],
      blocks: [
        { en: 'Let me', zh: '让我', role: 'who' },
        { en: 'check my schedule', zh: '查下我的日程', role: 'action' },
        { en: 'and get back', zh: '再回复', role: 'what' },
        { en: 'to you.', zh: '给你。', role: 'extra' },
      ],
      wordNotes: {
        schedule: { zh: '日程/时间表', tip: '美音读 SKE-jool，英音读 SHE-jool，都对！' },
      },
    },
    drills: [
      {
        sceneZh: '外贸客户问新款式多少钱，先查报价再回',
        before: 'Let me ',
        after: ' and get back to you.',
        slot: 'check the price',
        choices: ['check the price', 'drink some tea', 'buy a ticket'],
        fullEn: 'Let me check the price and get back to you.',
        fullZh: '让我查一下价格，待会回复您。',
      },
      {
        sceneZh: '客户问 500 件有没有现货，先查库存',
        before: 'Let me ',
        after: ' and get back to you.',
        slot: 'check our stock',
        choices: ['check our stock', 'watch a movie', 'wash my hands'],
        fullEn: 'Let me check our stock and get back to you.',
        fullZh: '让我查一下我们的库存，待会回复您。',
      },
      {
        sceneZh: '遇到特批折扣，先去请示老板',
        before: 'Let me ',
        after: ' and get back to you.',
        slot: 'ask my boss',
        choices: ['ask my boss', 'eat my lunch', 'find my shoes'],
        fullEn: 'Let me ask my boss and get back to you.',
        fullZh: '让我问一下老板，待会回复您。',
      },
    ],
    roleplay: {
      setting: '同事/老朋友 Mia 突然拉你明天一起见个朋友，你先优雅缓兵，再敲定联系时间！',
      partner: { name: 'Mia', role: '热情搭子', avatar: '💬' },
      turns: [
        {
          npcEn: 'Hey! Are you free for dinner with Alex tomorrow night?',
          npcZh: '嘿！你明晚有空和 Alex 一起吃晚饭吗？',
          goalZh: '还没看明天安排，先体面说查一下日程再回复',
          replies: [
            {
              en: 'Let me check my schedule and get back to you.',
              zh: '让我看一下日程，待会回复你。',
              tag: '今日主角骨架',
            },
            {
              en: 'Wait, do you mean tomorrow night at seven?',
              zh: '等等，你是指明晚七点吗？',
              tag: '复现第2课确认句',
            },
          ],
        },
        {
          npcEn: 'Sure, no rush! When do you think you will know?',
          npcZh: '好呀不着急！你大概什么时候能确定呢？',
          goalZh: '给对方一个明确安心的回复时间',
          replies: [
            {
              en: 'I will message you tonight before eight.',
              zh: '我今晚八点前给你发消息。',
              tag: '清晰给时间',
            },
            {
              en: 'Let me ask my boss and get back to you soon.',
              zh: '我先跟老板确认下加班不，很快回你。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Awesome! Just send me a quick text later. Talk soon!',
          npcZh: '太棒了！晚点发条消息给我就行，待会聊！',
          goalZh: '爽快收尾告别',
          replies: [
            {
              en: 'Sounds good! Talk to you tonight.',
              zh: '听起来不错！今晚聊。',
              tag: '自然收尾',
            },
            {
              en: 'Sure thing! Thanks for waiting.',
              zh: '没问题！谢谢你等我一下。',
              tag: '礼貌收尾',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 2 · ☕ 吃喝逛买提具体需求 (Daily 4-6)
  // =========================================================================
  {
    id: 'life-order',
    stageId: 'life',
    track: 'daily',
    emoji: '☕',
    title: '点咖啡点餐，精准改糖冰与忌口',
    canDo: '一口气说清想要的饮品/餐食 + 少糖/去冰/不辣等要求',
    duration: '2-3 分钟',
    patternFormula: 'Can I get [饮品/食物] with [要求], please?',
    patternZh: '请问能给我来一份[……]，配[要求]吗？',
    nativeTip:
      '欧美咖啡馆和餐厅点单，最地道自然的开头就是「Can I get...」，后面加一个「with less sugar / with no ice」就能精准定制，比说 I want 礼貌顺耳一百倍！',
    hero: {
      en: 'Can I get an iced latte with less sugar, please?',
      zh: '请问能给我来一杯少糖冰拿铁吗？',
      rhythm: 'Can I **GET** an iced **LAT**-te with **LESS** **SU**-gar, **PLEASE**?',
      orderTip: '先说主品（an iced latte），再加 with + 你的定制要求（less sugar），最后加 please！',
      chunks: [
        { en: 'Can I get', zh: '请问能给我来' },
        { en: 'an iced latte', zh: '一杯冰拿铁' },
        { en: 'with less sugar, please?', zh: '要少糖，谢谢？' },
      ],
      blocks: [
        { en: 'Can I get', zh: '我能要', role: 'action' },
        { en: 'an iced latte', zh: '一杯冰拿铁', role: 'what' },
        { en: 'with less sugar,', zh: '少糖的，', role: 'extra' },
        { en: 'please?', zh: '谢谢？', role: 'extra' },
      ],
      wordNotes: {
        less: { zh: '少一点', tip: 'less sugar 少糖，less ice 少冰，万能！' },
        latte: { zh: '拿铁咖啡', tip: '读 LAH-tay，不是中文“拉特”哦～' },
      },
    },
    drills: [
      {
        sceneZh: '中国胃点冰茶但不要加冰块',
        before: 'Can I get ',
        after: ', please?',
        slot: 'an iced tea with no ice',
        choices: ['an iced tea with no ice', 'a big blue bus', 'two sunny days'],
        fullEn: 'Can I get an iced tea with no ice, please?',
        fullZh: '请问能给我来一杯去冰的冰茶吗？',
      },
      {
        sceneZh: '点炒面但不要放辣椒',
        before: 'Can I get ',
        after: ', please?',
        slot: 'fried noodles with no chili',
        choices: ['fried noodles with no chili', 'a fast white train', 'ten new books'],
        fullEn: 'Can I get fried noodles with no chili, please?',
        fullZh: '请问能来一份不放辣的炒面吗？',
      },
      {
        sceneZh: '结账时顺手要一个打包袋和小票',
        before: 'Can I get ',
        after: ', please?',
        slot: 'a bag and a receipt',
        choices: ['a bag and a receipt', 'a rain and a cloud', 'a bed and a wall'],
        fullEn: 'Can I get a bag and a receipt, please?',
        fullZh: '请问能给我一个袋子和一张小票吗？',
      },
    ],
    roleplay: {
      setting: '走进街角精品咖啡馆，阳光店员 Sam 正在柜台等你点单，还有追问堂食还是打包！',
      partner: { name: 'Sam', role: '咖啡馆小哥', avatar: '☕' },
      turns: [
        {
          npcEn: 'Hi there! Welcome in. What can I get for you today?',
          npcZh: '嗨！欢迎光临。今天想喝点什么呀？',
          goalZh: '用刚学的骨架点一杯定制糖度/冰量的饮品',
          replies: [
            {
              en: 'Can I get an iced latte with less sugar, please?',
              zh: '请问能来一杯少糖冰拿铁吗？',
              tag: '今日主角骨架',
            },
            {
              en: 'Can I get an iced tea with no ice, please?',
              zh: '请问能来一杯去冰的冰茶吗？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Sure thing! Is that for here or to go? Anything else?',
          npcZh: '没问题！这是在这里喝还是打包带走？还需要别的吗？',
          goalZh: '回答要打包，顺便要个袋子或小票',
          replies: [
            {
              en: 'To go, please. Can I get a bag and a receipt, please?',
              zh: '带走谢谢。请问能给我一个袋子和一张小票吗？',
              tag: '换词实战',
            },
            {
              en: 'For here, please. That is all for now.',
              zh: '在这里喝，谢谢。暂时就这些啦。',
              tag: '简洁回答',
            },
          ],
        },
        {
          npcEn: 'No problem! That comes to five dollars. You can tap your card here.',
          npcZh: '没问题！一共 5 美元，您可以在这里碰一下刷卡。',
          goalZh: '付款并礼貌道谢',
          replies: [
            {
              en: 'Thanks! Can I pay by phone here?',
              zh: '谢谢！我能用手机刷一下吗？',
              tag: '实用追问',
            },
            {
              en: 'Great, thank you so much!',
              zh: '太好了，非常感谢！',
              tag: '开心收尾',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'life-shop',
    stageId: 'life',
    track: 'daily',
    emoji: '🛍️',
    title: '逛街清晰提预算、尺码和款式',
    canDo: '主动告诉店员自己想找什么，不再只会说 just looking',
    duration: '2-3 分钟',
    patternFormula: "I'm looking for something [具体要求].",
    patternZh: '我在找一款[具体要求]的东西。',
    nativeTip:
      '想买东西又不知道那个物品英文叫啥？直接用万能词「something」兜底！后面接便宜一点、轻一点、小一码，逛街和帮老外客户选品都超管用。',
    hero: {
      en: "I'm looking for something a bit cheaper and lighter.",
      zh: '我在找稍微便宜一点、轻便一点的款式。',
      rhythm: "I'm **LOOK**-ing for **SOME**-thing a bit **CHEAP**-er and **LIGHT**-er.",
      orderTip: '「a bit + 比较级」（a bit cheaper / a bit smaller）语气比 too expensive 委婉太多啦！',
      chunks: [
        { en: "I'm looking for", zh: '我正在找' },
        { en: 'something', zh: '某款东西' },
        { en: 'a bit cheaper and lighter.', zh: '稍微便宜轻便点的。' },
      ],
      blocks: [
        { en: "I'm looking for", zh: '我在找', role: 'action' },
        { en: 'something', zh: '某个款式', role: 'what' },
        { en: 'a bit cheaper', zh: '稍微便宜点', role: 'extra' },
        { en: 'and lighter.', zh: '且轻便的。', role: 'extra' },
      ],
      wordNotes: {
        cheaper: { zh: '更便宜一点', tip: 'a bit cheaper = 稍微亲民一点的价位' },
        lighter: { zh: '更轻便一点', tip: 'gh 不发音，读 LITE-er！' },
      },
    },
    drills: [
      {
        sceneZh: '看中了一件外套，想找小一码的',
        before: "I'm looking for something ",
        after: '.',
        slot: 'in a smaller size',
        choices: ['in a smaller size', 'at six this morning', 'with hot soup'],
        fullEn: "I'm looking for something in a smaller size.",
        fullZh: '我在找小一码的同款。',
      },
      {
        sceneZh: '觉得颜色太暗，想找亮一点的颜色',
        before: "I'm looking for something ",
        after: '.',
        slot: 'in a brighter color',
        choices: ['in a brighter color', 'on a rainy day', 'for five minutes'],
        fullEn: "I'm looking for something in a brighter color.",
        fullZh: '我在找颜色稍微亮一点的。',
      },
      {
        sceneZh: '想给朋友挑一份不错的伴手礼',
        before: "I'm looking for something ",
        after: '.',
        slot: 'nice as a gift',
        choices: ['nice as a gift', 'fast on the road', 'heavy and wet'],
        fullEn: "I'm looking for something nice as a gift.",
        fullZh: '我在找适合当礼物送人的好东西。',
      },
    ],
    roleplay: {
      setting: '你在一家时尚买手店挑旅行包，热情店员 Amy 来帮忙推荐，你精准表达自己的需求！',
      partner: { name: 'Amy', role: '买手店店员', avatar: '👗' },
      turns: [
        {
          npcEn: 'Hi! Welcome to our shop. Are you looking for anything today?',
          npcZh: '嗨！欢迎来到我们店。今天想找点什么吗？',
          goalZh: '清楚说出你想找稍微便宜轻便一点的款式',
          replies: [
            {
              en: "I'm looking for something a bit cheaper and lighter.",
              zh: '我在找稍微便宜、轻便一点的款式。',
              tag: '今日主角骨架',
            },
            {
              en: "I'm looking for something nice as a gift.",
              zh: '我在找一份适合送人的精致礼物。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'How about this travel bag? It is super light and on sale for thirty dollars!',
          npcZh: '这款旅行包怎么样？超级轻便，今天特价只要 30 美元！',
          goalZh: '挺心动的，再问问有没有更亮的颜色或更小的尺寸',
          replies: [
            {
              en: "Ooh, I like it! I'm looking for something in a brighter color.",
              zh: '哇挺喜欢的！我想看看有没有更亮一点的颜色。',
              tag: '换词实战',
            },
            {
              en: 'Nice! Can I try it on and check the mirror?',
              zh: '好看！我能背上照照镜子吗？',
              tag: '实战逛街',
            },
          ],
        },
        {
          npcEn: 'We have cream white and sage green right here! Would you like to take one?',
          npcZh: '我们这边有奶白色和鼠尾草绿！您想带一个走吗？',
          goalZh: '爽快决定买下它',
          replies: [
            {
              en: "Yes! I'll take the cream white one, please.",
              zh: '要的！请帮我拿这个奶白色的吧。',
              tag: '干脆买单',
            },
            {
              en: 'Wait, let me think for one minute, thanks!',
              zh: '等等，让我再考虑一分钟，谢谢！',
              tag: '优雅缓兵',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'life-change',
    stageId: 'life',
    track: 'daily',
    emoji: '🔄',
    title: '拿错/不合身？礼貌要求更换',
    canDo: '遇到上错饮品、买错尺码或小瑕疵时，大方沟通不吃亏',
    duration: '2-3 分钟',
    patternFormula: 'Excuse me, could I change this to [想换成的]?',
    patternZh: '不好意思，我能把这个换成[……]吗？',
    nativeTip:
      '很多中国朋友遇到上错饮品或买错号不好意思开口。记住「Excuse me, could I change this to...」，态度温柔有礼，老外店员都会非常乐意立刻帮你换！',
    hero: {
      en: 'Excuse me, could I change this to a warm one?',
      zh: '不好意思，请问我能把这杯换成热的吗？',
      rhythm: 'Ex-**CUSE** me, could I **CHANGE** this to a **WARM** one?',
      orderTip: 'change A to B = 把 A 换成 B，用 one 代替刚提到的那杯/那件，超省词！',
      chunks: [
        { en: 'Excuse me,', zh: '不好意思打扰，' },
        { en: 'could I change this', zh: '我能把这个换成' },
        { en: 'to a warm one?', zh: '一杯热的吗？' },
      ],
      blocks: [
        { en: 'Excuse me,', zh: '不好意思，', role: 'extra' },
        { en: 'could I', zh: '我能否', role: 'who' },
        { en: 'change this', zh: '把这个换成', role: 'action' },
        { en: 'to a warm one?', zh: '热的？', role: 'what' },
      ],
      wordNotes: {
        change: { zh: '更换/换成', tip: 'change this to... 换尺码换座位换口味全通用！' },
      },
    },
    drills: [
      {
        sceneZh: '衣服买小了，想换成中号（medium）',
        before: 'Excuse me, could I change this to ',
        after: '?',
        slot: 'a medium size',
        choices: ['a medium size', 'a cold rain', 'my old phone'],
        fullEn: 'Excuse me, could I change this to a medium size?',
        fullZh: '不好意思，我能把这件换成中号吗？',
      },
      {
        sceneZh: '餐厅/飞机上想换一个靠窗的座位',
        before: 'Excuse me, could I change this to ',
        after: '?',
        slot: 'a window seat',
        choices: ['a window seat', 'a hot soup', 'a black bag'],
        fullEn: 'Excuse me, could I change this to a window seat?',
        fullZh: '不好意思，请问能帮我换成靠窗的座位吗？',
      },
      {
        sceneZh: '发现商品有点划痕，想换一个全新的',
        before: 'Excuse me, could I change this for ',
        after: '?',
        slot: 'a new one',
        choices: ['a new one', 'five dollars', 'last Friday'],
        fullEn: 'Excuse me, could I change this for a new one?',
        fullZh: '不好意思，请问能帮我换一个全新的吗？',
      },
    ],
    roleplay: {
      setting: '你在门店买了件卫衣，回家试穿有点紧，拿回店里找店员 Amy 礼貌换尺码！',
      partner: { name: 'Amy', role: '门店客服', avatar: '🛍️' },
      turns: [
        {
          npcEn: 'Hi again! How can I help you today?',
          npcZh: '嗨又见面啦！今天有什么可以帮您的？',
          goalZh: '礼貌提出想把这件换成中号或全新的',
          replies: [
            {
              en: 'Excuse me, could I change this to a medium size?',
              zh: '不好意思，请问我能把这件换成中号吗？',
              tag: '换词实战',
            },
            {
              en: 'Excuse me, could I change this for a new one?',
              zh: '不好意思，请问能帮我换一件全新的吗？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Of course! Do you have your receipt with you?',
          npcZh: '当然可以！您带着购物小票吗？',
          goalZh: '递上小票给对方确认',
          replies: [
            {
              en: 'Yes, here is my receipt and the bag.',
              zh: '带着呢，这是我的小票和袋子。',
              tag: '自然回应',
            },
            {
              en: 'Let me check my bag for a second. Here it is!',
              zh: '让我翻一下包，找着啦在这里！',
              tag: '地道口语',
            },
          ],
        },
        {
          npcEn: 'All set! Here is your medium one. Anything else I can do for you?',
          npcZh: '换好啦！这是您的中号。还有其他需要帮忙的吗？',
          goalZh: '开心收下并道谢',
          replies: [
            {
              en: 'No, that is all. Thank you so much!',
              zh: '没有啦，就这些。太感谢您了！',
              tag: '完美收尾',
            },
            {
              en: 'Thanks a lot! I really love this shop.',
              zh: '非常感谢！我超喜欢你们家店。',
              tag: '高情商收尾',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 3 · ✈️ 出行住宿与突发救急 (Daily 7-9)
  // =========================================================================
  {
    id: 'travel-hotel',
    stageId: 'travel',
    track: 'daily',
    emoji: '🏨',
    title: '酒店办理入住 & 问早餐/退房',
    canDo: '从报预订姓名到申请延时退房，出国住酒店全程自如',
    duration: '2-3 分钟',
    patternFormula: 'Hi, I have a booking under [名字].',
    patternZh: '你好，我用[名字]预订了房间。',
    nativeTip:
      '不管是酒店入住还是网红餐厅订座，报预订信息全都是「I have a booking under...」（under = 登记在……名下），一开口就像经常出国旅游的老手！',
    hero: {
      en: 'Hi, I have a booking under the name Chen.',
      zh: '你好，我用陈这个姓预订了房间。',
      rhythm: '**HI**, I have a **BOOK**-ing **UN**-der the name **CHEN**.',
      orderTip: 'booking = 预订（比 reservation 简单好读十倍，英美通用！）。',
      chunks: [
        { en: 'Hi, I have a booking', zh: '你好，我有一个预订' },
        { en: 'under the name', zh: '登记在姓名' },
        { en: 'Chen.', zh: '陈的名下。' },
      ],
      blocks: [
        { en: 'Hi,', zh: '你好，', role: 'extra' },
        { en: 'I have a booking', zh: '我有个预订', role: 'action' },
        { en: 'under the name', zh: '在姓氏下', role: 'what' },
        { en: 'Chen.', zh: '陈。', role: 'who' },
      ],
      wordNotes: {
        booking: { zh: '预订', tip: '比 reservation 好读十倍，住酒店订餐厅都能用！' },
        under: { zh: '在…名下', tip: 'under the name... = 登记在……名下' },
      },
    },
    drills: [
      {
        sceneZh: '顺手问前台早餐几点开始',
        before: 'Could you tell me ',
        after: '?',
        slot: 'what time breakfast starts',
        choices: ['what time breakfast starts', 'where my shoes are', 'how old you are'],
        fullEn: 'Could you tell me what time breakfast starts?',
        fullZh: '请问您能告诉我早餐几点开始吗？',
      },
      {
        sceneZh: '航班较晚，想申请下午两点再退房',
        before: 'Is it possible to ',
        after: '?',
        slot: 'check out at two',
        choices: ['check out at two', 'eat ten apples', 'fly to the moon'],
        fullEn: 'Is it possible to check out at two?',
        fullZh: '请问有可能下午两点再退房吗？',
      },
      {
        sceneZh: '拎着行李箱，问电梯在哪里',
        before: 'Could you tell me ',
        after: '?',
        slot: 'where the elevator is',
        choices: ['where the elevator is', 'when summer ends', 'why birds sing'],
        fullEn: 'Could you tell me where the elevator is?',
        fullZh: '请问您能告诉我电梯在哪里吗？',
      },
    ],
    roleplay: {
      setting: '长途飞行终于到达酒店前台，温柔前台 Emma 正在迎接你办理入住！',
      partner: { name: 'Emma', role: '酒店前台', avatar: '🏨' },
      turns: [
        {
          npcEn: 'Good evening! Welcome to Maple Hotel. Are you checking in today?',
          npcZh: '晚上好！欢迎来到枫叶酒店。您今天办理入住吗？',
          goalZh: '报出你的预订姓名',
          replies: [
            {
              en: 'Hi, I have a booking under the name Chen.',
              zh: '你好，我用陈这个姓预订了房间。',
              tag: '今日主角骨架',
            },
            {
              en: 'Yes, I booked a room for three nights under Chen.',
              zh: '是的，我用陈预订了三晚的房间。',
              tag: '进阶自然版',
            },
          ],
        },
        {
          npcEn: 'Found it! Room 508 on the fifth floor. Here are your key cards.',
          npcZh: '查到啦！五楼 508 房间。这是您的房卡。',
          goalZh: '问清楚早餐时间或电梯在哪',
          replies: [
            {
              en: 'Thanks! Could you tell me what time breakfast starts?',
              zh: '谢谢！请问早餐几点开始呀？',
              tag: '换词实战',
            },
            {
              en: 'Thank you! Could you tell me where the elevator is?',
              zh: '谢谢！请问电梯在哪里呀？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Breakfast is from seven to ten, and the elevator is right on your left!',
          npcZh: '早餐是七点到十点，电梯就在您左手边！',
          goalZh: '顺手确认能不能延时退房或开心道谢',
          replies: [
            {
              en: 'Awesome! Also, is it possible to check out at two?',
              zh: '太棒了！对了，请问有可能两点再退房吗？',
              tag: '换词实战',
            },
            {
              en: 'Got it! Thank you so much for your help.',
              zh: '明白啦！非常感谢您的帮忙。',
              tag: '轻松收尾',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'travel-time',
    stageId: 'travel',
    track: 'daily',
    emoji: '🚕',
    title: '问车程、问排队、问运输要多久',
    canDo: '一套骨架搞定旅游问路程 + 餐厅等位 + 外贸问航期',
    duration: '2-3 分钟',
    patternFormula: 'How long does it take to [做某事]?',
    patternZh: '[做某事]大概要花多长时间？',
    nativeTip:
      '这是英语里含金量最高的万能骨架之一！「How long does it take to + 动词」，旅游问去机场多久、吃饭等多久，以后外贸问空运/海运/生产要几天全靠它！',
    hero: {
      en: 'How long does it take to get to the airport?',
      zh: '去机场大概要多长时间？',
      rhythm: 'How **LONG** does it **TAKE** to **GET** to the **AIR**-port?',
      orderTip: '把「How long does it take to」当成一整块积木记住，后面直接接动词！',
      chunks: [
        { en: 'How long does it take', zh: '需要花多长时间' },
        { en: 'to get to', zh: '才能到达' },
        { en: 'the airport?', zh: '机场？' },
      ],
      blocks: [
        { en: 'How long', zh: '多久', role: 'time' },
        { en: 'does it take', zh: '它需要花', role: 'action' },
        { en: 'to get to', zh: '到达', role: 'what' },
        { en: 'the airport?', zh: '机场？', role: 'extra' },
      ],
      wordNotes: {
        take: { zh: '花费(时间)', tip: 'it takes ten minutes = 需要十分钟' },
      },
    },
    drills: [
      {
        sceneZh: '问走路去地铁站需要几分钟',
        before: 'How long does it take to ',
        after: '?',
        slot: 'walk to the station',
        choices: ['walk to the station', 'drink cold milk', 'read a small map'],
        fullEn: 'How long does it take to walk to the station?',
        fullZh: '走路去车站大概需要多久？',
      },
      {
        sceneZh: '网红餐厅门口问等位要多久',
        before: 'How long does it take to ',
        after: '?',
        slot: 'get a table',
        choices: ['get a table', 'make a coat', 'wash a cup'],
        fullEn: 'How long does it take to get a table?',
        fullZh: '等一张桌子大概要多久？',
      },
      {
        sceneZh: '外贸实景：问空运过去需要几天',
        before: 'How long does it take to ',
        after: '?',
        slot: 'ship by air',
        choices: ['ship by air', 'play a game', 'cook white rice'],
        fullEn: 'How long does it take to ship by air?',
        fullZh: '空运过去大概需要多长时间？',
      },
    ],
    roleplay: {
      setting: '你退房准备去赶飞机，向酒店礼宾小哥 Leo 打听去机场怎么走最快、要多久！',
      partner: { name: 'Leo', role: '酒店礼宾员', avatar: '🧭' },
      turns: [
        {
          npcEn: 'Heading out now? Can I call a taxi for you?',
          npcZh: '准备出发了吗？需要帮您叫辆出租车吗？',
          goalZh: '先问清楚去机场大概需要多久',
          replies: [
            {
              en: 'How long does it take to get to the airport?',
              zh: '去机场大概要多长时间呀？',
              tag: '今日主角骨架',
            },
            {
              en: 'How long does it take to walk to the station?',
              zh: '走路去车站大概要多久呀？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'By taxi it takes about thirty minutes. Subway is faster during rush hour.',
          npcZh: '打车大概 30 分钟。高峰期坐地铁会更快一点。',
          goalZh: '问一下走路去地铁站远不远，或者直接让他叫车',
          replies: [
            {
              en: 'Good to know! How long does it take to walk to the station?',
              zh: '太好了！走路去地铁站要多久呀？',
              tag: '换词实战',
            },
            {
              en: 'I have a big bag, so a taxi is better for me.',
              zh: '我箱子挺大的，对我来说还是打车方便些。',
              tag: '真实表达',
            },
          ],
        },
        {
          npcEn: 'Only five minutes on foot, or I can get a taxi in two minutes!',
          npcZh: '走路只要 5 分钟，或者我两分钟内就能帮您叫到出租车！',
          goalZh: '爽快决定并感谢他的贴心建议',
          replies: [
            {
              en: 'Only five minutes? I will walk then! Thanks a lot.',
              zh: '只要五分钟呀？那我走过去吧！多谢啦。',
              tag: '自然决定',
            },
            {
              en: 'Please call a taxi for me. Thank you so much!',
              zh: '麻烦帮我叫辆车吧。非常感谢！',
              tag: '礼貌请求',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'travel-sos',
    stageId: 'travel',
    track: 'daily',
    emoji: '🆘',
    title: '迷路/没电不社死，礼貌开口求助',
    canDo: '用「不好意思打扰，我正想找……」瞬间赢得路人热心帮忙',
    duration: '2-3 分钟',
    patternFormula: "Sorry to bother you, I'm trying to [想办的事].",
    patternZh: '不好意思打扰一下，我正想[办某件事]。',
    nativeTip:
      '路上拦陌生人问事，直接问「Where is...」有点突兀；先垫一句「Sorry to bother you」（不好意思打扰您一下），再说「I\'m trying to...」，老外听着超有教养，恨不得直接带你走过去！',
    hero: {
      en: "Sorry to bother you, I'm trying to find the subway.",
      zh: '不好意思打扰一下，我正想找地铁站。',
      rhythm: '**SOR**-ry to **BOTH**-er you, I\'m **TRY**-ing to **FIND** the **SUB**-way.',
      orderTip: 'bother = 打扰，前面加 Sorry to 变成“不好意思打扰您”，职场找同事问事也能用！',
      chunks: [
        { en: 'Sorry to bother you,', zh: '不好意思打扰一下，' },
        { en: "I'm trying to find", zh: '我正想找一下' },
        { en: 'the subway.', zh: '地铁站。' },
      ],
      blocks: [
        { en: 'Sorry to bother you,', zh: '不好意思打扰，', role: 'extra' },
        { en: "I'm trying to", zh: '我正想', role: 'action' },
        { en: 'find', zh: '找', role: 'action' },
        { en: 'the subway.', zh: '地铁站。', role: 'what' },
      ],
      wordNotes: {
        bother: { zh: '打扰/麻烦', tip: 'Sorry to bother you = 不好意思打扰啦！' },
        subway: { zh: '地铁', tip: '美国常用 subway，英国常用 underground/tube' },
      },
    },
    drills: [
      {
        sceneZh: '手机彻底没电了，进店借个插座充会儿电',
        before: 'Sorry to bother you, ',
        after: '?',
        slot: 'could I charge my phone here',
        choices: ['could I charge my phone here', 'do you sell hot soup', 'is it snowing outside'],
        fullEn: 'Sorry to bother you, could I charge my phone here?',
        fullZh: '不好意思打扰一下，我能在这给手机充会儿电吗？',
      },
      {
        sceneZh: '想找附近一家便利店买点日用品',
        before: "Sorry to bother you, I'm trying to ",
        after: '.',
        slot: 'find a convenience store',
        choices: ['find a convenience store', 'cook a big fish', 'paint the blue wall'],
        fullEn: "Sorry to bother you, I'm trying to find a convenience store.",
        fullZh: '不好意思打扰一下，我正想找一家便利店。',
      },
      {
        sceneZh: '上公交前确认这趟车去不去市中心',
        before: 'Sorry to bother you, ',
        after: '?',
        slot: 'does this bus go downtown',
        choices: ['does this bus go downtown', 'can I buy ten apples', 'are you very sleepy'],
        fullEn: 'Sorry to bother you, does this bus go downtown?',
        fullZh: '不好意思打扰一下，请问这趟公交车去市中心吗？',
      },
    ],
    roleplay: {
      setting: '手机只剩 2% 电量又有点找不到地铁口，你鼓起勇气向路边热心小哥 Leo 求助！',
      partner: { name: 'Leo', role: '热心本地路人', avatar: '🧑‍🦱' },
      turns: [
        {
          npcEn: 'Oh hey! You look a little lost. Need a hand?',
          npcZh: '嗨！你看着好像有点迷路啦，需要搭把手吗？',
          goalZh: '礼貌说明你正在找地铁站或便利店',
          replies: [
            {
              en: "Sorry to bother you, I'm trying to find the subway.",
              zh: '不好意思打扰一下，我正想找地铁站。',
              tag: '今日主角骨架',
            },
            {
              en: "Sorry to bother you, I'm trying to find a convenience store.",
              zh: '不好意思打扰一下，我正想找一家便利店。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'No bother at all! Go straight, then turn left at the coffee shop.',
          npcZh: '一点都不打扰！直走，然后在咖啡店那里左转就到了。',
          goalZh: '顺手确认路线或问走路要几分钟',
          replies: [
            {
              en: 'Got it! Turn left at the coffee shop, right?',
              zh: '明白啦！在咖啡店那里左转，对吧？',
              tag: '复现确认技巧',
            },
            {
              en: 'How long does it take to walk there?',
              zh: '走过去大概需要多长时间呀？',
              tag: '复现第8课骨架',
            },
          ],
        },
        {
          npcEn: 'Yes, just three minutes away! You cannot miss it.',
          npcZh: '对，走三分钟就到啦！一眼就能看到。',
          goalZh: '真诚感谢热心路人',
          replies: [
            {
              en: 'Thank you so much! You really saved me today.',
              zh: '太感谢啦！你今天真是帮了我大忙。',
              tag: '温暖收尾',
            },
            {
              en: 'Thanks a lot! Have a wonderful day.',
              zh: '非常感谢！祝你今天过得愉快。',
              tag: '礼貌告别',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 4 · 💬 自然社交闲聊 (Daily 10-12)
  // =========================================================================
  {
    id: 'social-intro',
    stageId: 'social',
    track: 'daily',
    emoji: '👋',
    title: '自然破冰介绍自己和工作',
    canDo: '用简单词大方聊清自己是做什么的，还能顺手反问对方',
    duration: '2-3 分钟',
    patternFormula: 'I work in [行业], mostly helping with [日常工作].',
    patternZh: '我做[行业]的，主要负责[具体工作]。',
    nativeTip:
      '老外聊天最爱问「What do you do?」（你是做什么工作的？）。别背生硬的职称，用「I work in..., mostly helping with...」像讲故事一样说清楚，轻松又加分！',
    hero: {
      en: 'I work in trade, mostly helping with product orders.',
      zh: '我做外贸相关工作，主要负责产品订单。',
      rhythm: 'I **WORK** in **TRADE**, **MOST**-ly **HELP**-ing with **PROD**-uct **OR**-ders.',
      orderTip: 'mostly = 主要；helping with = 帮忙负责……，谦虚又专业！',
      chunks: [
        { en: 'I work in trade,', zh: '我做外贸行业，' },
        { en: 'mostly helping with', zh: '主要负责协助' },
        { en: 'product orders.', zh: '产品订单。' },
      ],
      blocks: [
        { en: 'I work in trade,', zh: '我做外贸，', role: 'who' },
        { en: 'mostly', zh: '主要', role: 'extra' },
        { en: 'helping with', zh: '负责协助', role: 'action' },
        { en: 'product orders.', zh: '产品订单。', role: 'what' },
      ],
      wordNotes: {
        trade: { zh: '贸易/外贸', tip: 'I work in trade = 我做贸易/外贸的' },
        mostly: { zh: '主要/大部分', tip: '结尾 t 轻轻带过，读 MOHS-tlee' },
      },
    },
    drills: [
      {
        sceneZh: '告诉对方自己在一家工厂或贸易公司工作',
        before: 'I work for ',
        after: '.',
        slot: 'a small factory in China',
        choices: ['a small factory in China', 'a cup of warm tea', 'three sunny mornings'],
        fullEn: 'I work for a small factory in China.',
        fullZh: '我在中国一家小工厂工作。',
      },
      {
        sceneZh: '补充说明自己主要帮客户找好货源',
        before: 'I mostly ',
        after: '.',
        slot: 'help clients find good products',
        choices: ['help clients find good products', 'sleep on the sofa', 'buy green apples'],
        fullEn: 'I mostly help clients find good products.',
        fullZh: '我主要帮客户寻找优质产品。',
      },
      {
        sceneZh: '把话筒优雅递回去，反问对方做什么工作',
        before: 'How about you? ',
        after: '?',
        slot: 'What kind of work do you do',
        choices: ['What kind of work do you do', 'Where is the big bus', 'How much is this cup'],
        fullEn: 'How about you? What kind of work do you do?',
        fullZh: '那你呢？你是做什么工作的呀？',
      },
    ],
    roleplay: {
      setting: '在行业交流咖啡厅，健谈的外国朋友 Chris 主动跟你打招呼聊起工作！',
      partner: { name: 'Chris', role: '外国行业朋友', avatar: '🧑‍💻' },
      turns: [
        {
          npcEn: 'Hi! Nice to meet you. I am Chris from Canada. What do you do?',
          npcZh: '嗨！很高兴认识你。我是来自加拿大的 Chris。你是做什么工作的呀？',
          goalZh: '大方介绍自己的行业和主要负责的事',
          replies: [
            {
              en: 'Nice to meet you! I work in trade, mostly helping with product orders.',
              zh: '很高兴认识你！我做外贸，主要负责产品订单。',
              tag: '今日主角骨架',
            },
            {
              en: 'Hi Chris! I work for a small factory in China.',
              zh: '嗨 Chris！我在中国一家工厂工作。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Oh, cool! That sounds really busy and interesting.',
          npcZh: '哇好酷！听起来既充实又很有意思。',
          goalZh: '接住夸奖，并把话题自然抛回给对方',
          replies: [
            {
              en: 'Yes, it keeps me busy! How about you? What kind of work do you do?',
              zh: '对呀还挺忙的！那你呢？你是做什么工作的？',
              tag: '换词实战',
            },
            {
              en: 'Thanks! I mostly help clients find good products. How about you?',
              zh: '谢谢！我主要帮客户找好产品。你呢？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'I run a small online shop in Toronto! Maybe we can work together someday.',
          npcZh: '我在多伦多经营一家线上小店！说不定以后我们还能合作呢。',
          goalZh: '热情回应，留下好印象',
          replies: [
            {
              en: 'That would be awesome! Let me add you on WhatsApp.',
              zh: '那太棒了！让我加一下你的 WhatsApp 吧。',
              tag: '顺手加好友',
            },
            {
              en: 'Sounds great! Keep in touch anytime.',
              zh: '听起来太赞了！随时保持联系哦。',
              tag: '自然收尾',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'social-plan',
    stageId: 'social',
    track: 'daily',
    emoji: '🍽️',
    title: '轻松约饭、约咖啡、敲定时间',
    canDo: '主动邀约朋友或客户碰面，自然确认双方都合拍的时间',
    duration: '2-3 分钟',
    patternFormula: "Are you free [时间]? Let's [一起做的事]!",
    patternZh: '你[某个时间]有空吗？咱们一起[做某事]吧！',
    nativeTip:
      '邀约别人吃饭喝咖啡，老外超爱说「grab dinner / grab a coffee」（字面是“顺手吃顿饭/买杯咖啡”），听起来特别松弛没有压迫感，答应率超高！',
    hero: {
      en: "Are you free this Friday? Let's grab dinner together!",
      zh: '你这周五有空吗？咱们一起去吃顿晚饭吧！',
      rhythm: 'Are you **FREE** this **FRI**-day? Let\'s **GRAB** **DIN**-ner to-**GETH**-er!',
      orderTip: '先问有空吗（Are you free...），紧接提议（Let\'s grab...），一气呵成！',
      chunks: [
        { en: 'Are you free', zh: '你有空吗' },
        { en: 'this Friday?', zh: '这周五？' },
        { en: "Let's grab dinner together!", zh: '咱们一起吃晚饭吧！' },
      ],
      blocks: [
        { en: 'Are you free', zh: '你有空吗', role: 'action' },
        { en: 'this Friday?', zh: '这周五？', role: 'time' },
        { en: "Let's grab", zh: '咱们去吃', role: 'action' },
        { en: 'dinner together!', zh: '晚饭吧！', role: 'what' },
      ],
      wordNotes: {
        free: { zh: '有空的/免费的', tip: 'Are you free? 问时间有空吗超自然！' },
        grab: { zh: '顺便买/吃', tip: 'grab coffee / grab lunch = 轻松喝杯咖啡/吃顿饭' },
      },
    },
    drills: [
      {
        sceneZh: '约对方明天上午一起喝杯咖啡聊聊',
        before: 'Are you free tomorrow morning? ',
        after: '!',
        slot: "Let's grab a coffee",
        choices: ["Let's grab a coffee", "Let's close the shop", "Let's carry the box"],
        fullEn: "Are you free tomorrow morning? Let's grab a coffee!",
        fullZh: '你明天上午有空吗？咱们一起喝杯咖啡吧！',
      },
      {
        sceneZh: '约客户今天下午两点简短聊一下',
        before: 'Are you free at two today? ',
        after: '.',
        slot: "Let's have a quick chat",
        choices: ["Let's have a quick chat", "Let's buy ten shoes", "Let's go to sleep"],
        fullEn: "Are you free at two today? Let's have a quick chat.",
        fullZh: '您今天两点有空吗？咱们简短聊一下。',
      },
      {
        sceneZh: '对方提了个时间，你愉快表示那个时间很合适',
        before: 'Sounds great! ',
        after: '.',
        slot: 'That time works well for me',
        choices: ['That time works well for me', 'My phone is green', 'The bus is too big'],
        fullEn: 'Sounds great! That time works well for me.',
        fullZh: '听起来太棒了！那个时间我很方便。',
      },
    ],
    roleplay: {
      setting: '忙完一周工作，好朋友 Mia 发消息吐槽累坏了，你顺势约她周五吃饭放松！',
      partner: { name: 'Mia', role: '好朋友', avatar: '🦥' },
      turns: [
        {
          npcEn: 'Ugh, what a long week! I really need some good food soon.',
          npcZh: '哎呀这周好漫长！我急需吃顿好的犒劳自己。',
          goalZh: '顺势发出周五吃晚饭或喝咖啡的邀请',
          replies: [
            {
              en: "Are you free this Friday? Let's grab dinner together!",
              zh: '你这周五有空吗？咱们一起吃晚饭吧！',
              tag: '今日主角骨架',
            },
            {
              en: "Are you free tomorrow morning? Let's grab a coffee!",
              zh: '你明天上午有空吗？咱们去喝杯咖啡吧！',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Ooh yes! How about meeting around seven near the mall?',
          npcZh: '哇好呀！七点左右在商场附近碰面怎么样？',
          goalZh: '爽快同意并说那个时间正合适',
          replies: [
            {
              en: 'Sounds great! That time works well for me.',
              zh: '听起来太棒了！那个时间我很方便。',
              tag: '换词实战',
            },
            {
              en: 'Deal! I will book a table for us.',
              zh: '一言为定！我去帮咱们订个位子。',
              tag: '贴心安排',
            },
          ],
        },
        {
          npcEn: 'Awesome! I cannot wait. See you then!',
          npcZh: '太赞了！我已经等不及啦，到时候见！',
          goalZh: '开心期待见面',
          replies: [
            {
              en: 'Me too! See you on Friday.',
              zh: '我也是！周五见。',
              tag: '自然收尾',
            },
            {
              en: 'See you then! Have a good rest tonight.',
              zh: '到时候见！今晚好好休息哦。',
              tag: '温暖收尾',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'social-opinion',
    stageId: 'social',
    track: 'daily',
    emoji: '💡',
    title: '大方聊看法，不再只会说 Good',
    canDo: '用「说实话，我喜欢/觉得……因为……」让聊天变丰富',
    duration: '2-3 分钟',
    patternFormula: 'To be honest, I really like [某事] because [原因].',
    patternZh: '说实话，我挺喜欢[某事]，因为[原因]。',
    nativeTip:
      '想摆脱一聊就只会蹦「Good / Nice」的窘境？只要在观点前垫个「To be honest」（说实话），后面用「because + 3个简单词」补一句原因，聊天水平瞬间跳升一个台阶！',
    hero: {
      en: 'To be honest, I really like this one because it feels soft.',
      zh: '说实话，我特别喜欢这款，因为它摸起来很软。',
      rhythm: 'To be **HON**-est, I **REAL**-ly **LIKE** this one be-**CAUSE** it feels **SOFT**.',
      orderTip: 'honest 的 h 不发音！读 ON-est，说起来特别地道。',
      chunks: [
        { en: 'To be honest,', zh: '说实话，' },
        { en: 'I really like this one', zh: '我特别喜欢这款' },
        { en: 'because it feels soft.', zh: '因为它手感很软。' },
      ],
      blocks: [
        { en: 'To be honest,', zh: '说实话，', role: 'extra' },
        { en: 'I really like', zh: '我特别喜欢', role: 'action' },
        { en: 'this one', zh: '这一款', role: 'what' },
        { en: 'because it feels soft.', zh: '因为手感很软。', role: 'extra' },
      ],
      wordNotes: {
        honest: { zh: '诚实的(说实话)', tip: '字母 h 不发音！直接读 ON-est' },
        because: { zh: '因为', tip: '用来把两个超短简单句连成流利大句的神器！' },
      },
    },
    drills: [
      {
        sceneZh: '聊最喜欢的中国美食，自然给个小理由',
        before: 'To be honest, ',
        after: '.',
        slot: "I really like hot pot because it's fun",
        choices: [
          "I really like hot pot because it's fun",
          'the train is very green today',
          'please close the big window',
        ],
        fullEn: "To be honest, I really like hot pot because it's fun.",
        fullZh: '说实话，我特别喜欢吃火锅，因为吃着特别热闹好玩。',
      },
      {
        sceneZh: '委婉告诉店员或卖家：有点超出自己预算',
        before: 'To be honest, ',
        after: '.',
        slot: "it's a bit pricey for my budget",
        choices: [
          "it's a bit pricey for my budget",
          'my cat sleeps every afternoon',
          'the coffee cup is on the chair',
        ],
        fullEn: "To be honest, it's a bit pricey for my budget.",
        fullZh: '说实话，这对我预算来说稍微贵了一点。',
      },
      {
        sceneZh: '真心夸朋友或客户的方案很聪明',
        before: 'To be honest, ',
        after: '.',
        slot: 'I think that is a really smart plan',
        choices: [
          'I think that is a really smart plan',
          'the apple juice is too cold',
          'we went home at five',
        ],
        fullEn: 'To be honest, I think that is a really smart plan.',
        fullZh: '说实话，我觉得那个方案真的很聪明。',
      },
    ],
    roleplay: {
      setting: '闺蜜 Lily 挑了两款新包包拿不定主意，让你给个真实建议！',
      partner: { name: 'Lily', role: '挑花眼的闺蜜', avatar: '🍉' },
      turns: [
        {
          npcEn: 'I cannot pick between these two bags! Which one do you like?',
          npcZh: '这两个包我都好纠结选不出来！你更喜欢哪一个？',
          goalZh: '真诚说出你喜欢哪一款，并给一个简单理由',
          replies: [
            {
              en: 'To be honest, I really like this one because it feels soft.',
              zh: '说实话，我特别喜欢这款，因为它摸起来特别软。',
              tag: '今日主角骨架',
            },
            {
              en: 'I like the lighter one because it matches everything.',
              zh: '我喜欢浅色那个，因为特别百搭。',
              tag: '自然推荐',
            },
          ],
        },
        {
          npcEn: 'Ooh good point! Wait, it is eighty dollars. Do you think it is worth it?',
          npcZh: '哇说得有道理！等等，要 80 美元呢，你觉得值吗？',
          goalZh: '坦诚表达你对价格的看法',
          replies: [
            {
              en: "To be honest, it's a bit pricey for my budget.",
              zh: '说实话，按我的预算看稍微贵了一点点。',
              tag: '换词实战',
            },
            {
              en: 'If you use it every day, I think it is totally worth it!',
              zh: '要是你天天都背，我觉得完全值啦！',
              tag: '高情商建议',
            },
          ],
        },
        {
          npcEn: 'Haha, thank you! You always give the best advice.',
          npcZh: '哈哈谢谢你！你每次给的建议都太中肯啦。',
          goalZh: '暖心回应闺蜜',
          replies: [
            {
              en: 'Anytime! Happy to help you pick.',
              zh: '随时呀！超开心帮你一起挑。',
              tag: '温暖收尾',
            },
            {
              en: 'Haha, let us grab a coffee after you pay!',
              zh: '哈哈，买完单咱们去喝杯咖啡吧！',
              tag: '复现第11课约喝',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 5 · 🤝 外贸实战上：破冰、讲卖点与谈价 (Trade 13-16)
  // =========================================================================
  {
    id: 'trade-hook',
    stageId: 'trade_pitch',
    track: 'trade',
    emoji: '🤝',
    title: '展会优雅破冰，留住海外买家',
    canDo: '3 秒亮明主营品类，自然把路过的老外采购留在展位前',
    duration: '2-3 分钟',
    patternFormula: 'We make [产品]. Would you like to check [诱饵]?',
    patternZh: '我们做[产品]的。您想看看[爆款/样品]吗？',
    nativeTip:
      '老外逛展一天路过几百家摊位，最怕被硬拉。先用「We make...」3 个词亮清你是源头生产商，再温和问一句「Would you like to check our best seller?」，既专业又有礼貌！',
    hero: {
      en: 'We make home goods. Would you like to check our best seller?',
      zh: '我们做家居用品的。您想看看我们的爆款吗？',
      rhythm: 'We **MAKE** home **GOODS**. Would you **LIKE** to **CHECK** our **BEST** **SEL**-ler?',
      orderTip: 'best seller = 最畅销的爆款，老外采购一听这两个词眼睛就会亮！',
      chunks: [
        { en: 'We make home goods.', zh: '我们生产家居用品。' },
        { en: 'Would you like to check', zh: '您想了解一下' },
        { en: 'our best seller?', zh: '我们的爆款吗？' },
      ],
      blocks: [
        { en: 'We make home goods.', zh: '我们做家居用品。', role: 'who' },
        { en: 'Would you like', zh: '您想要', role: 'action' },
        { en: 'to check', zh: '看看', role: 'action' },
        { en: 'our best seller?', zh: '我们的爆款吗？', role: 'what' },
      ],
      wordNotes: {
        goods: { zh: '商品/货物', tip: 'home goods = 家居用品，超实用高频词！' },
        seller: { zh: '畅销品(best seller)', tip: 'best seller = 卖得最火的爆款！' },
      },
    },
    drills: [
      {
        sceneZh: '递上最新款实物样品让客户亲手试试',
        before: 'Would you like to ',
        after: '?',
        slot: 'try our new sample',
        choices: ['try our new sample', 'eat some hot soup', 'catch a morning bus'],
        fullEn: 'Would you like to try our new sample?',
        fullZh: '您想亲手试试我们的新款样品吗？',
      },
      {
        sceneZh: '主动提出给客户发一份电子产品目录',
        before: 'Would you like me to ',
        after: '?',
        slot: 'send you our catalog',
        choices: ['send you our catalog', 'open the hotel door', 'wash the coffee cup'],
        fullEn: 'Would you like me to send you our catalog?',
        fullZh: '您希望我把我们的产品目录发给您吗？',
      },
      {
        sceneZh: '精准切入需求，问买家今天主要在找什么产品',
        before: 'What kind of products ',
        after: '?',
        slot: 'are you looking for today',
        choices: ['are you looking for today', 'did you eat for lunch', 'are sleeping right now'],
        fullEn: 'What kind of products are you looking for today?',
        fullZh: '请问您今天主要在找哪一类产品呀？',
      },
    ],
    roleplay: {
      setting: '广交会现场人头攒动！美国采购商 David 放慢脚步瞅了一眼你的展位，快礼貌接住！',
      partner: { name: 'David', role: '美国采购商', avatar: '🧑‍💼' },
      turns: [
        {
          npcEn: 'Oh, nice booth! I am just walking by and checking new suppliers.',
          npcZh: '哦，展位真不错！我正随便逛逛看看新供应商。',
          goalZh: '亮明主营产品，邀请他看一眼爆款或样品',
          replies: [
            {
              en: 'We make home goods. Would you like to check our best seller?',
              zh: '我们做家居用品的。您想看看我们的爆款吗？',
              tag: '今日主角骨架',
            },
            {
              en: 'Welcome! What kind of products are you looking for today?',
              zh: '欢迎！请问您今天主要在找哪类产品呀？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Sure, let me take a look! I mostly buy travel cups and storage boxes.',
          npcZh: '好呀我看看！我主要采购旅行杯和收纳盒。',
          goalZh: '顺手递样品给他体验，或者问他要不要发电子目录',
          replies: [
            {
              en: 'Awesome! Would you like to try our new sample?',
              zh: '太巧了！您想亲手试试我们的新款样品吗？',
              tag: '换词实战',
            },
            {
              en: 'We make both! Would you like me to send you our catalog?',
              zh: '这两类我们都做！您想让我发份目录给您吗？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Yes please! Here is my card. Send it to my WhatsApp tonight.',
          npcZh: '太好了请发我！这是我名片，今晚发我 WhatsApp 吧。',
          goalZh: '自信承诺今晚发送，圆满留资',
          replies: [
            {
              en: 'Sure! I will send you our catalog and prices tonight.',
              zh: '好的！今晚我就把目录和报价发给您。',
              tag: '跟单闭环',
            },
            {
              en: 'Great! Nice meeting you, and enjoy the show.',
              zh: '太好了！很高兴认识您，祝您逛展愉快。',
              tag: '体面送客',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-sell',
    stageId: 'trade_pitch',
    track: 'trade',
    emoji: '✨',
    title: '用简单词讲透产品卖点与定制',
    canDo: '不用生僻专业词，照样把材质优势、现货和 OEM 贴牌讲清楚',
    duration: '2-3 分钟',
    patternFormula: "The best part is that it's [优点], and we can [服务].",
    patternZh: '最棒的是它[优点]，而且我们可以[帮您定制]。',
    nativeTip:
      '很多外贸新人觉得必须背很难的工业术语才能卖货，大错特错！老外买家最爱听简单直白的话：轻便（light）、结实（strong）、有现货（in stock）、能印 Logo（print your logo）。',
    hero: {
      en: "The best part is that it's light, and we can print your logo.",
      zh: '最棒的是它很轻便，而且我们可以帮您印商标。',
      rhythm: 'The **BEST** part is that it\'s **LIGHT**, and we can **PRINT** your **LO**-go.',
      orderTip: '「The best part is...」（最厉害的一点是……）用来抓买家注意力无敌好用！',
      chunks: [
        { en: 'The best part is', zh: '最棒的一点是' },
        { en: "that it's light,", zh: '它非常轻便，' },
        { en: 'and we can print your logo.', zh: '还能印您的商标。' },
      ],
      blocks: [
        { en: 'The best part is', zh: '最棒的是', role: 'extra' },
        { en: "that it's light,", zh: '它很轻便，', role: 'what' },
        { en: 'and we can', zh: '而且我们能', role: 'who' },
        { en: 'print your logo.', zh: '印您的商标。', role: 'action' },
      ],
      wordNotes: {
        print: { zh: '印刷/印制', tip: 'print your logo = 帮您把商标印在产品上' },
        logo: { zh: '商标/Logo', tip: '读 LOW-go，外贸定制最高频词！' },
      },
    },
    drills: [
      {
        sceneZh: '强调产品很结实，而且全部有现货',
        before: 'The best part is that ',
        after: '.',
        slot: "it's strong and in stock",
        choices: ["it's strong and in stock", "it's late for dinner", "it's raining outside"],
        fullEn: "The best part is that it's strong and in stock.",
        fullZh: '最棒的是它特别结实，而且有现货。',
      },
      {
        sceneZh: '告诉买家：颜色和包装盒都可以按他们品牌定制',
        before: 'We can ',
        after: ' to match your brand.',
        slot: 'change the color and box',
        choices: ['change the color and box', 'walk to the station', 'drink warm water'],
        fullEn: 'We can change the color and box to match your brand.',
        fullZh: '我们可以按您的品牌风格定制颜色和包装盒。',
      },
      {
        sceneZh: '告诉买家这款在欧美市场卖得飞快',
        before: 'This model ',
        after: ' in the US and Europe.',
        slot: 'sells really fast',
        choices: ['sells really fast', 'sleeps all day', 'reads ten books'],
        fullEn: 'This model sells really fast in the US and Europe.',
        fullZh: '这一款在美国和欧洲市场卖得飞快。',
      },
    ],
    roleplay: {
      setting: '采购商 David 拿起你的明星样品仔细端详，正问你这款有什么过人之处！',
      partner: { name: 'David', role: '美国采购商', avatar: '🧑‍💼' },
      turns: [
        {
          npcEn: 'This looks clean! What makes this model better than others?',
          npcZh: '这款看着很清爽！它比别家的好在哪里呀？',
          goalZh: '用简单有力的词亮出核心卖点和贴牌能力',
          replies: [
            {
              en: "The best part is that it's light, and we can print your logo.",
              zh: '最棒的是它很轻便，而且我们可以帮您印商标。',
              tag: '今日主角骨架',
            },
            {
              en: "The best part is that it's strong and in stock.",
              zh: '最棒的是它特别结实，而且随时有现货。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Nice! Can I also customize the gift box for my own store?',
          npcZh: '不错呀！我还能为我自己的门店定制礼盒吗？',
          goalZh: '大方确认可以定制颜色和包装盒',
          replies: [
            {
              en: 'Of course! We can change the color and box to match your brand.',
              zh: '当然可以！我们能按您的品牌定制颜色和包装盒。',
              tag: '换词实战',
            },
            {
              en: 'Yes, no problem! This model sells really fast in the US and Europe.',
              zh: '完全没问题！这款在欧美卖得飞快。',
              tag: '增强信心',
            },
          ],
        },
        {
          npcEn: 'That sounds great! Let us talk about the price and minimum order.',
          npcZh: '听起来太棒了！那咱们来聊聊价格和起订量吧。',
          goalZh: '自信接招，准备进入报价环节',
          replies: [
            {
              en: 'Sure! Let me show you our price sheet right here.',
              zh: '好的！我就在这给您看一下我们的报价表。',
              tag: '专业接招',
            },
            {
              en: 'Happy to! How many pieces are you thinking about?',
              zh: '乐意效劳！您大概考虑订多少件呢？',
              tag: '顺手问数量',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-price',
    stageId: 'trade_pitch',
    track: 'trade',
    emoji: '📊',
    title: '询盘反问目标价、数量与 MOQ',
    canDo: '客户一上来问多少钱，不再被动，专业反问数量和目标价',
    duration: '2-3 分钟',
    patternFormula: 'What is your target price and [数量] for this order?',
    patternZh: '这笔订单您的目标价和[数量]大概是多少？',
    nativeTip:
      '老外询盘第一句总是「How much?」。外贸老手从不急着报死价，而是笑眯眯先问「target price」（目标价）和「quantity」（数量），知道客户底牌才能报得准！',
    hero: {
      en: 'What is your target price and quantity for this order?',
      zh: '这笔订单您的目标价和数量大概是多少呢？',
      rhythm: '**WHAT** is your **TAR**-get **PRICE** and **QUAN**-ti-ty for this **OR**-der?',
      orderTip: 'target price = 目标价；quantity = 数量（如果一时卡壳，用 how many 也完全 OK！）。',
      chunks: [
        { en: 'What is your target price', zh: '您的目标价格是多少' },
        { en: 'and quantity', zh: '还有采购数量' },
        { en: 'for this order?', zh: '针对这笔订单？' },
      ],
      blocks: [
        { en: 'What is', zh: '什么是', role: 'action' },
        { en: 'your target price', zh: '您的目标价', role: 'what' },
        { en: 'and quantity', zh: '和数量', role: 'what' },
        { en: 'for this order?', zh: '这笔订单？', role: 'extra' },
      ],
      wordNotes: {
        target: { zh: '目标(目标价)', tip: 'target price = 外贸询盘最高频词！' },
        quantity: { zh: '数量', tip: '读 KWON-ti-tee，口语里说 how many 也能替代' },
      },
    },
    drills: [
      {
        sceneZh: '告知买家每个颜色的最小起订量是 200 件',
        before: 'Our minimum order is ',
        after: '.',
        slot: 'two hundred pieces per color',
        choices: ['two hundred pieces per color', 'ten cups of iced coffee', 'five sunny afternoons'],
        fullEn: 'Our minimum order is two hundred pieces per color.',
        fullZh: '我们的最小起订量是每个颜色 200 件。',
      },
      {
        sceneZh: '用阶梯价引导对方加大订单量',
        before: 'If you order five hundred pieces, ',
        after: '.',
        slot: 'the price is lower',
        choices: ['the price is lower', 'the bus is late', 'the soup is hot'],
        fullEn: 'If you order five hundred pieces, the price is lower.',
        fullZh: '如果您订 500 件的话，单价会更低哦。',
      },
      {
        sceneZh: '先查好运费再发完整报价单（复用第 3 课骨架！）',
        before: 'Let me check the shipping cost and ',
        after: '.',
        slot: 'send you a quote',
        choices: ['send you a quote', 'buy a red hat', 'cook some rice'],
        fullEn: 'Let me check the shipping cost and send you a quote.',
        fullZh: '让我查一下运费，然后把报价发给您。',
      },
    ],
    roleplay: {
      setting: '精明英国采购 Hannah 发来询盘，上来就问价格，你用专业节奏一步步把单聊实！',
      partner: { name: 'Hannah', role: '英国采购商', avatar: '👩‍💼' },
      turns: [
        {
          npcEn: 'Hi! I saw your travel cup online. How much is it per piece?',
          npcZh: '你好！我在网上看到你们的旅行杯了，单价多少钱一个呀？',
          goalZh: '礼貌反问她的目标价和大概采购数量',
          replies: [
            {
              en: 'Hi Hannah! What is your target price and quantity for this order?',
              zh: '你好 Hannah！这笔订单您的目标价和数量大概是多少呢？',
              tag: '今日主角骨架',
            },
            {
              en: 'Thanks for asking! How many pieces do you need first?',
              zh: '感谢咨询！请问您大概需要多少件呢？',
              tag: '简洁实用版',
            },
          ],
        },
        {
          npcEn: 'I want to start with three hundred pieces. What is your minimum order?',
          npcZh: '我想先试单订 300 件。你们最小起订量是多少？',
          goalZh: '告知起订量是 200 件，并顺手引导 500 件有更优惠的价格',
          replies: [
            {
              en: 'Our minimum order is two hundred pieces per color.',
              zh: '我们的最小起订量是每个颜色 200 件。',
              tag: '换词实战',
            },
            {
              en: 'Three hundred is fine! If you order five hundred pieces, the price is lower.',
              zh: '300 件没问题！要是订 500 件，单价还能更低哦。',
              tag: '阶梯价引导',
            },
          ],
        },
        {
          npcEn: 'Okay! Please include shipping to London in the price.',
          npcZh: '好呀！麻烦报价里把寄到伦敦的运费也算进去。',
          goalZh: '用缓兵金句承诺查完运费马上发完整报价',
          replies: [
            {
              en: 'Sure! Let me check the shipping cost and send you a quote.',
              zh: '好的！我查一下运费，马上把报价单发给您。',
              tag: '换词实战',
            },
            {
              en: 'No problem! Let me check with our shipping agent and get back to you.',
              zh: '没问题！我问一下货代，待会就回复您。',
              tag: '复现第3课骨架',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-bargain',
    stageId: 'trade_pitch',
    track: 'trade',
    emoji: '💰',
    title: '老外狠砍价？微笑守底价促成交',
    canDo: '学会「先柔和守价 + 再给小甜头」的外贸谈判绝招',
    duration: '2-3 分钟',
    patternFormula: 'That price is too low, but I can [给个小甜头] for you.',
    patternZh: '那个价实在太低了，但我可以帮您[给一个小优惠]。',
    nativeTip:
      '老外砍价像呼吸一样自然！谈判第一秘诀：别只说「No」（气氛瞬间僵掉），也别轻易降底价，用「but I can...」换一种小福利（免样费、送备品、先小试单）成交率飙升！',
    hero: {
      en: 'That price is too low, but I can give you free samples.',
      zh: '那个价格实在太低了，但我可以免费送您样品。',
      rhythm: 'That **PRICE** is too **LOW**, but I can **GIVE** you **FREE** **SAM**-ples.',
      orderTip: '先守住底线（too low），马上用 but 转折给出甜头，对方既有面子又容易松口！',
      chunks: [
        { en: 'That price is too low,', zh: '那个价格太低啦，' },
        { en: 'but I can give you', zh: '但我可以给您' },
        { en: 'free samples.', zh: '免费送样品。' },
      ],
      blocks: [
        { en: 'That price', zh: '那个价格', role: 'who' },
        { en: 'is too low,', zh: '太低了，', role: 'what' },
        { en: 'but I can', zh: '但我能', role: 'action' },
        { en: 'give you free samples.', zh: '给您免样费。', role: 'what' },
      ],
      wordNotes: {
        samples: { zh: '样品(复数)', tip: 'free samples = 免费样品，超好用的谈判筹码！' },
      },
    },
    drills: [
      {
        sceneZh: '诚恳说明已经是首单特批底价了',
        before: "That's my best price, ",
        after: '.',
        slot: 'just for your first trial order',
        choices: ['just for your first trial order', 'for my morning coffee', 'in the small park'],
        fullEn: "That's my best price, just for your first trial order.",
        fullZh: '这真是我的最低价了，专门给您首单试单破例的。',
      },
      {
        sceneZh: '强调一分钱一分货，品质更好更耐用',
        before: 'Our quality is much better, ',
        after: '.',
        slot: 'so it lasts longer',
        choices: ['so it lasts longer', 'so it rains today', 'so we eat dinner'],
        fullEn: 'Our quality is much better, so it lasts longer.',
        fullZh: '我们的品质好得多，所以更经久耐用。',
      },
      {
        sceneZh: '客户还在犹豫，顺势提议先下个小试单看看效果',
        before: 'How about ',
        after: '?',
        slot: 'starting with a small trial order',
        choices: ['starting with a small trial order', 'walking to the subway', 'buying a warm latte'],
        fullEn: 'How about starting with a small trial order?',
        fullZh: '要不咱们先从一个小试单开始合作怎么样？',
      },
    ],
    roleplay: {
      setting: '英国买家 Hannah 收到你的报价，张口就想砍掉三成！稳住心态，笑着把单谈下来！',
      partner: { name: 'Hannah', role: '砍价高手买家', avatar: '👩‍💼' },
      turns: [
        {
          npcEn: 'Eight dollars is over my budget! Can you do five dollars?',
          npcZh: '8 美元超我预算啦！5 美元能不能做呀？',
          goalZh: '柔和拒绝 5 美元，同时抛出免费样品或品质优势',
          replies: [
            {
              en: 'That price is too low, but I can give you free samples.',
              zh: '那个价格太低啦，但我可以免费给您寄样品。',
              tag: '今日主角骨架',
            },
            {
              en: 'Haha, five is too low! Our quality is much better, so it lasts longer.',
              zh: '哈哈 5 美元真做不了！我们品质好得多，更耐用呢。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Hmm, okay. What is the lowest you can go for three hundred pieces?',
          npcZh: '嗯好吧。那 300 件您最低能给到多少呢？',
          goalZh: '给个小台阶报 7.5 美元，强调是首单破例价并顺势推试单',
          replies: [
            {
              en: "Seven fifty. That's my best price, just for your first trial order.",
              zh: '7.5 美元。这真是底价了，专为您首单试单破例。',
              tag: '换词实战',
            },
            {
              en: 'Seven fifty! How about starting with a small trial order?',
              zh: '7.5 美元！要不咱们先下个小试单试试水？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Fair enough! You got a deal. Let us start with the sample first.',
          npcZh: '挺公道的！成交。那咱们先从样品开始吧。',
          goalZh: '爽快握手成交，准备安排寄样',
          replies: [
            {
              en: 'Deal! Happy to work with you. I will prepare the sample today.',
              zh: '成交！超开心和您合作，我今天就把样品准备好。',
              tag: '完美签单',
            },
            {
              en: 'Awesome! Leave it to me and I will send it out soon.',
              zh: '太棒了！包在我身上，很快给您寄出去。',
              tag: '干脆收尾',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // STAGE 6 · 📦 外贸实战下：样品、交期、售后与饭局 (Trade 17-20)
  // =========================================================================
  {
    id: 'trade-sample',
    stageId: 'trade_deal',
    track: 'trade',
    emoji: '📮',
    title: '安排寄样品、谈样费与发单号',
    canDo: '一口气讲清寄样方式、几天能到、样费政策与索要地址',
    duration: '2-3 分钟',
    patternFormula: 'We can send the sample by [方式], and it takes [天数].',
    patternZh: '我们可以[方式]寄样品，大概需要[几天]到。',
    nativeTip:
      '寄样品是成单的临门一脚！你只需要说清 3 件事：① 几天到（复用前面学过的 it takes...）；② 样品费下大单能退；③ 寄出马上发单号（tracking number），老外瞬间放心！',
    hero: {
      en: 'We can send the sample by air, and it takes five days.',
      zh: '我们可以空运寄样品，大概需要五天到。',
      rhythm: 'We can **SEND** the **SAM**-ple by **AIR**, and it **TAKES** **FIVE** **DAYS**.',
      orderTip: 'by air = 空运快递；by sea = 海运；it takes five days = 需要五天！',
      chunks: [
        { en: 'We can send the sample', zh: '我们可以寄出样品' },
        { en: 'by air,', zh: '走空运，' },
        { en: 'and it takes five days.', zh: '大概五天能到。' },
      ],
      blocks: [
        { en: 'We can send', zh: '我们可以寄', role: 'action' },
        { en: 'the sample', zh: '样品', role: 'what' },
        { en: 'by air,', zh: '走空运，', role: 'extra' },
        { en: 'and it takes five days.', zh: '大约五天到。', role: 'time' },
      ],
      wordNotes: {
        air: { zh: '空运(by air)', tip: 'by air 空运，by sea 海运，两个词走天下！' },
      },
    },
    drills: [
      {
        sceneZh: '向客户要完整的收件地址和联系电话',
        before: 'Could you send me ',
        after: '?',
        slot: 'your full address and phone number',
        choices: [
          'your full address and phone number',
          'your favorite movie and song',
          'two cups of warm water',
        ],
        fullEn: 'Could you send me your full address and phone number?',
        fullZh: '您能把完整的收件地址和电话发给我吗？',
      },
      {
        sceneZh: '告诉客户寄出后会第一时间把快递单号发给他',
        before: "I'll send you ",
        after: ' once it ships.',
        slot: 'the tracking number',
        choices: ['the tracking number', 'the breakfast menu', 'the subway map'],
        fullEn: "I'll send you the tracking number once it ships.",
        fullZh: '一寄出去我就把快递单号发给您。',
      },
      {
        sceneZh: '解释样费政策：大货下单后样品费全额退还',
        before: 'The sample fee is fifty dollars, ',
        after: '.',
        slot: 'and we return it on bulk orders',
        choices: [
          'and we return it on bulk orders',
          'and it is very sunny today',
          'and the coffee is too sweet',
        ],
        fullEn: 'The sample fee is fifty dollars, and we return it on bulk orders.',
        fullZh: '样品费是 50 美元，下大货订单时我们会全额退还。',
      },
    ],
    roleplay: {
      setting: '美国客户 Mark 决定先看实物样品，正在 WhatsApp 上跟你敲定寄样细节！',
      partner: { name: 'Mark', role: '美国新客户', avatar: '📦' },
      turns: [
        {
          npcEn: 'I want to test two samples first. How fast can I get them in New York?',
          npcZh: '我想先拿两个样品测测。寄到纽约最快多久能收到？',
          goalZh: '告诉他空运寄出，大概五天到达',
          replies: [
            {
              en: 'We can send the sample by air, and it takes five days.',
              zh: '我们可以空运寄样品，大概五天就能到。',
              tag: '今日主角骨架',
            },
            {
              en: 'It takes about five days by air to New York.',
              zh: '空运到纽约大概需要五天左右。',
              tag: '简洁自然版',
            },
          ],
        },
        {
          npcEn: 'Five days is super fast! How much is the sample fee?',
          npcZh: '五天超快呀！那样品费是多少钱呢？',
          goalZh: '报出样费并强调大单退还，打消顾虑',
          replies: [
            {
              en: 'The sample fee is fifty dollars, and we return it on bulk orders.',
              zh: '样品费 50 美元，下大货订单时全额退还给您。',
              tag: '换词实战',
            },
            {
              en: 'Fifty dollars including air shipping, and we deduct it from your order.',
              zh: '50 美元包空运费，下单时直接抵扣货款。',
              tag: '外贸实操版',
            },
          ],
        },
        {
          npcEn: 'Sounds fair! I just paid by PayPal. What else do you need from me?',
          npcZh: '很合理！我刚用 PayPal 付完啦，还需要我提供什么吗？',
          goalZh: '索要完整地址电话，并承诺发货给单号',
          replies: [
            {
              en: "Could you send me your full address and phone number? I'll send you the tracking number once it ships.",
              zh: '麻烦发我完整地址和电话？一寄出我就把单号发您。',
              tag: '换词双连击',
            },
            {
              en: 'Got it! Please send your full address and phone number.',
              zh: '收到啦！麻烦发一下您的详细地址和电话。',
              tag: '干脆利落',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-leadtime',
    stageId: 'trade_deal',
    track: 'trade',
    emoji: '🚢',
    title: '报大货交期、海空运与付款方式',
    canDo: '用简单清晰的初中词把定金、生产天数、发货验货全部谈妥',
    duration: '2-3 分钟',
    patternFormula: 'Production takes about [天数] after we get [条件].',
    patternZh: '在收到[定金]后，生产大概需要[天数]。',
    nativeTip:
      '老外最怕交期说不清楚！记住外贸护身符句尾「after we get the deposit」（收到定金后开始算生产时间），既保护自己又显得非常规范靠谱。',
    hero: {
      en: 'Production takes about ten days after we get the deposit.',
      zh: '收到定金之后，生产大概需要十天左右。',
      rhythm: 'Pro-**DUC**-tion **TAKES** a-**BOUT** **TEN** **DAYS** **AF**-ter we get the de-**POS**-it.',
      orderTip: 'deposit = 定金；production = 生产，这两个词外贸人学会受用一辈子！',
      chunks: [
        { en: 'Production takes', zh: '大货生产需要' },
        { en: 'about ten days', zh: '大约十天左右' },
        { en: 'after we get the deposit.', zh: '在我们收到定金后。' },
      ],
      blocks: [
        { en: 'Production', zh: '大货生产', role: 'who' },
        { en: 'takes about ten days', zh: '需要约十天', role: 'time' },
        { en: 'after we get', zh: '在我们收到', role: 'action' },
        { en: 'the deposit.', zh: '定金之后。', role: 'what' },
      ],
      wordNotes: {
        production: { zh: '生产/工期', tip: '重音在第二音节 DUC 上' },
        deposit: { zh: '定金/预付款', tip: '重音在 POS 上，读 di-POZ-it' },
      },
    },
    drills: [
      {
        sceneZh: '告知买家海运时间大概 25 天',
        before: 'Shipping by sea ',
        after: '.',
        slot: 'takes about twenty five days',
        choices: ['takes about twenty five days', 'is very spicy and hot', 'costs one warm cup'],
        fullEn: 'Shipping by sea takes about twenty five days.',
        fullZh: '走海运大概需要二十五天左右。',
      },
      {
        sceneZh: '讲清楚常规 30% 定金 + 发货前付尾款',
        before: "Usually it's ",
        after: ' before shipping.',
        slot: 'thirty percent deposit and the rest',
        choices: [
          'thirty percent deposit and the rest',
          'one cup of tea and sugar',
          'two left turns and a bridge',
        ],
        fullEn: "Usually it's thirty percent deposit and the rest before shipping.",
        fullZh: '通常是 30% 定金，发货前付清剩余尾款。',
      },
      {
        sceneZh: '主动给足安全感：发货前会拍照片和视频确认',
        before: 'We will ',
        after: ' before we ship.',
        slot: 'take photos and videos',
        choices: ['take photos and videos', 'order fried noodles', 'take a quick nap'],
        fullEn: 'We will take photos and videos before we ship.',
        fullZh: '我们在发货前会拍照片和视频给您确认。',
      },
    ],
    roleplay: {
      setting: '美国客户 Mark 收到样品非常满意，马上要下 500 件大单，正跟你确认交期和付款！',
      partner: { name: 'Mark', role: '准备下单的老外', avatar: '💼' },
      turns: [
        {
          npcEn: 'We loved the samples! If we order five hundred pieces, how long is production?',
          npcZh: '我们超满意样品！如果订 500 件，生产周期要多久？',
          goalZh: '清楚报出收到定金后 10 天左右做好',
          replies: [
            {
              en: 'Production takes about ten days after we get the deposit.',
              zh: '收到定金后，生产大概需要十天左右。',
              tag: '今日主角骨架',
            },
            {
              en: 'Great! Production takes ten days, and shipping by sea takes about twenty five days.',
              zh: '太好了！生产 10 天，海运大概 25 天左右。',
              tag: '交期航期一次讲清',
            },
          ],
        },
        {
          npcEn: 'Got it! And how does payment work for a first big order?',
          npcZh: '明白！那首次下大单的付款方式是怎么安排的？',
          goalZh: '清晰说明 30% 定金 + 发货前尾款',
          replies: [
            {
              en: "Usually it's thirty percent deposit and the rest before shipping.",
              zh: '通常是 30% 定金，发货前付清尾款。',
              tag: '换词实战',
            },
            {
              en: 'Thirty percent to start production, and seventy percent before we ship.',
              zh: '30% 启动生产，70% 发货前结清。',
              tag: '清晰直白版',
            },
          ],
        },
        {
          npcEn: 'Okay, can I check the quality before paying the final balance?',
          npcZh: '好的，付尾款前我能先确认一下大货品质吗？',
          goalZh: '爽快承诺发货前拍实拍图和视频验收',
          replies: [
            {
              en: 'Of course! We will take photos and videos before we ship.',
              zh: '当然可以！我们发货前会拍照片和视频给您验收。',
              tag: '换词实战',
            },
            {
              en: 'Yes! We check every piece and send you videos first.',
              zh: '没问题！我们逐件质检，先发视频给您看。',
              tag: '信任感拉满',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-delay',
    stageId: 'trade_deal',
    track: 'trade',
    emoji: '🔧',
    title: '货期延期或小插曲，稳住客户心',
    canDo: '掌握「先道歉 + 讲清正在解决 + 给新节点」的外贸危机公关公式',
    duration: '2-3 分钟',
    patternFormula: 'Sorry for the delay. We are [当前动作] and will [解决承诺].',
    patternZh: '抱歉耽误了。我们正在[处理]，并会在[时间]搞定。',
    nativeTip:
      '真实做外贸，工厂排期忙或物流晚两天太正常了。老外最讨厌你藏着不说；只要第一时间主动亮出「Sorry for the delay + 我们正在处理 + 明确新发货日」，客户反而更信任你！',
    hero: {
      en: 'Sorry for the delay. We are checking it now and will ship Friday.',
      zh: '抱歉耽误了。我们正在加紧核查，周五一定发出。',
      rhythm: '**SOR**-ry for the de-**LAY**. We are **CHECK**-ing it **NOW** and will **SHIP** **FRI**-day.',
      orderTip: 'delay = 延迟/耽误，配 Sorry for... 瞬间把客户火气降一半！',
      chunks: [
        { en: 'Sorry for the delay.', zh: '非常抱歉耽误了。' },
        { en: 'We are checking it now', zh: '我们现在正在加紧核查' },
        { en: 'and will ship Friday.', zh: '周五一定发货。' },
      ],
      blocks: [
        { en: 'Sorry for the delay.', zh: '抱歉耽误了。', role: 'extra' },
        { en: 'We are checking it now', zh: '我们正在核查', role: 'action' },
        { en: 'and will ship', zh: '并会发货', role: 'action' },
        { en: 'Friday.', zh: '在周五。', role: 'time' },
      ],
      wordNotes: {
        delay: { zh: '延期/耽误', tip: '重音在后面 LAY，读 di-LAY' },
      },
    },
    drills: [
      {
        sceneZh: '工厂太忙，但你已经帮客户把订单插队加急了',
        before: 'Sorry for the delay. ',
        after: '.',
        slot: 'We pushed your order up',
        choices: ['We pushed your order up', 'We went to the park', 'We bought new shoes'],
        fullEn: 'Sorry for the delay. We pushed your order up.',
        fullZh: '抱歉耽误了，我们已经帮您把订单优先往前排了。',
      },
      {
        sceneZh: '收到货发现少了小配件，大方免费立刻补发',
        before: 'No worries, ',
        after: ' right away.',
        slot: 'we will send new parts for free',
        choices: [
          'we will send new parts for free',
          'we will drink cold latte',
          'we will close the door',
        ],
        fullEn: 'No worries, we will send new parts for free right away.',
        fullZh: '别担心，我们马上免费给您补发新配件。',
      },
      {
        sceneZh: '向客户承诺每天同步进展，直到稳稳签收',
        before: 'I will ',
        after: ' until it arrives.',
        slot: 'keep you updated every day',
        choices: [
          'keep you updated every day',
          'walk to the subway station',
          'eat hot pot every night',
        ],
        fullEn: 'I will keep you updated every day until it arrives.',
        fullZh: '我会每天跟您同步进展，直到货稳稳送到。',
      },
    ],
    roleplay: {
      setting: '英国买家 Hannah 急着赶促销，发消息问怎么还没看到发货通知，你沉着稳住她！',
      partner: { name: 'Hannah', role: '焦急催单的买家', avatar: '⏰' },
      turns: [
        {
          npcEn: 'Hi! My order was supposed to ship yesterday. Is everything okay?',
          npcZh: '你好！我的订单原本昨天发货的，现在一切还好吗？',
          goalZh: '先诚恳道歉，讲清正在处理并给出明确发货日',
          replies: [
            {
              en: 'Sorry for the delay. We are checking it now and will ship Friday.',
              zh: '抱歉耽误了。我们正在核查，周五一定发出。',
              tag: '今日主角骨架',
            },
            {
              en: 'Sorry for the delay. We pushed your order up and it ships Friday.',
              zh: '抱歉耽误了！我们已经帮您加急插队，周五就发。',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'Okay, I really need it for my sale next month. Please watch it closely!',
          npcZh: '好吧，我下个月大促急着用，麻烦一定盯紧一点！',
          goalZh: '承诺每天同步进度，并寄出就发单号',
          replies: [
            {
              en: 'Of course! I will keep you updated every day until it arrives.',
              zh: '必须的！我会每天给您同步进度，直到稳稳送达。',
              tag: '换词实战',
            },
            {
              en: "Don't worry, I'll send you the tracking number once it ships.",
              zh: '别担心，一发货我马上把单号发您。',
              tag: '复现第17课单号句',
            },
          ],
        },
        {
          npcEn: 'Thank you for being so honest and quick! That makes me feel much better.',
          npcZh: '谢谢你这么坦诚又响应及时！听你这么说我踏实多了。',
          goalZh: '温柔感谢客户的理解与信任',
          replies: [
            {
              en: 'Thank you for understanding! We really care about your order.',
              zh: '感谢您的理解！我们非常重视您的每一笔订单。',
              tag: '高情商稳客',
            },
            {
              en: 'Anytime! I will message you again tomorrow morning.',
              zh: '随时呀！明天早上我再给您同步最新进展。',
              tag: '靠谱闭环',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'trade-dinner',
    stageId: 'trade_deal',
    track: 'trade',
    emoji: '🌶️',
    title: '招待老外客户吃火锅，聊出大单',
    canDo: '从推荐中国菜、问忌口、递叉子到举杯祝贺，饭桌轻松拿捏',
    duration: '2-3 分钟',
    patternFormula: 'Have you tried [美食] before? Let me [贴心招待].',
    patternZh: '您以前尝过[美食]吗？让我帮您[点菜/安排]。',
    nativeTip:
      '外贸大单一半都在饭桌上成交！老外来中国最期待吃地道美食，用「Have you tried... before?」一秒破冰，再贴心问辣度、要不要叉子，合作感情瞬间升温！',
    hero: {
      en: 'Have you tried Chinese hot pot before? Let me order for you.',
      zh: '您以前吃过中国火锅吗？让我来帮您点菜吧。',
      rhythm: 'Have you **TRIED** Chi-**NESE** **HOT** **POT** be-**FORE**? Let me **OR**-der for you.',
      orderTip: 'Have you tried... before? 不仅能聊美食，聊城市、聊产品都能用来热场！',
      chunks: [
        { en: 'Have you tried', zh: '您以前尝过' },
        { en: 'Chinese hot pot before?', zh: '中国火锅吗？' },
        { en: 'Let me order for you.', zh: '让我来帮您点吧。' },
      ],
      blocks: [
        { en: 'Have you tried', zh: '您试过', role: 'action' },
        { en: 'Chinese hot pot', zh: '中国火锅', role: 'what' },
        { en: 'before?', zh: '以前吗？', role: 'time' },
        { en: 'Let me order for you.', zh: '让我帮您点。', role: 'action' },
      ],
      wordNotes: {
        tried: { zh: '尝过/试过', tip: 'Have you tried...? 饭桌破冰第一句！' },
      },
    },
    drills: [
      {
        sceneZh: '点鸳鸯锅前贴心问客户能不能吃辣',
        before: 'Do you eat spicy food, or ',
        after: '?',
        slot: 'do you prefer mild',
        choices: ['do you prefer mild', 'do you sell boxes', 'are you at work'],
        fullEn: 'Do you eat spicy food, or do you prefer mild?',
        fullZh: '您吃辣吗，还是更喜欢清淡不辣的？',
      },
      {
        sceneZh: '提醒刚捞出来的肉很烫，顺便问要不要换叉子',
        before: "Careful, it's super hot! ",
        after: '?',
        slot: 'Would you like a fork instead',
        choices: [
          'Would you like a fork instead',
          'Where is the hotel elevator',
          'What is your target price',
        ],
        fullEn: "Careful, it's super hot! Would you like a fork instead?",
        fullZh: '小心，超级烫哦！您要不要换一把叉子？',
      },
      {
        sceneZh: '举杯祝老客户此行愉快、合作大卖',
        before: 'Cheers! ',
        after: '!',
        slot: "Here's to a great trip and more orders",
        choices: [
          "Here's to a great trip and more orders",
          'Please write your address down',
          'My phone battery is dead',
        ],
        fullEn: "Cheers! Here's to a great trip and more orders!",
        fullZh: '干杯！祝您此行愉快，咱们合作大卖！',
      },
    ],
    roleplay: {
      setting: '美国老客户 Mark 远道来看厂，你带他去吃正宗鸳鸯火锅，一边涮肉一边巩固大单！',
      partner: { name: 'Mark', role: '来华看厂的美国老客户', avatar: '🥢' },
      turns: [
        {
          npcEn: 'Whoa! Look at this boiling pot in the middle of the table! So cool!',
          npcZh: '哇塞！看桌子中间这个咕嘟冒泡的锅！太酷了吧！',
          goalZh: '热情破冰，问他以前吃过火锅没并主动帮他点菜',
          replies: [
            {
              en: 'Have you tried Chinese hot pot before? Let me order for you.',
              zh: '您以前吃过中国火锅吗？让我来帮您点菜吧。',
              tag: '今日主角骨架',
            },
            {
              en: 'Welcome to China! Do you eat spicy food, or do you prefer mild?',
              zh: '欢迎来中国！您吃辣吗，还是更喜欢不辣的清汤？',
              tag: '换词实战',
            },
          ],
        },
        {
          npcEn: 'First time! I can handle a little spice, and I am still learning chopsticks, haha.',
          npcZh: '第一次吃！微辣我可以，不过筷子我还在学呢哈哈。',
          goalZh: '贴心照顾他，提醒很烫并问需不需要拿把叉子',
          replies: [
            {
              en: "Careful, it's super hot! Would you like a fork instead?",
              zh: '小心超级烫哦！您要不要换一把叉子？',
              tag: '换词实战',
            },
            {
              en: 'Haha, no rush! Try this clear side first, it is not spicy.',
              zh: '哈哈不急！先尝这边清汤，一点都不辣。',
              tag: '体贴招待',
            },
          ],
        },
        {
          npcEn: 'Mmm, this beef is amazing! Thank you for taking such good care of me.',
          npcZh: '嗯～这牛肉绝了！谢谢你这么用心招待我。',
          goalZh: '举杯干杯，祝此行愉快、以后订单源源不断',
          replies: [
            {
              en: "Cheers! Here's to a great trip and more orders!",
              zh: '干杯！祝您此行愉快，咱们合作大卖！',
              tag: '换词实战',
            },
            {
              en: 'Cheers! So happy to work with you, Mark.',
              zh: '干杯！超开心能和您合作，Mark。',
              tag: '温暖收尾',
            },
          ],
        },
      ],
    },
  },
];

// Export SCENARIOS alias if any legacy helper imports it
export const SCENARIOS = UNITS;
