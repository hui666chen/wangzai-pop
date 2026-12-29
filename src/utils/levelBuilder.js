// WANGZAI POP — Retro Pop Cartridge 5-Step Science Speaking Loop Builder (Zero-Emoji Chrome)

import { STAGES, UNITS } from '../data/curriculum';

const STAGE_STYLE_META = {
  armor: { code: 'CLARIFY', bandColor: '#FFE066', label: 'A1 防弹衣' },
  life: { code: 'DAILY', bandColor: '#A5F3C4', label: 'A1-A2 吃喝逛买' },
  travel: { code: 'TRAVEL', bandColor: '#BAE6FD', label: 'A2 出行救急' },
  social: { code: 'SOCIAL', bandColor: '#FBCFE8', label: 'A2 自然闲聊' },
  trade_pitch: { code: 'TRADE I', bandColor: '#C7D2FE', label: '外贸破冰与谈价' },
  trade_deal: { code: 'TRADE II', bandColor: '#FED7AA', label: '样品交期与跟单' },
};

export const CHAPTERS = STAGES.map((s) => ({
  ...s,
  ...(STAGE_STYLE_META[s.id] || { code: 'TAPE', bandColor: '#A5F3C4', label: s.title }),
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
  const meta = STAGE_STYLE_META[unit.stageId] || { code: 'TAPE', bandColor: '#A5F3C4' };
  return {
    ...unit,
    category: unit.stageId,
    levelNumber: idx + 1,
    tapeCode: `TAPE #${String(idx + 1).padStart(2, '0')} · ${meta.code}`,
    bandColor: meta.bandColor,
    hero: {
      ...unit.hero,
      id: unit.id,
      tapeCode: `TAPE #${String(idx + 1).padStart(2, '0')}`,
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
      badge: 'MEMORY · 遗忘曲线倒带',
      prompt: '这盘旧卡带刚好到遗忘点了，遮住英文还能掏出来吗？',
      item: dueSrsCard,
    });
  }

  challenges.push({
    id: `${level.id}-s1`,
    kind: 'pattern_shadow',
    badge: 'SIDE A · 骨架拆解与跟读',
    prompt: level.canDo || '先看懂这套万能骨架，再按意群顺一遍嘴',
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
    badge: 'COMBO x3 · 万能换词连击',
    prompt: '骨架不变，连续换 3 个真实场景词，一盘顶四句',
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
    badge: 'BLOCKS · 语序积木拼装',
    prompt: '按英语语序把整句咔哒拼起来',
    item: { ...hero, blocks },
    tiles: deterministicShuffle(
      blocks.map((b, i) => ({ ...b, tileId: `t-${i}` })),
      `${level.id}-s3`
    ),
  });

  challenges.push({
    id: `${level.id}-s4`,
    kind: 'blind_recall',
    badge: 'RECALL · 脱稿预期提取',
    prompt: '合上字幕，停 2 秒自己从脑子里掏出这句英文',
    item: hero,
  });

  challenges.push({
    id: `${level.id}-s5`,
    kind: 'multi_roleplay',
    badge: 'LIVE TAPE · 3 轮真实追问',
    prompt: level.roleplay?.setting || '进入 3 轮真实对话，对方会顺着你的话追问',
    partner: level.roleplay?.partner || { name: 'Mia', role: '对话搭子', avatar: 'NPC' },
    turns: level.roleplay?.turns || [],
    item: hero,
  });

  return challenges;
}
