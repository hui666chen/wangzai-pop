// Exclusive 2-Person Study Buddy Sync Utilities (Me + 1 Exclusive Friend Seat)
// Supports:
//   1) Zero-config 1-tap WeChat Buddy Link (#buddy=...) — instant, works anywhere, zero account needed!
//   2) True Real-Time Auto-Sync via a Private 2-Seat GitHub Gist (optional, both phones enter Gist ID + Token once in localStorage)

import { getLocalDateStr, calcCurrentStreak } from './storage';
import { extractAccountBackup, mergeAccountStates } from './accountSync';

export function formatStudyDuration(seconds = 0) {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s === 0) return '0 分钟';
  if (s < 60) return `${s} 秒`;
  const mins = Math.floor(s / 60);
  if (mins < 60) return `${mins} 分钟`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} 小时 ${rem} 分` : `${hrs} 小时`;
}

export function buildMySnapshot(state) {
  const today = getLocalDateStr();
  const checkedToday = (state.checkInDates || []).includes(today);
  const streak = calcCurrentStreak(state.checkInDates || []);
  return {
    name: state.profile?.name || '我',
    avatar: state.profile?.avatar || '🐶',
    todayDate: today,
    checkedToday,
    todaySeconds: state.todayDate === today ? state.todayStudySeconds || 0 : 0,
    totalSeconds: state.totalStudySeconds || 0,
    streak,
    beans: state.beans || 0,
    cheerNote: state.profile?.cheerNote || '',
    updatedAt: Date.now(),
  };
}

// Compact base64url encoder/decoder for WeChat share links & short sync codes
export function encodeBuddyPayload(snapshot) {
  const json = JSON.stringify({
    n: snapshot.name,
    a: snapshot.avatar,
    d: snapshot.todayDate,
    c: snapshot.checkedToday ? 1 : 0,
    ts: snapshot.todaySeconds,
    tot: snapshot.totalSeconds,
    st: snapshot.streak,
    b: snapshot.beans,
    m: snapshot.cheerNote || '',
    u: snapshot.updatedAt,
  });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBuddyPayload(raw) {
  if (!raw) return null;
  try {
    // Allow pasting full URL, `#buddy=xxx`, or bare code
    let code = raw.trim();
    const match = code.match(/buddy=([A-Za-z0-9_-]+)/);
    if (match) code = match[1];
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj.n !== 'string') return null;
    const today = getLocalDateStr();
    const isSameDay = obj.d === today;
    return {
      name: obj.n || '我的搭子',
      avatar: obj.a || '🐱',
      todayDate: obj.d || today,
      checkedToday: isSameDay ? Boolean(obj.c) : false,
      todaySeconds: isSameDay ? Number(obj.ts || 0) : 0,
      totalSeconds: Number(obj.tot || 0),
      streak: Number(obj.st || 0),
      beans: Number(obj.b || 0),
      cheerNote: obj.m || '',
      updatedAt: Number(obj.u || Date.now()),
    };
  } catch {
    return null;
  }
}

const PUBLIC_APP_URL = 'https://hui666chen.github.io/wangzai-pop/';

function getShareBaseUrl() {
  if (typeof window === 'undefined') return PUBLIC_APP_URL;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.') || host.startsWith('172.') || host.startsWith('10.')) {
    return PUBLIC_APP_URL;
  }
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildWeChatShareLink(snapshot) {
  const code = encodeBuddyPayload(snapshot);
  return `${getShareBaseUrl()}#buddy=${code}`;
}

export function readBuddyFromUrlHash() {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!hash.includes('buddy=')) return null;
  const decoded = decodeBuddyPayload(hash);
  if (decoded) {
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      // ignore
    }
  }
  return decoded;
}

