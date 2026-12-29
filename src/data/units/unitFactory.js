// Compact factory for crafting consistent, bug-free spoken English units (Days 21-90)

export const PARTNERS = {
  emma: { name: 'Emma', role: '前台/客服', avatar: 'E' },
  leo: { name: 'Leo', role: '本地小哥', avatar: 'L' },
  mia: { name: 'Mia', role: '好朋友', avatar: 'M' },
  sam: { name: 'Sam', role: '店员/服务员', avatar: 'S' },
  amy: { name: 'Amy', role: '门店客服', avatar: 'A' },
  lily: { name: 'Lily', role: '朋友/同事', avatar: 'Li' },
  chris: { name: 'Chris', role: '同事/朋友', avatar: 'C' },
  david: { name: 'David', role: '美国采购商', avatar: 'D' },
  hannah: { name: 'Hannah', role: '英国买家', avatar: 'H' },
  mark: { name: 'Mark', role: '美国老客户', avatar: 'Mk' },
};

const ROLE_SEQ = ['who', 'action', 'what', 'time', 'extra'];

/**
 * Turn a concise unit spec into the full runtime unit schema used by LevelMap, LevelPlay, and PatternExplainer.
 */
export function makeUnit(spec) {
  const chunks = (spec.chunks || []).map(([en, zh]) => ({ en, zh }));
  const blocks = (spec.blocks || spec.chunks || []).map(([en, zh, role], i) => ({
    en,
    zh,
    role: role || ROLE_SEQ[i % ROLE_SEQ.length],
  }));

  const drills = (spec.drills || []).map(([sceneZh, before, slot, after, wrong1, wrong2, fullZh]) => ({
    sceneZh,
    before,
    after,
    slot,
    choices: [slot, wrong1, wrong2],
    fullEn: `${before}${slot}${after}`,
    fullZh,
  }));

  const partnerBase = PARTNERS[spec.partner] || PARTNERS.mia;
  const partner = spec.partnerRole
    ? { ...partnerBase, role: spec.partnerRole }
    : partnerBase;

  const turns = (spec.turns || []).map(([npcEn, npcZh, goalZh, r1En, r1Zh, r2En, r2Zh]) => ({
    npcEn,
    npcZh,
    goalZh,
    replies: [
      { en: r1En, zh: r1Zh, tag: '本课句型' },
      { en: r2En, zh: r2Zh, tag: '自然说法' },
    ],
  }));

  return {
    id: spec.id,
    stageId: spec.stageId,
    track: spec.track,
    emoji: '',
    title: spec.title,
    canDo: spec.canDo,
    duration: '2-3 分钟',
    patternFormula: spec.formula,
    patternZh: spec.formulaZh,
    patternRule: spec.rule,
    nativeTip: spec.rule,
    hero: {
      en: spec.heroEn,
      zh: spec.heroZh,
      rhythm: spec.rhythm || spec.heroEn,
      orderTip: spec.orderTip || spec.rule,
      chunks,
      blocks,
      wordNotes: spec.wordNotes || {},
    },
    drills,
    roleplay: {
      setting: spec.setting,
      partner,
      turns,
    },
  };
}
