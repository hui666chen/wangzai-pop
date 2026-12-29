import React, { useState } from 'react';
import { Play, ChevronRight, Disc3, Check, RotateCw, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import { CHAPTERS, ORDERED_LEVELS } from '../utils/levelBuilder';
import { PATTERN_GUIDES } from '../data/patternGuides';
import { getLocalDateStr } from '../utils/storage';
import { HOME_GREETINGS, pickRandom } from '../data/encouragements';
import { speakText } from '../utils/speech';
import CheckInCard from './CheckInCard';
import BuddySpace from './BuddySpace';
import MascotWangzai from './MascotWangzai';

export default function LevelMap({
  state,
  dueSrsCount = 0,
  activeReviewCount,
  onStartLevel,
  onOpenNotebook,
  onUpdateProfile,
  onUpdateBuddy,
  onUpdateCloudSync,
  onToast,
}) {
  const [preferredStage, setPreferredStage] = useState('auto');
  const [manualLevelId, setManualLevelId] = useState('');
  const [showTapeDeck, setShowTapeDeck] = useState(false);
  const [showUsageGuide, setShowUsageGuide] = useState(false);

  const checkedToday = (state.checkInDates || []).includes(getLocalDateStr());

  const pool =
    preferredStage === 'auto'
      ? ORDERED_LEVELS
      : ORDERED_LEVELS.filter((l) => l.stageId === preferredStage);

  const todayCard =
    (manualLevelId && ORDERED_LEVELS.find((l) => l.id === manualLevelId)) ||
    pool.find((l) => !state.levelStars[l.id]) ||
    pool[0] ||
    ORDERED_LEVELS[0];

  const todayChapter =
    CHAPTERS.find((c) => c.id === todayCard.stageId) || CHAPTERS[0];

  const todayGuide = PATTERN_GUIDES[todayCard.id] || null;

  const stageUnits =
    preferredStage === 'auto'
      ? []
      : ORDERED_LEVELS.filter((l) => l.stageId === preferredStage);

  const wangzaiLine = checkedToday
    ? `今天已经打过卡啦。想多学一点的话，可以继续学「${todayCard.title}」。`
    : dueSrsCount > 0
      ? `有 ${dueSrsCount} 句旧内容到复习时间了，开头先花 10 秒复习一下。`
      : pickRandom(HOME_GREETINGS, new Date().getDate());

  return (
    <div className="wz-stack">
      {/* 1. P1/P2 Arcade Buddy HUD */}
      <BuddySpace
        state={state}
        onUpdateProfile={onUpdateProfile}
        onUpdateBuddy={onUpdateBuddy}
        onUpdateCloudSync={onUpdateCloudSync}
        onToast={onToast}
      />

      {/* 2. Tactile Keycap Check-In Bar */}
      <CheckInCard
        checkInDates={state.checkInDates || []}
        todayLevelsCleared={state.todayLevelsCleared || 0}
      />

      {/* 3. Comic 旺仔 + Dry-Humor Speech Card */}
      <MascotWangzai
        mood={checkedToday ? 'happy' : 'idle'}
        compact={true}
        speech={wangzaiLine}
      />

      {/* 4. Signature Retro Cassette Cartridge Hero Card */}
      <section className="neo-card tape-hero">
        <div className="tape-band" style={{ background: todayCard.bandColor }}>
          <div className="tape-band-left">
            <span className="tape-reel" />
            <span className="tape-code">{todayCard.tapeCode}</span>
          </div>
          <span className="tape-stage-label">{todayChapter.label}</span>
        </div>

        <div className="tape-body">
          <div className="tape-title-row">
            <h2 className="tape-title">{todayCard.title}</h2>
            <button
              type="button"
              className="neo-mini-btn"
              onClick={() =>
                speakText(todayCard.hero.en, {
                  rate: state.speechRate,
                  voiceName: state.voiceName,
                })
              }
              aria-label="试听主角句"
              title="试听主角句"
            >
              <Volume2 size={15} strokeWidth={2.5} />
            </button>
          </div>

          <div className="tape-hero-quote">
            <div className="tape-en">{todayCard.hero.en}</div>
            <div className="tape-zh">{todayCard.hero.zh}</div>
          </div>

          <div className="tape-formula-card">
            <div className="tape-formula-top">
              <div className="tape-formula-left">
                <span className="formula-tag">句型</span>
                <span className="formula-text">{todayCard.patternFormula}</span>
              </div>
              <button
                type="button"
                className="guide-toggle-btn"
                onClick={() => setShowUsageGuide((v) => !v)}
              >
                <span>{showUsageGuide ? '收起' : '怎么用'}</span>
                {showUsageGuide ? <ChevronUp size={13} strokeWidth={2.6} /> : <ChevronDown size={13} strokeWidth={2.6} />}
              </button>
            </div>
            <div className="formula-zh-line">意思：{todayCard.patternZh}</div>

            {showUsageGuide && todayGuide && (
              <div className="formula-guide-box">
                <div className="guide-item">
                  <strong>什么时候用：</strong>
                  <span>{todayGuide.when}</span>
                </div>
                <div className="guide-item">
                  <strong>括号里怎么填：</strong>
                  <span>{todayGuide.how}</span>
                </div>
                {todayCard.drills && todayCard.drills.length > 0 && (
                  <div className="guide-examples">
                    <div className="guide-ex-label">直接套用例子（点一下听原声）：</div>
                    {todayCard.drills.slice(0, 2).map((d, dI) => (
                      <button
                        key={dI}
                        type="button"
                        className="guide-ex-btn"
                        onClick={() =>
                          speakText(d.fullEn, {
                            rate: state.speechRate,
                            voiceName: state.voiceName,
                          })
                        }
                      >
                        <Volume2 size={12} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>
                          <strong>{d.fullEn}</strong>
                          <span className="guide-ex-zh"> — {d.fullZh}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="neo-btn coral big-play-cta"
            onClick={() => onStartLevel(todayCard.id)}
          >
            <Play size={17} strokeWidth={2.8} fill="currentColor" />
            <span>{checkedToday ? '继续学下一课' : '开始学习 · 2 分钟打卡'}</span>
          </button>

          {/* Subtle Optional Course Switcher */}
          <div className="tape-switch-wrap">
            <button
              type="button"
              className="text-switch-btn"
              onClick={() => setShowTapeDeck((v) => !v)}
            >
              <Disc3 size={14} strokeWidth={2.4} />
              <span>{showTapeDeck ? '收起课程列表' : '切换课程（生活 / 外贸）'}</span>
            </button>
          </div>

          {showTapeDeck && (
            <div className="tape-deck-drawer">
              <div className="tag-pick-row">
                <button
                  type="button"
                  className={`neo-chip ${preferredStage === 'auto' ? 'active' : ''}`}
                  onClick={() => {
                    setPreferredStage('auto');
                    setManualLevelId('');
                  }}
                >
                  按顺序学习
                </button>
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`neo-chip ${preferredStage === ch.id ? 'active' : ''}`}
                    onClick={() => {
                      setPreferredStage(ch.id);
                      setManualLevelId('');
                    }}
                  >
                    {ch.title}
                  </button>
                ))}
              </div>

              {stageUnits.length > 0 && (
                <div className="tape-mini-list">
                  {stageUnits.map((u) => {
                    const done = Boolean(state.levelStars[u.id]);
                    const isCurr = todayCard.id === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        className={`tape-mini-item ${isCurr ? 'active' : ''}`}
                        onClick={() => {
                          setManualLevelId(u.id);
                          setShowTapeDeck(false);
                        }}
                      >
                        <span className="tape-mini-num" style={{ background: u.bandColor }}>
                          #{String(u.levelNumber).padStart(2, '0')}
                        </span>
                        <span className="tape-mini-meta">
                          <span className="tape-mini-title">{u.title}</span>
                          <span className="tape-mini-sub">{u.patternFormula}</span>
                        </span>
                        {done && (
                          <span className="tape-done-dot">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 5. Slim Memory Rewind Strip (only if items due or saved) */}
      {(dueSrsCount > 0 || activeReviewCount > 0) && (
        <button type="button" className="neo-card slim-rewind-strip" onClick={onOpenNotebook}>
          <span className="rewind-left">
            <RotateCw size={15} strokeWidth={2.5} />
            <span>
              {dueSrsCount > 0
                ? `有 ${dueSrsCount} 句旧内容到复习时间了`
                : `复习本里有 ${activeReviewCount} 句待练习`}
            </span>
          </span>
          <ChevronRight size={16} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}
