import React, { useState } from 'react';
import { Play, ChevronRight, Disc3, Check, RotateCw, Volume2, Coins } from 'lucide-react';
import { CHAPTERS, ORDERED_LEVELS } from '../utils/levelBuilder';
import { getLocalDateStr } from '../utils/storage';
import { HOME_GREETINGS, pickRandom } from '../data/encouragements';
import { speakText } from '../utils/speech';
import CheckInCard from './CheckInCard';
import BuddySpace from './BuddySpace';
import MascotWangzai from './MascotWangzai';
import PatternExplainer from './PatternExplainer';

export default function LevelMap({
  state,
  dueSrsCount = 0,
  activeReviewCount,
  syncingCloud = false,
  onStartLevel,
  onStartQuiz,
  onOpenNotebook,
  onUpdateProfile,
  onUpdateBuddy,
  onUpdateCloudSync,
  onSyncCloudNow,
  onToast,
}) {
  const [trackFilter, setTrackFilter] = useState('auto'); // 'auto' | 'daily' | 'trade'
  const [preferredStage, setPreferredStage] = useState('auto');
  const [manualLevelId, setManualLevelId] = useState('');
  const [showCoursePicker, setShowCoursePicker] = useState(false);

  const checkedToday = (state.checkInDates || []).includes(getLocalDateStr());
  const earnings = state.earnings || {};
  const totalUsd = Number(earnings.totalUsd || 0);
  const tipsUsd = Number(earnings.tipsUsd || 0);
  const tradeUsd = Number(earnings.tradeUsd || 0);
  const todayUsd = earnings.todayDate === getLocalDateStr() ? Number(earnings.todayUsd || 0) : 0;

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

  const visibleChapters =
    trackFilter === 'auto'
      ? CHAPTERS
      : CHAPTERS.filter((c) => c.track === trackFilter);

  const stageUnits =
    preferredStage === 'auto'
      ? []
      : ORDERED_LEVELS.filter((l) => l.stageId === preferredStage);

  const handleSelectTrack = (nextTrack) => {
    setTrackFilter(nextTrack);
    setManualLevelId('');
    if (nextTrack === 'auto') {
      setPreferredStage('auto');
      return;
    }
    const firstInTrack = CHAPTERS.find((c) => c.track === nextTrack);
    setPreferredStage(firstInTrack ? firstInTrack.id : 'auto');
  };

  const wangzaiLine = checkedToday
    ? `今天已经打过卡啦。想多学一点的话，可以继续学「${todayCard.title}」。`
    : dueSrsCount > 0
      ? `有 ${dueSrsCount} 句旧内容到复习时间了，开头先花 10 秒复习一下。`
      : pickRandom(HOME_GREETINGS, new Date().getDate());

  return (
    <div className="wz-stack">
      {/* 1. 2-Seat Buddy Space */}
      <BuddySpace
        state={state}
        syncingCloud={syncingCloud}
        onUpdateProfile={onUpdateProfile}
        onUpdateBuddy={onUpdateBuddy}
        onUpdateCloudSync={onUpdateCloudSync}
        onSyncCloudNow={onSyncCloudNow}
        onToast={onToast}
      />

      {/* 2. Weekly Check-In Strip */}
      <CheckInCard
        checkInDates={state.checkInDates || []}
        todayLevelsCleared={state.todayLevelsCleared || 0}
      />

      {/* 2.5 Cumulative Earnings Wallet & Quick Shift Test */}
      <section className="neo-card wallet-strip">
        <div className="wallet-left">
          <div className="wallet-coin-badge">
            <Coins size={18} strokeWidth={2.6} />
          </div>
          <div className="wallet-info">
            <div className="wallet-top-line">
              <span className="wallet-label">累计已赚</span>
              <span className="wallet-total">${totalUsd}</span>
              {todayUsd > 0 && <span className="wallet-today-pill">今日 +${todayUsd}</span>}
            </div>
            <div className="wallet-sub">
              {totalUsd > 0
                ? `服务员小费 $${tipsUsd} · 外贸接单 $${tradeUsd}`
                : '听老外说话选对答案，就能赚小费或外贸订单钱'}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="neo-btn yellow wallet-play-btn"
          onClick={() =>
            onStartQuiz &&
            onStartQuiz({
              levelId: todayCard.id,
              mode: todayCard.track === 'trade' ? 'boss' : 'waiter',
              nextLevelId: null,
            })
          }
        >
          {todayUsd > 0 ? '继续赚' : '去赚外快'}
        </button>
      </section>

      {/* 3. Comic 旺仔 + Dry-Humor Speech Card */}
      <MascotWangzai
        mood={checkedToday ? 'happy' : 'idle'}
        compact={true}
        speech={wangzaiLine}
      />

      {/* 4. Today's Lesson Hero Card */}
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
              aria-label="试听本课例句"
              title="试听本课例句"
            >
              <Volume2 size={15} strokeWidth={2.5} />
            </button>
          </div>

          <div className="tape-hero-quote">
            <div className="tape-en">{todayCard.hero.en}</div>
            <div className="tape-zh">{todayCard.hero.zh}</div>
          </div>

          <PatternExplainer
            key={todayCard.id}
            unitId={todayCard.id}
            patternFormula={todayCard.patternFormula}
            patternZh={todayCard.patternZh}
            drills={todayCard.drills || []}
            speechRate={state.speechRate}
            voiceName={state.voiceName}
            defaultOpen={false}
          />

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
              onClick={() => setShowCoursePicker((v) => !v)}
            >
              <Disc3 size={14} strokeWidth={2.4} />
              <span>{showCoursePicker ? '收起课程列表' : '切换课程（生活 / 外贸）'}</span>
            </button>
          </div>

          {showCoursePicker && (
            <div className="tape-deck-drawer">
              <div className="course-track-tabs">
                <button
                  type="button"
                  className={`course-track-tab ${trackFilter === 'auto' ? 'active' : ''}`}
                  onClick={() => handleSelectTrack('auto')}
                >
                  按顺序学
                </button>
                <button
                  type="button"
                  className={`course-track-tab ${trackFilter === 'daily' ? 'active' : ''}`}
                  onClick={() => handleSelectTrack('daily')}
                >
                  生活日常
                </button>
                <button
                  type="button"
                  className={`course-track-tab ${trackFilter === 'trade' ? 'active' : ''}`}
                  onClick={() => handleSelectTrack('trade')}
                >
                  外贸实战
                </button>
              </div>

              <div className="tag-pick-row">
                {trackFilter === 'auto' && (
                  <button
                    type="button"
                    className={`neo-chip ${preferredStage === 'auto' ? 'active' : ''}`}
                    onClick={() => {
                      setPreferredStage('auto');
                      setManualLevelId('');
                    }}
                  >
                    接着上次学
                  </button>
                )}
                {visibleChapters.map((ch) => (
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
                          setShowCoursePicker(false);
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

      {/* 5. Slim Review Reminder Strip (only if items due or saved) */}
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
