// Dry-humor, real-friend short lines from comic puppy "旺仔" — ZERO cheesy AI cheerleading, ZERO emoji clutter.

export const RIGHT_PRAISES = [
  '不错，反应挺快。',
  '稳。这句碰上老外就能直接丢出去。',
  '顺口了，继续下一格。',
  '行，这波肌肉记忆到位了。',
  '干脆利落，没毛病。',
  '挺丝滑的，像练过一样。',
];

export const COMEBACK_PRAISES = [
  '倒带重来一遍就拿下了，记得更牢。',
  '刚才卡壳那下其实最管用，这回稳了。',
  '搞定。错一次再做对，基本忘不掉了。',
];

export const GENTLE_COMFORTS = [
  '差一丢丢，卡带倒回再试一下。',
  '正常，刚碰见难免手生，关尾顺手再过一遍。',
  '没事，不扣分。先听一遍原声再选。',
  '别急，慢半拍反而记得更稳。',
];

export const DAILY_QUOTES = [
  '1 套骨架带走 4 句能办事的真话，今天这 2 分钟很值。',
  '不用追求播音腔，对方听得懂、能把事办成就是好口语。',
  '每天两分钟听起来很少，但连续 30 天就赢过 95% 的人。',
  '这套骨架已存进后台遗忘曲线，快忘的时候旺仔会帮你倒带一次。',
  '比起偶尔猛学两小时然后放弃，每天开机刷一盘卡带才是真本事。',
];

export const HOME_GREETINGS = [
  '别装忙了，刷完这盘卡带才两分钟。',
  '不求满分，先把今天这句说顺嘴。',
  '老外日常真就这么说话，全是初中词拼出来的。',
  '耳机一戴，两分钟搞定今天份打卡。',
];

export function pickRandom(arr, seed = 0) {
  if (!arr || arr.length === 0) return '';
  return arr[Math.abs(seed) % arr.length];
}
