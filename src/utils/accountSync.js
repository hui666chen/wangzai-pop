// Full-account backup, smart conflict-free merge, and zero-config export/import backup codes (WZ1:...)
// Deliberately excludes cloudSync.token so secrets are NEVER embedded inside portable backup codes.

import { getLocalDateStr } from './storage.js';

export function extractAccountBackup(state) {
  return {
    v: 1,
    updatedAt: state.updatedAt || Date.now(),
    speechRate: state.speechRate ?? 0.75,
    assistLevel: state.assistLevel || 'nanny',
    soundEnabled: state.soundEnabled !== false,
    beans: state.beans || 0,
    levelStars: { ...(state.levelStars || {}) },
    checkInDates: Array.isArray(state.checkInDates) ? [...state.checkInDates] : [],
    todayDate: state.todayDate || getLocalDateStr(),
    todayLevelsCleared: state.todayLevelsCleared || 0,
    todayChallenges: state.todayChallenges || 0,
    todayStudySeconds: state.todayStudySeconds || 0,
    totalStudySeconds: state.totalStudySeconds || 0,
    earnings: { ...(state.earnings || {}) },
    profile: { ...(state.profile || {}) },
    reviewList: Array.isArray(state.reviewList) ? state.reviewList : [],
    srsBank: { ...(state.srsBank || {}) },
    favorites: Array.isArray(state.favorites) ? state.favorites : [],
  };
}

/**
 * Smart conflict-free merge between local device state and incoming cloud/backup state.
 * Never loses check-in days, completed lessons, or learned SRS cards across PC & phone!
 */
