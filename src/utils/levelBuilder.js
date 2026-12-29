// WANGZAI POP — 5-Step Science Speaking Loop Builder (90-Day Course, Zero-Emoji Chrome)

import { STAGES, UNITS } from '../data/curriculum.js';

const STAGE_STYLE_META = {
  armor: { code: 'DAILY 01', bandColor: '#FFE066', label: '听不懂怎么办' },
  life: { code: 'DAILY 02', bandColor: '#A5F3C4', label: '点餐与购物' },
  travel: { code: 'DAILY 03', bandColor: '#BAE6FD', label: '出行与住宿' },
  social: { code: 'DAILY 04', bandColor: '#FBCFE8', label: '日常聊天' },
  trade_pitch: { code: 'TRADE 01', bandColor: '#C7D2FE', label: '外贸 · 展位谈价' },
  trade_deal: { code: 'TRADE 02', bandColor: '#FED7AA', label: '外贸 · 寄样跟单' },
  daily_life: { code: 'DAILY 05', bandColor: '#FFE066', label: '居家与快递' },
  dining_more: { code: 'DAILY 06', bandColor: '#A5F3C4', label: '餐厅点菜与买单' },
  health_errands: { code: 'DAILY 07', bandColor: '#BAE6FD', label: '看病买药与打车' },
  trade_whatsapp: { code: 'TRADE 03', bandColor: '#C7D2FE', label: '外贸 · 发图报价' },
  social_deep: { code: 'DAILY 08', bandColor: '#FBCFE8', label: '交朋友与闲聊' },
  trade_factory: { code: 'TRADE 04', bandColor: '#FED7AA', label: '外贸 · 看厂验货' },
  work_daily: { code: 'DAILY 09', bandColor: '#FFE066', label: '职场沟通与表达' },
  trade_pro: { code: 'TRADE 05', bandColor: '#C7D2FE', label: '外贸 · 物流售后' },
};

export const CHAPTERS = STAGES.map((s) => ({
  ...s,
  ...(STAGE_STYLE_META[s.id] || { code: 'LESSON', bandColor: '#A5F3C4', label: s.title }),
}));

function deterministicShuffle(arr, seedStr) {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.length >= 2 && copy.every((v, idx) => v === arr[idx])) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

export const ORDERED_LEVELS = UNITS.map((unit, idx) => {
  const meta = STAGE_STYLE_META[unit.stageId] || { code: 'LESSON', bandColor: '#A5F3C4' };
  return {
    ...unit,
    category: unit.stageId,
    levelNumber: idx + 1,
    tapeCode: `第 ${idx + 1} 课`,
    bandColor: meta.bandColor,
    hero: {
      ...unit.hero,
      id: unit.id,
      tapeCode: `第 ${idx + 1} 课`,
      patternFormula: unit.patternFormula,
      patternZh: unit.patternZh,
      nativeTip: unit.nativeTip,
      drills: unit.drills || [],
    },
  };
});

export function getLevelById(id) {
  return ORDERED_LEVELS.find((l) => l.id === id) || ORDERED_LEVELS[0];
}

export function getNextLevel(currentId) {
  const idx = ORDERED_LEVELS.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx + 1 >= ORDERED_LEVELS.length) return ORDERED_LEVELS[0];
  return ORDERED_LEVELS[idx + 1];
}

export function buildLevelChallenges(level, dueSrsCard = null) {
  if (!level || !level.hero) return [];
  const hero = level.hero;
  const challenges = [];

  if (dueSrsCard && dueSrsCard.en && dueSrsCard.en.toLowerCase() !== hero.en.toLowerCase()) {
    challenges.push({
      id: `srs-${dueSrsCard.id}`,
      kind: 'blind_recall',
      isSrsReview: true,
      srsStage: dueSrsCard.stage || 1,
      badge: '复习热身 · 上次学过',
      prompt: '这句刚好到复习时间了，遮住英文还能想起来吗？',
      item: dueSrsCard,
    });
  }

  challenges.push({
    id: `${level.id}-s1`,
    kind: 'pattern_shadow',
    badge: '第 1 步 · 听懂并跟读',
    prompt: level.canDo || '先看懂这个句型，再分段跟读一遍',
    patternFormula: level.patternFormula,
    patternZh: level.patternZh,
    nativeTip: level.nativeTip,
    item: hero,
  });

  const drills = (level.drills || []).map((d, dIdx) => ({
    ...d,
    choices: deterministicShuffle(d.choices || [], `${level.id}-drill-${dIdx}`),
  }));
  challenges.push({
    id: `${level.id}-s2`,
    kind: 'pattern_drill',
    badge: '第 2 步 · 换词造句 (3 组)',
    prompt: '句型不变，连换 3 个场景词，学 1 句顶 4 句',
    patternFormula: level.patternFormula,
    drills,
    item: hero,
  });

  const blocks =
    hero.blocks && hero.blocks.length >= 2
      ? hero.blocks
      : hero.en.split(/\s+/).map((w) => ({ en: w, zh: '', role: 'action' }));
  challenges.push({
    id: `${level.id}-s3`,
    kind: 'lego_build',
    badge: '第 3 步 · 拼出完整句子',
    prompt: '按英语顺序把整句拼起来',
    item: { ...hero, blocks },
    tiles: deterministicShuffle(
      blocks.map((b, i) => ({ ...b, tileId: `t-${i}` })),
      `${level.id}-s3`
    ),
  });

  challenges.push({
    id: `${level.id}-s4`,
    kind: 'blind_recall',
    badge: '第 4 步 · 盖住英文背一遍',
    prompt: '盖住英文停 2 秒，试着自己说出来',
    item: hero,
  });

  challenges.push({
    id: `${level.id}-s5`,
    kind: 'multi_roleplay',
    badge: '第 5 步 · 3 轮模拟对话',
    prompt: level.roleplay?.setting || '进入 3 轮真实对话，对方会顺着你的话追问',
    partner: level.roleplay?.partner || { name: 'Mia', role: '对话搭子', avatar: 'M' },
    turns: level.roleplay?.turns || [],
    item: hero,
  });

  return challenges;
}
