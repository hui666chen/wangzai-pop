// Dry-humor, plain human short lines from puppy "旺仔" — zero forced metaphors, zero AI clichés.

export const RIGHT_PRAISES = [
  '不错，反应挺快。',
  '稳。这句真碰上老外就能直接说。',
  '顺口了，继续下一步。',
  '行，这句记住一半了。',
  '干脆利落，没毛病。',
  '挺顺的，像练过一样。',
];

export const COMEBACK_PRAISES = [
  '重来一遍就拿下了，这次记得更牢。',
  '刚才卡壳那下其实最管用，这回稳了。',
  '搞定。错一次再做对，基本忘不掉了。',
];

export const GENTLE_COMFORTS = [
  '差一点点，再试一下。',
  '正常，刚学难免手生，最后顺手再练一遍。',
  '没事，不扣分。先听一遍原声再选。',
  '别急，慢一点反而记得更牢。',
];

export const DAILY_QUOTES = [
  '1 个句型带走 4 句能直接用的真话，今天这 2 分钟很值。',
  '不用追求播音腔，对方听得懂、能把事办成就是好口语。',
  '每天两分钟听起来很少，但连续 30 天就赢过 95% 的人。',
  '这课已存入复习本，快忘的时候旺仔会提前提醒你复习。',
  '比起偶尔猛学两小时然后放弃，每天花两分钟打卡才是真本事。',
];

export const HOME_GREETINGS = [
  '两分钟学完今天这一课，别拖了。',
  '不求满分，先把今天这句说顺嘴。',
  '老外日常真就这么说话，全是初中词拼出来的。',
  '戴上耳机，两分钟搞定今天的打卡。',
];

export function pickRandom(arr, seed = 0) {
  if (!arr || arr.length === 0) return '';
  return arr[Math.abs(seed) % arr.length];
}