export function mergeAccountStates(localState, incoming) {
  if (!incoming || typeof incoming !== 'object') return localState;

  const today = getLocalDateStr();
  const localTs = Number(localState.updatedAt || 0);
  const remoteTs = Number(incoming.updatedAt || 0);
  const remoteNewer = remoteTs > localTs;

  // 1. Check-in dates: union, sorted ascending
  const dateSet = new Set([
    ...(Array.isArray(localState.checkInDates) ? localState.checkInDates : []),
    ...(Array.isArray(incoming.checkInDates) ? incoming.checkInDates : []),
  ]);
  const checkInDates = [...dateSet].filter(Boolean).sort();

  // 2. Lesson stars: max per lesson
  const levelStars = { ...(localState.levelStars || {}) };
  for (const [k, v] of Object.entries(incoming.levelStars || {})) {
    levelStars[k] = Math.max(Number(levelStars[k] || 0), Number(v || 0));
  }

  // 3. Ebbinghaus SRS bank: union per card, keep newer review or higher mastery stage
  const srsBank = { ...(localState.srsBank || {}) };
  for (const [k, remoteCard] of Object.entries(incoming.srsBank || {})) {
    if (!remoteCard || !remoteCard.en) continue;
    const localCard = srsBank[k];
    if (!localCard) {
      srsBank[k] = remoteCard;
    } else {
      const rRev = Number(remoteCard.lastReviewedAt || 0);
      const lRev = Number(localCard.lastReviewedAt || 0);
      if (rRev > lRev || (rRev === lRev && (remoteCard.stage || 0) > (localCard.stage || 0))) {
        srsBank[k] = remoteCard;
      }
    }
  }

  // 4. Review notebook: deduplicate by lowercase English sentence, keep fresher entry
  const reviewMap = new Map();
  const ingestReview = (item) => {
    if (!item || !item.en) return;
    const key = item.en.toLowerCase().trim();
    const prev = reviewMap.get(key);
    if (!prev || Number(item.addedAt || 0) >= Number(prev.addedAt || 0)) {
      reviewMap.set(key, item);
    }
  };
  (localState.reviewList || []).forEach(ingestReview);
  (incoming.reviewList || []).forEach(ingestReview);
  const reviewList = [...reviewMap.values()].sort(
    (a, b) => Number(b.addedAt || 0) - Number(a.addedAt || 0)
  );

  // 5. Favorites: union deduplicated by lowercase English sentence
  const favMap = new Map();
  const ingestFav = (item) => {
    if (!item || !item.en) return;
    const key = item.en.toLowerCase().trim();
    if (!favMap.has(key)) favMap.set(key, item);
  };
  (localState.favorites || []).forEach(ingestFav);
  (incoming.favorites || []).forEach(ingestFav);
  const favorites = [...favMap.values()];

  // 6. Study timers & counters (only merge today's numbers if date matches today)
  const localTodaySec = localState.todayDate === today ? Number(localState.todayStudySeconds || 0) : 0;
  const remoteTodaySec = incoming.todayDate === today ? Number(incoming.todayStudySeconds || 0) : 0;
  const localTodayClears = localState.todayDate === today ? Number(localState.todayLevelsCleared || 0) : 0;
  const remoteTodayClears = incoming.todayDate === today ? Number(incoming.todayLevelsCleared || 0) : 0;
  const localTodayChal = localState.todayDate === today ? Number(localState.todayChallenges || 0) : 0;
  const remoteTodayChal = incoming.todayDate === today ? Number(incoming.todayChallenges || 0) : 0;

  // 7. Earnings wallet (tips + foreign trade order profit): never lose earned money across devices
  const locE = localState.earnings || {};
  const remE = incoming.earnings || {};
  const tipsUsd = Math.max(Number(locE.tipsUsd || 0), Number(remE.tipsUsd || 0));
  const tradeUsd = Math.max(Number(locE.tradeUsd || 0), Number(remE.tradeUsd || 0));
  const totalUsd = Math.max(
    Number(locE.totalUsd || 0),
    Number(remE.totalUsd || 0),
    tipsUsd + tradeUsd
  );
  const shiftsDone = Math.max(Number(locE.shiftsDone || 0), Number(remE.shiftsDone || 0));
  const locTodayUsd = locE.todayDate === today ? Number(locE.todayUsd || 0) : 0;
  const remTodayUsd = remE.todayDate === today ? Number(remE.todayUsd || 0) : 0;
  const lastPlayedDate = [locE.lastPlayedDate || '', remE.lastPlayedDate || ''].sort().pop() || '';

  return {
    ...localState,
    updatedAt: Math.max(localTs, remoteTs, Date.now()),
    speechRate: remoteNewer ? (incoming.speechRate ?? localState.speechRate) : localState.speechRate,
    assistLevel: remoteNewer ? (incoming.assistLevel || localState.assistLevel) : localState.assistLevel,
    soundEnabled: remoteNewer ? (incoming.soundEnabled ?? localState.soundEnabled) : localState.soundEnabled,
    profile: remoteNewer
      ? { ...(localState.profile || {}), ...(incoming.profile || {}) }
      : { ...(incoming.profile || {}), ...(localState.profile || {}) },
    beans: Math.max(Number(localState.beans || 0), Number(incoming.beans || 0)),
    levelStars,
    checkInDates,
    todayDate: today,
    todayStudySeconds: Math.max(localTodaySec, remoteTodaySec),
    todayLevelsCleared: Math.max(localTodayClears, remoteTodayClears),
    todayChallenges: Math.max(localTodayChal, remoteTodayChal),
    totalStudySeconds: Math.max(
      Number(localState.totalStudySeconds || 0),
      Number(incoming.totalStudySeconds || 0),
      Math.max(localTodaySec, remoteTodaySec)
    ),
    earnings: {
      totalUsd,
      tipsUsd,
      tradeUsd,
      shiftsDone,
      todayUsd: Math.max(locTodayUsd, remTodayUsd),
      todayDate: today,
      lastPlayedDate,
    },
    reviewList,
    srsBank,
    favorites,
  };
}

export function encodeBackupCode(state) {
  const backup = extractAccountBackup(state);
  const json = JSON.stringify(backup);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `WZ1:${b64url}`;
}

export function decodeBackupCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    let code = raw.trim();
    const match = code.match(/WZ1:([A-Za-z0-9_-]+)/);
    if (match) code = match[1];
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.checkInDates)) return null;
    return obj;
  } catch {
    return null;
  }
}
