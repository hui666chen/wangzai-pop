// Silent Ebbinghaus Forgetting-Curve Spaced Repetition Engine (SRS)
// Intervals: Stage 0 -> 1d -> 3d -> 7d -> 15d -> Stage 5 (Mastered / 永久刻进嘴里)

export const SRS_INTERVAL_DAYS = [1, 3, 7, 15, 30];

export const SRS_STAGE_META = [
  { stage: 0, label: '刚学会', short: '第 1 轮', color: '#FF7A59', pct: 20, nextText: '明天提醒复习' },
  { stage: 1, label: '1 天巩固', short: '第 2 轮', color: '#FFE066', pct: 40, nextText: '3 天后复习' },
  { stage: 2, label: '3 天留存', short: '第 3 轮', color: '#BAE6FD', pct: 60, nextText: '7 天后复习' },
  { stage: 3, label: '7 天记住', short: '第 4 轮', color: '#C7D2FE', pct: 80, nextText: '15 天后复习' },
  { stage: 4, label: '15 天熟练', short: '第 5 轮', color: '#A5F3C4', pct: 92, nextText: '30 天后巩固' },
  { stage: 5, label: '已掌握', short: '已掌握', color: '#34D399', pct: 100, nextText: '已牢记' },
];

const DAY_MS = 24 * 60 * 60 * 1000;

export function getStageInfo(stage = 0) {
  const clamped = Math.max(0, Math.min(SRS_STAGE_META.length - 1, stage));
  return SRS_STAGE_META[clamped];
}

export function formatNextReviewLabel(nextReviewAt, stage = 0) {
  if (stage >= 5) return '长期记忆 MAX';
  const diffMs = nextReviewAt - Date.now();
  if (diffMs <= 0) return '今日到复习点';
  const days = Math.max(1, Math.ceil(diffMs / DAY_MS));
  if (days === 1) return '明天自动提醒';
  return `${days} 天后提醒`;
}

/**
 * Record a freshly learned hero pattern or review outcome on the Ebbinghaus curve.
 */
export function recordSrsResult(srsBank = {}, phrase, rememberedCleanly = true) {
  if (!phrase || !phrase.en) return srsBank;
  const key = phrase.id || phrase.en.toLowerCase().trim();
  const prev = srsBank[key];
  const now = Date.now();

  let nextStage;
  if (!prev) {
    nextStage = rememberedCleanly ? 1 : 0;
  } else if (rememberedCleanly) {
    nextStage = Math.min(5, (prev.stage || 0) + 1);
  } else {
    nextStage = Math.max(0, (prev.stage || 1) - 1);
  }

  const intervalDays =
    nextStage >= 5 ? 60 : SRS_INTERVAL_DAYS[Math.max(0, nextStage - 1)] || 1;
  const nextReviewAt = now + intervalDays * DAY_MS;

  return {
    ...srsBank,
    [key]: {
      id: key,
      en: phrase.en,
      zh: phrase.zh || '',
      rhythm: phrase.rhythm || phrase.en,
      orderTip: phrase.orderTip || '',
      patternFormula: phrase.patternFormula || prev?.patternFormula || '',
      patternZh: phrase.patternZh || prev?.patternZh || '',
      drills: phrase.drills || prev?.drills || [],
      blocks: phrase.blocks || prev?.blocks || [],
      wordNotes: phrase.wordNotes || prev?.wordNotes || {},
      emoji: phrase.emoji || prev?.emoji || '✨',
      stage: nextStage,
      reviewCount: (prev?.reviewCount || 0) + 1,
      lastReviewedAt: now,
      nextReviewAt,
    },
  };
}

export function getDueSrsPhrases(srsBank = {}, limit = 1) {
  const now = Date.now();
  return Object.values(srsBank)
    .filter((entry) => entry && entry.stage < 5 && entry.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
    .slice(0, limit);
}

export function getAllSrsPhrases(srsBank = {}) {
  return Object.values(srsBank)
    .filter(Boolean)
    .sort((a, b) => {
      if (a.stage >= 5 && b.stage < 5) return 1;
      if (b.stage >= 5 && a.stage < 5) return -1;
      return (a.nextReviewAt || 0) - (b.nextReviewAt || 0);
    });
}
