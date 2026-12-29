// Plain-Chinese, beginner-friendly "How to Use This Pattern" guides for all 20 units.
// Explains clearly: (1) when to use it, (2) what words go inside [ ], (3) one practical tip.

export const PATTERN_GUIDES = {
  'armor-slower': {
    when: '没听清对方说话，或者想请别人帮个小忙时。',
    how: '方括号 [动作] 里直接填「动词原形」（不用变形），例如 say that again（再说一遍）、spell your name（拼一下名字）。句尾加 please 或 for me（帮我）会更客气，不加也完全对。',
    tip: 'could you 比 can you 更礼貌，问陌生人或客户用它最稳妥。',
  },
  'armor-mean': {
    when: '对方说了一大段、你只听懂一半，想核对一下有没有理解错时。',
    how: '方括号 [你理解的意思] 里直接放一句正常的简单陈述句（或直接放一个时间/物品），比如 this price includes shipping（这个价含运费）、three o\'clock tomorrow（明天三点）。',
    tip: '不用改变语序！只要前面加上 Wait, do you mean，后面照正常语序说就行。',
  },
  'armor-check': {
    when: '对方问你的问题一时答不上来（查日程、查价格、查库存、问老板），需要先缓一下时。',
    how: '方括号 [先去查/问的事] 里填「动词原形 + 对象」，比如 check the price（查价格）、check our stock（查库存）、ask my boss（问老板）。',
    tip: '结尾的 get back to you 是固定搭配，意思是“我查完回头联系你”。',
  },
  'life-order': {
    when: '在咖啡店、餐厅、奶茶店点单，同时想提少糖、去冰、不要辣等要求时。',
    how: '第一个括号填你要的东西（如 an iced latte 冰拿铁），第二个括号在 with 后面加要求：少糖 less sugar、去冰 no ice、不辣 no chili。不需要特殊要求时，直接省略 with 后面即可。',
    tip: '点单尽量用 Can I get...，比 I want... 礼貌自然得多。',
  },
  'life-shop': {
    when: '逛街买东西、或者找某类商品，但叫不出具体英文名字时。',
    how: '用万能词 something（某样东西）兜底，方括号里直接接你的要求：更便宜 a bit cheaper、小一码 in a smaller size、亮一点的颜色 in a brighter color。',
    tip: '嫌贵时说 a bit cheaper（稍微便宜点的），比说 too expensive 委婉很多。',
  },
  'life-change': {
    when: '咖啡冷热做错了、衣服尺码不合适、座位想换靠窗时。',
    how: '方括号里填你想换成的目标，比如 a warm one（一杯热的）、a medium size（中号）、a window seat（靠窗座位）。如果是换一个全新的，把 to 换成 for（change this for a new one）。',
    tip: '开头加 Excuse me（不好意思打扰一下），对方一般都会很乐意帮你换。',
  },
  'travel-hotel': {
    when: '到了酒店前台办入住，或者去提前订过位的餐厅报名字时。',
    how: '方括号 [名字] 里直接填你预订时留的姓氏拼音或英文名，例如 the name Chen（陈）、the name Li（李）。',
    tip: 'booking 就是“预订”，比 reservation 好读十倍，酒店和餐厅通用。',
  },
  'travel-time': {
    when: '想知道去某个地方要多久、排队等多久，或者外贸发货要几天时。',
    how: '把 How long does it take to 当成固定开头背下来，方括号里直接填「动词原形」，比如 get to the airport（到机场）、walk to the station（走到车站）、ship by air（空运）。',
    tip: '回答时对应说 It takes + 时间（比如 It takes five days 大概需要五天）。',
  },
  'travel-sos': {
    when: '在路上迷路、想找地铁站或便利店，或者想向陌生人求助时。',
    how: '先说 Sorry to bother you（不好意思打扰一下），后面 I\'m trying to +「动词原形」，比如 find the subway（找地铁站）、find a convenience store（找便利店）。也可以直接换成一个礼貌问句（如 could I charge my phone here?）。',
    tip: '记住 bother = 打扰，职场找同事问问题也可以用这句开头。',
  },
  'social-intro': {
    when: '刚认识新朋友或外国客户，对方问 What do you do?（你是做什么的？）时。',
    how: '第一个括号填行业（如 trade 外贸 / sales 销售），第二个括号填你平时具体做的事（如 product orders 产品订单）。如果想说在某家公司上班，也可以用 I work for + 公司/工厂。',
    tip: 'mostly = 主要，用来概括工作内容特别自然，不用背复杂的职称英文。',
  },
  'social-plan': {
    when: '想约朋友或熟客吃饭、喝咖啡，或者约个时间碰面聊聊时。',
    how: '第一个括号填时间（如 this Friday 这周五 / tomorrow morning 明早），第二个括号在 Let\'s 后面填「动词原形」，比如 grab dinner（吃晚饭）、grab a coffee（喝杯咖啡）、have a quick chat（简短聊一下）。',
    tip: '老外约饭常说 grab dinner / grab coffee，听着轻松没压力。',
  },
  'social-opinion': {
    when: '别人问你觉得怎么样，想完整表达喜欢或不喜欢的理由时。',
    how: '先垫一句 To be honest（说实话），说出看法后用 because（因为）接一个简单句解释原因，例如 it feels soft（摸起来很软）、it\'s fun（很好玩）。',
    tip: 'honest 的字母 h 不发音，直接读 on-est。',
  },
  'trade-hook': {
    when: '在展会或线上刚接触海外买家，想 3 秒介绍主营产品并吸引对方看样品时。',
    how: '第一个括号填你卖的产品品类（如 home goods 家居用品 / travel cups 旅行杯），第二个括号填你想给对方看的东西（如 our best seller 爆款 / our new sample 新样品）。',
    tip: 'Would you like to + 动词原形 = “您想……吗？”，比 Do you want 礼貌专业得多。',
  },
  'trade-sell': {
    when: '客户问你的产品有什么优势、能不能贴牌定制时。',
    how: '第一个括号填最直观的优点（如 light 轻便 / strong 结实 / in stock 有现货），第二个括号在 we can 后面填「动词原形」，比如 print your logo（印您的商标）、change the color（改颜色）。',
    tip: '介绍卖点不用堆专业长词，轻便、耐用、有现货、能定制就是买家最关心的事。',
  },
  'trade-price': {
    when: '客户一上来只问 How much?，想先摸清对方采购量和心理价位时。',
    how: '直接套整句问目标价（target price）和数量（quantity）；如果记不住 quantity，换成 how many pieces do you need（您需要多少件）意思完全一样。',
    tip: '知道数量再报价，后面才方便引出起订量（minimum order）和阶梯价。',
  },
  'trade-bargain': {
    when: '客户砍价太狠，想拒绝过低价格、但又不想把天聊死时。',
    how: '前半句直接守住底线（That price is too low），后半句用 but I can +「动词原形」给一个不伤利润的小福利，比如 give you free samples（免样品费）、ship faster（加快发货）。',
    tip: '谈判时尽量用「拒绝 + but I can 给替代方案」，成交率比干说 No 高很多。',
  },
  'trade-sample': {
    when: '客户同意先看样品，需要交代怎么寄、几天到时。',
    how: '第一个括号填运输方式（by air 空运 / by express 快递），第二个括号填天数（five days 五天 / one week 一周）。',
    tip: '后面顺手补一句索要地址（Could you send me your full address?），寄样流程就闭环了。',
  },
  'trade-leadtime': {
    when: '客户准备下大单，问你们做货需要多久时。',
    how: '第一个括号填生产天数（about ten days 大约十天），第二个括号在 after we get 后填前提条件（the deposit 定金），明确告诉客户收到定金后才开始算工期。',
    tip: 'deposit（定金）重音在中间 pos 上，读 di-POZ-it。',
  },
  'trade-delay': {
    when: '工厂排期慢了、发货晚了两天，需要第一时间向客户解释并安抚时。',
    how: '先说 Sorry for the delay（抱歉耽误了），然后 We are + 正在做的事（checking it now 正在核查），再用 and will + 动词原形 给出明确新时间（ship Friday 周五发货）。',
    tip: '外贸出小状况最怕拖着不回，按「道歉 + 正在处理 + 新时间」三步说，客户最容易接受。',
  },
  'trade-dinner': {
    when: '请来中国看厂或出差的外国客户吃饭，想自然开场帮对方点菜时。',
    how: '第一个括号填菜名（如 Chinese hot pot 中国火锅 / dim sum 广式点心），第二个括号在 Let me 后填动词原形（如 order for you 帮您点菜 / show you how to eat 教您怎么吃）。',
    tip: 'Have you tried... before?（您以前试过……吗？）不仅能聊美食，聊城市和产品都能用来开场。',
  },
};
