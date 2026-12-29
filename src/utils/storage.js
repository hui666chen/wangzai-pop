// LocalStorage persistence for WANGZAI POP (independent key from legacy app)

const STORAGE_KEY = 'wangzai_pop_state_v1';

export function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calcCurrentStreak(checkInDates = []) {
  if (!checkInDates || checkInDates.length === 0) return 0;
  const set = new Set(checkInDates);
  const cursor = new Date();
  const todayStr = getLocalDateStr(cursor);
  if (!set.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(getLocalDateStr(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(getLocalDateStr(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getThisWeekDays(checkInDates = []) {
  const set = new Set(checkInDates);
  const today = new Date();
  const todayStr = getLocalDateStr(today);
  const dayOfWeek = (today.getDay() + 6) % 7;
  const labels = ['一', '二', '三', '四', '五', '六', '日'];
  return labels.map((label, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - dayOfWeek + i);
    const dateStr = getLocalDateStr(d);
    return {
      label,
      dayNum: d.getDate(),
      dateStr,
      isToday: dateStr === todayStr,
      checked: set.has(dateStr),
    };
  });
}

export function getCurrentMonthGrid(checkInDates = []) {
  const set = new Set(checkInDates);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayStr = getLocalDateStr(now);
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({
      day,
      dateStr,
      isToday: dateStr === todayStr,
      checked: set.has(dateStr),
    });
  }
  return {
    year,
    monthLabel: `${year}.${String(month + 1).padStart(2, '0')}`,
    cells,
  };
}

export const DEFAULT_SEED_REVIEW = [
  {
    id: 'seed-slower',
    en: 'Sorry, could you say that a bit slower?',
    zh: '不好意思，您能稍微说慢一点吗？',
    rhythm: '**SOR**-ry, could you **SAY** that a bit **SLOW**-er?',
    orderTip: '听不清老外说话时最实用的一句，加 a bit slower 对方就会放慢语速。',
    blocks: [
      { en: 'Sorry,', zh: '不好意思，', role: 'extra' },
      { en: 'could you', zh: '您能否', role: 'who' },
      { en: 'say that', zh: '说那句', role: 'action' },
      { en: 'a bit slower?', zh: '稍微慢点？', role: 'what' },
    ],
    reason: '旺仔预装：没听清请慢说',
    addedAt: Date.now() - 3600 * 1000,
    practiceCount: 0,
    mastered: false,
  },
  {
    id: 'seed-get-back',
    en: 'Let me check the price and get back to you.',
    zh: '让我查一下价格，待会回复您。',
    rhythm: '**LET** me **CHECK** the **PRICE** and get **BACK** to you.',
    orderTip: '职场与外贸万能缓兵句，把 price 换成 stock / schedule 一通百通。',
    blocks: [
      { en: 'Let me', zh: '让我', role: 'who' },
      { en: 'check the price', zh: '查一下价格', role: 'action' },
      { en: 'and get back to you.', zh: '再回复您。', role: 'what' },
    ],
    reason: '旺仔预装外贸万能句',
    addedAt: Date.now() - 1800 * 1000,
    practiceCount: 0,
    mastered: false,
  },
];

export const DEFAULT_STATE = {
  speechRate: 0.75,
  assistLevel: 'nanny',
  voiceName: '',
  soundEnabled: true,
  beans: 0,
  levelStars: {},
  checkInDates: [],
  todayDate: getLocalDateStr(),
  todayLevelsCleared: 0,
  todayChallenges: 0,
  todayStudySeconds: 0,
  totalStudySeconds: 0,
  earnings: {
    totalUsd: 0,
    tipsUsd: 0,
    tradeUsd: 0,
    shiftsDone: 0,
    todayUsd: 0,
    todayDate: getLocalDateStr(),
    lastPlayedDate: '',
  },
  profile: {
    name: '我',
    avatar: 'P1',
    cheerNote: '两分钟搞定今天份',
  },
  buddy: null, // Strictly ONE exclusive friend slot (P2)
  cloudSync: {
    gistId: '',
    token: '',
    seat: 'A',
  },
  reviewList: DEFAULT_SEED_REVIEW,
  srsBank: {},
  favorites: [],
  aiConfig: {
    baseUrl: '',
    apiKey: '',
    model: 'gpt-4o-mini',
    persona: 'mia',
  },
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    const today = getLocalDateStr();
    const merged = {
      ...DEFAULT_STATE,
      ...parsed,
      levelStars: { ...(parsed.levelStars || {}) },
      srsBank: { ...(parsed.srsBank || {}) },
      checkInDates: Array.isArray(parsed.checkInDates) ? parsed.checkInDates : [],
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
      cloudSync: {
        ...DEFAULT_STATE.cloudSync,
        ...(parsed.cloudSync || {}),
      },
      aiConfig: {
        ...DEFAULT_STATE.aiConfig,
        ...(parsed.aiConfig || {}),
      },
      earnings: {
        ...DEFAULT_STATE.earnings,
        ...(parsed.earnings || {}),
      },
    };
    if (merged.todayDate !== today) {
      merged.todayDate = today;
      merged.todayLevelsCleared = 0;
      merged.todayChallenges = 0;
      merged.todayStudySeconds = 0;
    }
    if (merged.earnings.todayDate !== today) {
      merged.earnings.todayDate = today;
      merged.earnings.todayUsd = 0;
    }
    return merged;
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
  mirrorSaveToIndexedDb(state);
}

// ---------------- Mobile Safari / Chrome Persistent Backup Mirror (IndexedDB) ----------------
// Protects mobile users if browser trims localStorage; also requests persistent storage on phone.
const IDB_NAME = 'wangzai_pop_idb';
const IDB_STORE = 'kv';

function openBackupDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('no idb'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function mirrorSaveToIndexedDb(state) {
  openBackupDb()
    .then((db) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(state, STORAGE_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    })
    .catch(() => {});
}

export async function restoreStateFromIndexedDb() {
  try {
    const db = await openBackupDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(STORAGE_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export function requestMobilePersistentStorage() {
  try {
    if (navigator?.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    // ignore
  }
}

export function addOrUpdateReviewItem(list, item, reason = '顺手记进备忘本') {
  const cleanEn = (item.en || '').trim();
  if (!cleanEn) return list;
  const existingIdx = list.findIndex((x) => x.en.toLowerCase() === cleanEn.toLowerCase());
  if (existingIdx !== -1) {
    const updated = [...list];
    updated[existingIdx] = {
      ...updated[existingIdx],
      mastered: false,
      reason,
      addedAt: Date.now(),
    };
    return updated;
  }
  return [
    {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      en: cleanEn,
      zh: item.zh || '',
      rhythm: item.rhythm || cleanEn,
      orderTip: item.orderTip || '慢速听两遍，把整句当成顺口词块记下来。',
      blocks: item.blocks || [{ en: cleanEn, zh: item.zh || '整句表达', role: 'action' }],
      wordNotes: item.wordNotes || {},
      reason,
      addedAt: Date.now(),
      practiceCount: 0,
      mastered: false,
    },
    ...list,
  ];
}

export function toggleFavoriteItem(list, item) {
  const cleanEn = (item.en || '').trim();
  const exists = list.some((x) => x.en.toLowerCase() === cleanEn.toLowerCase());
  if (exists) {
    return list.filter((x) => x.en.toLowerCase() !== cleanEn.toLowerCase());
  }
  return [
    {
      id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      en: cleanEn,
      zh: item.zh || '',
      rhythm: item.rhythm || cleanEn,
      orderTip: item.orderTip || '',
      blocks: item.blocks || [{ en: cleanEn, zh: item.zh || '', role: 'action' }],
      wordNotes: item.wordNotes || {},
      savedAt: Date.now(),
    },
    ...list,
  ];
}
