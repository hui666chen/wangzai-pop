// Post-lesson "Earn Tips / Close Trade Deals" Listening Mini-Game Builder
// 100% backed by pre-recorded studio neural MP3 clips from the 90-day curriculum.

import { ORDERED_LEVELS } from './levelBuilder.js';

const DAILY_LEVELS = ORDERED_LEVELS.filter((l) => l.track === 'daily');
const TRADE_LEVELS = ORDERED_LEVELS.filter((l) => l.track === 'trade');

const WAITER_ROLE_BY_STAGE = {
  armor: { jobTitle: '前台接待', customerPrefix: '外国游客' },
  life: { jobTitle: '咖啡馆 / 门店店员', customerPrefix: '进店顾客' },
  travel: { jobTitle: '酒店前台', customerPrefix: '入住客人' },
  social: { jobTitle: '咖啡馆老板', customerPrefix: '常客朋友' },
  daily_life: { jobTitle: '社区店员', customerPrefix: '附近邻居' },
  dining_more: { jobTitle: '餐厅服务员', customerPrefix: '点餐顾客' },
  health_errands: { jobTitle: '前台 / 店员', customerPrefix: '来访顾客' },
  social_deep: { jobTitle: '小馆店主', customerPrefix: '老顾客' },
  work_daily: { jobTitle: '职场助理', customerPrefix: '外籍同事' },
};

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededShuffle(list, seedNum) {
  const arr = [...list];
  let s = (seedNum || 1) % 2147483647;
  if (s <= 0) s = 137;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickDistractorZh(poolLevels, excludeLevelId, correctZh, count, seedNum) {
  const cleanTarget = (correctZh || '').trim();
  const candidates = [];
  const seen = new Set([cleanTarget]);

  for (const lv of poolLevels) {
    if (lv.id === excludeLevelId) continue;
    const rawItems = [
      lv.hero?.zh,
      ...(lv.roleplay?.turns || []).map((t) => t.npcZh),
      ...(lv.drills || []).map((d) => d.fullZh),
    ];
    for (const zh of rawItems) {
      const clean = (zh || '').trim();
      if (!clean || clean.length < 5 || clean.length > 36) continue;
      if (seen.has(clean)) continue;
      seen.add(clean);
      candidates.push(clean);
    }
  }

  const shuffled = seededShuffle(candidates, seedNum);
  return shuffled.slice(0, count);
}

function pickDistractorReplies(poolLevels, excludeLevelId, correctEn, count, seedNum) {
  const cleanTarget = (correctEn || '').trim().toLowerCase();
  const candidates = [];
  const seen = new Set([cleanTarget]);

  for (const lv of poolLevels) {
    if (lv.id === excludeLevelId) continue;
    for (const t of lv.roleplay?.turns || []) {
      for (const r of t.replies || []) {
        const en = (r.en || '').trim();
        const zh = (r.zh || '').trim();
        if (!en || !zh) continue;
        const key = en.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        candidates.push({ en, zh });
      }
    }
  }

  const shuffled = seededShuffle(candidates, seedNum);
  return shuffled.slice(0, count);
}

/**
 * Pick the best lesson to anchor a quiz shift when launched from Home or Replay.
 */
export function resolveQuizLesson(sourceLevel, mode, levelStars = {}, roundSalt = 0) {
  const targetTrack = mode === 'boss' ? 'trade' : 'daily';
  const trackPool = targetTrack === 'trade' ? TRADE_LEVELS : DAILY_LEVELS;

  if (sourceLevel && sourceLevel.track === targetTrack && roundSalt === 0) {
    return sourceLevel;
  }

  // Prefer lessons the user has already studied in this track when available
  const studiedInTrack = trackPool.filter((l) => Boolean(levelStars?.[l.id]));
  if (studiedInTrack.length > 0 && roundSalt < studiedInTrack.length) {
    const idx = (studiedInTrack.length - 1 - roundSalt + studiedInTrack.length) % studiedInTrack.length;
    return studiedInTrack[idx];
  }

  const idx = (roundSalt * 3 + (sourceLevel?.levelNumber || 0)) % trackPool.length;
  return trackPool[idx] || trackPool[0];
}

/**
 * Build a 3-round listening & earning shift.
 * - mode === 'waiter': Daily Waiter/Staff shift — listen to English customer lines, pick Chinese meaning, earn $ tips!
 * - mode === 'boss': Foreign Trade Boss shift — listen to overseas buyer, understand inquiry & close deal, earn $ order profit!
 */
export function buildDailyQuizShift({
  sourceLevel = null,
  mode = null,
  levelStars = {},
  roundSalt = 0,
} = {}) {
  const resolvedMode =
    mode === 'waiter' || mode === 'boss'
      ? mode
      : sourceLevel?.track === 'trade'
        ? 'boss'
        : 'waiter';

  const anchor = resolveQuizLesson(sourceLevel, resolvedMode, levelStars, roundSalt);
  const seedBase = hashSeed(`${anchor.id}-${resolvedMode}-${roundSalt}`);
  const partnerName = anchor.roleplay?.partner?.name || (resolvedMode === 'boss' ? 'David' : 'Sam');
  const partnerRole = anchor.roleplay?.partner?.role || (resolvedMode === 'boss' ? '海外采购商' : '外国顾客');

  if (resolvedMode === 'waiter') {
    const roleMeta = WAITER_ROLE_BY_STAGE[anchor.stageId] || {
      jobTitle: '餐厅服务员',
      customerPrefix: '进店顾客',
    };
    const turns = anchor.roleplay?.turns || [];
    const drills = anchor.drills || [];

    // 3 rich listening items from this lesson (all 100% pre-recorded studio MP3s!)
    const rawItems = [];
    if (anchor.hero?.en && anchor.hero?.zh) {
      rawItems.push({
        en: anchor.hero.en,
        zh: anchor.hero.zh,
        partnerName: '',
        speaker: `${roleMeta.customerPrefix} · 刚进门`,
        reward: 5,
        retryReward: 2,
        rewardLabel: '小费',
      });
    }
    if (turns[0]?.npcEn && turns[0]?.npcZh) {
      rawItems.push({
        en: turns[0].npcEn,
        zh: turns[0].npcZh,
        partnerName,
        speaker: `${roleMeta.customerPrefix} · ${partnerName}`,
        reward: 8,
        retryReward: 4,
        rewardLabel: '小费',
      });
    }
    const thirdCandidate =
      roundSalt % 2 === 0 && drills[0]?.fullEn
        ? { en: drills[0].fullEn, zh: drills[0].fullZh, pName: '' }
        : turns[1]?.npcEn
          ? { en: turns[1].npcEn, zh: turns[1].npcZh, pName: partnerName }
          : drills[1]?.fullEn
            ? { en: drills[1].fullEn, zh: drills[1].fullZh, pName: '' }
            : null;

    if (thirdCandidate) {
      rawItems.push({
        en: thirdCandidate.en,
        zh: thirdCandidate.zh,
        partnerName: thirdCandidate.pName,
        speaker: `${roleMeta.customerPrefix} · 临走加问`,
        reward: 10,
        retryReward: 5,
        rewardLabel: '大额小费',
      });
    }

    const questions = rawItems.slice(0, 3).map((item, idx) => {
      const wrongs = pickDistractorZh(DAILY_LEVELS, anchor.id, item.zh, 2, seedBase + idx * 97);
      const options = seededShuffle(
        [
          { id: `ok-${idx}`, zh: item.zh, isCorrect: true },
          ...wrongs.map((w, wI) => ({ id: `no-${idx}-${wI}`, zh: w, isCorrect: false })),
        ],
        seedBase + idx * 31 + 7
      );
      return {
        id: `${anchor.id}-w-${idx}-${roundSalt}`,
        kind: 'listen_zh',
        promptEn: item.en,
        promptZh: item.zh,
        partnerName: item.partnerName,
        speaker: item.speaker,
        taskHint: '听清老外顾客说的是什么意思，选对就拿小费',
        reward: item.reward,
        retryReward: item.retryReward,
        rewardLabel: item.rewardLabel,
        options,
      };
    });

    return {
      mode: 'waiter',
      lessonId: anchor.id,
      lessonTitle: anchor.title,
      lessonCode: anchor.tapeCode,
      jobTitle: roleMeta.jobTitle,
      headerTitle: `模拟当${roleMeta.jobTitle} · 赚小费`,
      subtitle: '听老外顾客说的英语，选对中文意思就拿现金小费',
      perfectBonus: 5,
      perfectLabel: '全对好评奖金',
      unitLabel: '小费',
      maxReward: questions.reduce((s, q) => s + q.reward, 0) + 5,
      questions,
    };
  }

  // ==================== FOREIGN TRADE BOSS MODE ====================
  const turns = anchor.roleplay?.turns || [];
  const drills = anchor.drills || [];
  const questions = [];

  // Round 1: Listen to overseas buyer opening inquiry -> pick right Chinese meaning (+$60)
  const q1Src = turns[0]?.npcEn
    ? { en: turns[0].npcEn, zh: turns[0].npcZh, pName: partnerName }
    : { en: anchor.hero.en, zh: anchor.hero.zh, pName: '' };
  {
    const wrongs = pickDistractorZh(TRADE_LEVELS, anchor.id, q1Src.zh, 2, seedBase + 13);
    questions.push({
      id: `${anchor.id}-b-0-${roundSalt}`,
      kind: 'listen_zh',
      promptEn: q1Src.en,
      promptZh: q1Src.zh,
      partnerName: q1Src.pName,
      speaker: `${partnerRole} · ${partnerName}`,
      taskHint: '先听懂海外买家发来的第一句需求',
      reward: 60,
      retryReward: 30,
      rewardLabel: '意向定金',
      options: seededShuffle(
        [
          { id: 'b0-ok', zh: q1Src.zh, isCorrect: true },
          ...wrongs.map((w, i) => ({ id: `b0-no-${i}`, zh: w, isCorrect: false })),
        ],
        seedBase + 19
      ),
    });
  }

  // Round 2: Listen to buyer follow-up / pricing question -> pick right Chinese meaning (+$90)
  const q2Src = turns[1]?.npcEn
    ? { en: turns[1].npcEn, zh: turns[1].npcZh, pName: partnerName }
    : drills[0]?.fullEn
      ? { en: drills[0].fullEn, zh: drills[0].fullZh, pName: '' }
      : { en: anchor.hero.en, zh: anchor.hero.zh, pName: '' };
  {
    const wrongs = pickDistractorZh(TRADE_LEVELS, anchor.id, q2Src.zh, 2, seedBase + 53);
    questions.push({
      id: `${anchor.id}-b-1-${roundSalt}`,
      kind: 'listen_zh',
      promptEn: q2Src.en,
      promptZh: q2Src.zh,
      partnerName: q2Src.pName,
      speaker: `${partnerRole} · ${partnerName} 追问`,
      taskHint: '买家继续深入谈细节了，听懂对方在问什么',
      reward: 90,
      retryReward: 45,
      rewardLabel: '谈判利润',
      options: seededShuffle(
        [
          { id: 'b1-ok', zh: q2Src.zh, isCorrect: true },
          ...wrongs.map((w, i) => ({ id: `b1-no-${i}`, zh: w, isCorrect: false })),
        ],
        seedBase + 61
      ),
    });
  }

  // Round 3: Boss closes the deal! Listen to buyer question -> pick the right Boss reply (+$150)
  const closingTurn =
    (turns[2]?.replies?.[0]?.en ? turns[2] : null) ||
    (turns[0]?.replies?.[0]?.en ? turns[0] : null);

  if (closingTurn) {
    const rightReply = closingTurn.replies[0];
    // Mix 1 off-topic trade reply + 1 funny daily reply so it's both realistic & fun
    const wrongTrade = pickDistractorReplies(TRADE_LEVELS, anchor.id, rightReply.en, 1, seedBase + 101);
    const wrongDaily = pickDistractorReplies(DAILY_LEVELS, anchor.id, rightReply.en, 1, seedBase + 137);
    const wrongReplies = [...wrongTrade, ...wrongDaily].slice(0, 2);

    questions.push({
      id: `${anchor.id}-b-2-${roundSalt}`,
      kind: 'boss_reply',
      promptEn: closingTurn.npcEn,
      promptZh: closingTurn.npcZh,
      goalZh: closingTurn.goalZh || '听完买家的话，选出老板最该回的那一句成交',
      partnerName,
      speaker: `${partnerRole} · ${partnerName} 拍板`,
      taskHint: '作为老板，听完买家发问后选出最得体的回复成交这单',
      reward: 150,
      retryReward: 75,
      rewardLabel: '订单利润',
      options: seededShuffle(
        [
          { id: 'b2-ok', en: rightReply.en, zh: rightReply.zh, isCorrect: true },
          ...wrongReplies.map((w, i) => ({
            id: `b2-no-${i}`,
            en: w.en,
            zh: w.zh,
            isCorrect: false,
          })),
        ],
        seedBase + 173
      ),
    });
  }

  return {
    mode: 'boss',
    lessonId: anchor.id,
    lessonTitle: anchor.title,
    lessonCode: anchor.tapeCode,
    jobTitle: '外贸老板',
    headerTitle: '模拟当外贸老板 · 赚订单钱',
    subtitle: '听海外买家发问，听懂需求并谈下这笔订单赚利润',
    perfectBonus: 100,
    perfectLabel: '老客返单奖金',
    unitLabel: '订单收益',
    maxReward: questions.reduce((s, q) => s + q.reward, 0) + 100,
    questions,
  };
}