// One-tap private invite link for the exclusive friend (no GitHub account or manual typing needed!)
// Uses #sync= URL fragment (processed strictly client-side and immediately stripped from URL bar)
export function buildCloudInviteLink({ gistId, token, friendSeat = 'B' }) {
  const payload = JSON.stringify({
    g: (gistId || '').trim(),
    t: (token || '').trim(),
    s: friendSeat === 'A' ? 'A' : 'B',
  });
  const bytes = new TextEncoder().encode(payload);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  const code = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${getShareBaseUrl()}#sync=${code}`;
}

export function readCloudInviteFromUrlHash() {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  const match = hash.match(/sync=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  try {
    const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || !obj.g || !obj.t) return null;
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch {
      // ignore
    }
    return {
      gistId: String(obj.g),
      token: String(obj.t),
      seat: obj.s === 'A' ? 'A' : 'B',
    };
  } catch {
    return null;
  }
}

// ---------------- Full Multi-Device Account + 2-Seat Buddy Cloud Sync (Private GitHub Gist) ----------------
// Stores:
//   room.slots["A" | "B"]    -> lightweight buddy status card (today check-in, study time, streak)
//   room.accounts["A" | "B"] -> full personal account backup (check-in calendar, lessons, SRS vault, favorites)
// So your own PC & Phone (both Seat A) auto-merge and stay 100% in sync, while your friend (Seat B) gets
// their own full backup AND mutual daily check-in visibility!

export async function syncWithPrivateGist({ gistId, token, seat, fullState, mySnapshot }) {
  if (!gistId || !token) return { ok: false, error: '未配置云同步信息' };
  const cleanId = gistId.trim();
  const cleanToken = token.trim();
  const mySeat = seat === 'B' ? 'B' : 'A';
  const buddySeat = mySeat === 'A' ? 'B' : 'A';

  try {
    const getRes = await fetch(`https://api.github.com/gists/${cleanId}`, {
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        Accept: 'application/vnd.github+json',
      },
    });
    if (!getRes.ok) {
      return { ok: false, error: `读取失败 (HTTP ${getRes.status})，请检查 Gist ID 和 Token` };
    }
    const gistData = await getRes.json();
    const fileName = Object.keys(gistData.files || {})[0] || 'softspeak_room.json';
    let room = { slots: {}, accounts: {} };
    try {
      room = JSON.parse(gistData.files[fileName]?.content || '{"slots":{},"accounts":{}}');
    } catch {
      room = { slots: {}, accounts: {} };
    }
    if (!room.slots) room.slots = {};
    if (!room.accounts) room.accounts = {};

    // Merge remote backup for MY seat with my local state so PC & phone stay seamlessly synced!
    const remoteMyAccount = room.accounts[mySeat] || null;
    const mergedState = fullState
      ? mergeAccountStates(fullState, remoteMyAccount)
      : null;

    const latestSnapshot = mergedState ? buildMySnapshot(mergedState) : mySnapshot;
    room.slots[mySeat] = latestSnapshot;
    if (mergedState) {
      room.accounts[mySeat] = extractAccountBackup(mergedState);
    }

    const patchRes = await fetch(`https://api.github.com/gists/${cleanId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        files: {
          [fileName]: { content: JSON.stringify(room, null, 2) },
        },
      }),
    });
    if (!patchRes.ok) {
      return { ok: false, error: `上传失败 (HTTP ${patchRes.status})` };
    }

    const rawBuddy = room.slots[buddySeat] || null;
    let buddy = null;
    if (rawBuddy) {
      const today = getLocalDateStr();
      const sameDay = rawBuddy.todayDate === today;
      buddy = {
        ...rawBuddy,
        checkedToday: sameDay ? Boolean(rawBuddy.checkedToday) : false,
        todaySeconds: sameDay ? Number(rawBuddy.todaySeconds || 0) : 0,
      };
    }

    return {
      ok: true,
      mergedState,
      buddy,
      restoredFromCloud: Boolean(remoteMyAccount),
      message: buddy ? '已同步自己的账号进度和好友打卡' : '已同步自己的账号进度到云端',
    };
  } catch {
    return { ok: false, error: '网络暂时不通，可以先用存档码手动备份' };
  }
}
