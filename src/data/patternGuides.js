// Ultra-short 1-line slot rules — Show by live tapping, NEVER lecture with paragraphs!
import { UNITS } from './curriculum.js';

const BASE_PATTERN_RULES = {
  'armor-slower': '括号填：动词原形（不用变形），句尾可加 please / for me',
  'armor-mean': '括号填：正常语序的话、时间或物品（不用倒装）',
  'armor-check': '括号填：动词原形 + 要查的事（get back to you = 回头联系你）',
  'life-order': '先说要点的东西，with 后加要求（少糖 less sugar / 去冰 no ice）',
  'life-shop': 'something 兜底，括号直接接要求（更便宜 / 小一码 / 亮颜色）',
  'life-change': '括号填想换成的东西（换全新用 for a new one）',
  'travel-hotel': 'under 后面直接填预订留的姓氏（booking = 预订）',
  'travel-time': 'to 后面直接填动词原形（回答说 It takes + 时间）',
  'travel-sos': '先说打扰了，再接想找的地方或礼貌问句',
  'social-intro': 'in 后填行业，helping with 后填平时做的事',
  'social-plan': "先问时间有空吗，Let's 后直接接动词原形",
  'social-opinion': 'To be honest 说实话，because 后面补一句原因',
  'trade-hook': '先用 We make 报品类，Would you like to 后接动词原形',
  'trade-sell': '前面说 1 个简单优点，we can 后接动词原形讲定制',
  'trade-price': '先问目标价 target price 和数量 quantity，再报价',
  'trade-bargain': '先守住底价，再用 but I can + 动词原形 给小福利',
  'trade-sample': 'by air 空运 / by sea 海运，it takes 后直接加天数',
  'trade-leadtime': '先报生产天数，after we get 后说明收到定金再算',
  'trade-delay': '三步走：先道歉 → 正在处理 → 给出新发货时间',
  'trade-dinner': 'Have you tried 问吃过没，Let me 后接动词原形帮点菜',
};

const DYNAMIC_RULES = Object.fromEntries(
  UNITS.filter((u) => u.patternRule).map((u) => [u.id, u.patternRule])
);

export const PATTERN_RULES = {
  ...DYNAMIC_RULES,
  ...BASE_PATTERN_RULES,
};
