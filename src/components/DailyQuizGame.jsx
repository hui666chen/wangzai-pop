import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Volume2,
  Eye,
  EyeOff,
  Coins,
  Briefcase,
  Coffee,
  Check,
  ArrowRight,
  RotateCw,
} from 'lucide-react';
import { buildDailyQuizShift } from '../utils/quizBuilder';
import { speakText, stopSpeaking } from '../utils/speech';
import {
  playCoinChime,
  playCashRegister,
  playGentleNudge,
  playSoftTap,
} from '../utils/chime';
import MascotWangzai from './MascotWangzai';

const WAITER_PRAISES = [
  '听得挺准，顾客顺手塞了小费。',
  '稳，这一桌服务得很到位。',
  '没毛病，小费直接揣兜里。',
];

const BOSS_PRAISES = [
  '听懂关键点了，买家觉得你很专业。',
  '稳，这波谈判节奏拿捏住了。',
  '漂亮，这笔海外订单稳稳拿下。',
];

export default function DailyQuizGame({
  sourceLevel = null,
  initialMode = null,
  state,
  nextLevel = null,
  onEarned,
  onExit,
  onSelectNextLevel,
}) {
  const [mode, setMode] = useState(
    initialMode || (sourceLevel?.track === 'trade' ? 'boss' : 'waiter')
  );
  const [roundSalt, setRoundSalt] = useState(0);

  const shift = useMemo(
    () =>
      buildDailyQuizShift({
        sourceLevel,
        mode,
        levelStars: state.levelStars || {},
        roundSalt,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourceLevel?.id, mode, roundSalt]
  );

  const [qIdx, setQIdx] = useState(0);
  const [wrongIds, setWrongIds] = useState([]);
  const [solved, setSolved] = useState(false);
  const [peekEn, setPeekEn] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [slowMode, setSlowMode] = useState(state.speechRate < 0.85);
  const [shiftLog, setShiftLog] = useState([]);
  const [finished, setFinished] = useState(false);
  const [lastAward, setLastAward] = useState(0);
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotLine, setMascotLine] = useState('');

  const currentQ = shift.questions[qIdx] || null;
  const sessionEarned = shiftLog.reduce((sum, item) => sum + item.earned, 0);
  const allFirstTry =
    shiftLog.length === shift.questions.length && shiftLog.every((item) => item.firstTry);
  const bonusAmount = finished && allFirstTry ? shift.perfectBonus : 0;
  const finalPayout = sessionEarned + bonusAmount;

  // Reset per-shift state whenever shift changes
  useEffect(() => {
    setQIdx(0);
    setWrongIds([]);
    setSolved(false);
    setPeekEn(false);
    setShiftLog([]);
    setFinished(false);
    setLastAward(0);
    setMascotMood('idle');
    setMascotLine(
      shift.mode === 'boss'
        ? '海外买家发消息来了，听懂对方要什么就能把单子赚到手。'
        : '围裙系好啦，听清老外顾客说啥，选对中文意思就拿小费。'
    );
  }, [shift]);

  // Auto-play the customer / buyer English voice on each new question
  useEffect(() => {
    if (finished || !currentQ) return undefined;
    const timer = window.setTimeout(() => {
      playPromptAudio();
    }, 260);
    return () => {
      window.clearTimeout(timer);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, shift, finished]);

  const playPromptAudio = (overrideSlow = null) => {
    if (!currentQ) return;
    const useSlow = overrideSlow !== null ? overrideSlow : slowMode;
    speakText(currentQ.promptEn, {
      rate: useSlow ? 0.75 : 1.0,
      voiceName: state.voiceName,
      partnerName: currentQ.partnerName || '',
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSwitchMode = (nextMode) => {
    if (nextMode === mode) return;
    stopSpeaking();
    playSoftTap(state.soundEnabled);
    setMode(nextMode);
    setRoundSalt(0);
  };

  const handlePickOption = (opt) => {
    if (solved || !currentQ) return;

    if (opt.isCorrect) {
      const firstTry = wrongIds.length === 0;
      const earned = firstTry ? currentQ.reward : currentQ.retryReward;
      setSolved(true);
      setPeekEn(true);
      setLastAward(earned);
      playCoinChime(state.soundEnabled);

      const praises = shift.mode === 'boss' ? BOSS_PRAISES : WAITER_PRAISES;
      setMascotMood('happy');
      setMascotLine(`${praises[qIdx % praises.length]}（+$${earned}）`);

      setShiftLog((prev) => [
        ...prev,
        {
          idx: qIdx + 1,
          label: currentQ.rewardLabel,
          en: currentQ.kind === 'boss_reply' ? opt.en : currentQ.promptEn,
          zh: currentQ.kind === 'boss_reply' ? opt.zh : currentQ.promptZh,
          earned,
          firstTry,
        },
      ]);

      // In Boss closing round, play the boss's spoken English reply so it feels like a real deal!
      if (currentQ.kind === 'boss_reply' && opt.en) {
        setTimeout(() => {
          speakText(opt.en, { rate: slowMode ? 0.78 : 1.0, voiceName: state.voiceName });
        }, 260);
      }
      return;
    }

    // Gentle wrong-answer feedback: dim this choice & replay audio once
    if (!wrongIds.includes(opt.id)) {
      setWrongIds((prev) => [...prev, opt.id]);
    }
    playGentleNudge(state.soundEnabled);
    setMascotMood('nudge');
    setMascotLine('差一点，不扣钱！我再放一遍原声，抓听到的关键词。');
    setTimeout(() => playPromptAudio(true), 220);
  };

  const handleNext = () => {
    stopSpeaking();
    playSoftTap(state.soundEnabled);
    if (qIdx + 1 < shift.questions.length) {
      setQIdx((v) => v + 1);
      setWrongIds([]);
      setSolved(false);
      setPeekEn(false);
      setLastAward(0);
      setMascotMood('idle');
      setMascotLine(
        shift.mode === 'boss'
          ? '继续下一轮沟通，拿下这笔订单。'
          : '下一位顾客来了，竖起耳朵听。'
      );
      return;
    }

    // Complete shift & credit cumulative wallet!
    const cleanSweep = shiftLog.length === shift.questions.length && shiftLog.every((x) => x.firstTry);
    const totalWon = sessionEarned + (cleanSweep ? shift.perfectBonus : 0);
    setFinished(true);
    setMascotMood('party');
    setMascotLine(
      shift.mode === 'boss'
        ? `收工！这单净赚 $${totalWon}，老板大气。`
        : `下班啦！这趟一共拿了 $${totalWon} 小费，够加杯好咖啡了。`
    );
    playCashRegister(state.soundEnabled);
    if (onEarned && totalWon > 0) {
      onEarned({
        mode: shift.mode,
        amountUsd: totalWon,
      });
    }
  };

  const handlePlayAnother = () => {
    stopSpeaking();
    playSoftTap(state.soundEnabled);
    setRoundSalt((s) => s + 1);
  };

  const totalWalletUsd = state.earnings?.totalUsd || 0;
  const tipsWalletUsd = state.earnings?.tipsUsd || 0;
  const tradeWalletUsd = state.earnings?.tradeUsd || 0;
  const bandColor = shift.mode === 'boss' ? '#C7D2FE' : '#FFE066';

  // ==================== SHIFT SETTLEMENT RECEIPT ====================
  if (finished) {
    return (
      <div className="wz-stack">
        <div className="play-topbar">
          <button
            type="button"
            className="neo-mini-btn"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            aria-label="返回"
          >
            <X size={17} strokeWidth={2.8} />
          </button>
          <span className="mono-tag mint">
            {shift.mode === 'boss' ? '订单已成交' : '今日收工结算'}
          </span>
          <span className="mono-tag yellow">余额 ${totalWalletUsd}</span>
        </div>

        <div className="neo-card clear-card">
          <div className="tape-band" style={{ background: '#A5F3C4' }}>
            <span className="tape-code">
              {shift.mode === 'boss' ? '外贸接单结算单' : '服务员小费结算单'}
            </span>
            <span className="tape-stage-label">{shift.lessonCode}</span>
          </div>

          <div className="clear-body">
            <MascotWangzai mood="party" compact={false} speech={mascotLine} />

            <div className="quiz-payout-hero">
              <div className="quiz-payout-label">本轮赚到</div>
              <div className="quiz-payout-num">+${finalPayout}</div>
              <div className="quiz-payout-sub">
                累计已赚 <strong>${totalWalletUsd}</strong>（小费 ${tipsWalletUsd} · 外贸 ${tradeWalletUsd}）
              </div>
            </div>

            <div className="quiz-receipt-list">
              {shiftLog.map((row) => (
                <div key={row.idx} className="quiz-receipt-row">
                  <div className="quiz-receipt-left">
                    <span className="quiz-receipt-idx">#{row.idx}</span>
                    <div className="quiz-receipt-text">
                      <div className="quiz-receipt-en">{row.en}</div>
                      <div className="quiz-receipt-zh">{row.zh}</div>
                    </div>
                  </div>
                  <span className="mono-tag mint">+${row.earned}</span>
                </div>
              ))}
              {bonusAmount > 0 && (
                <div className="quiz-receipt-row bonus">
                  <div className="quiz-receipt-left">
                    <span className="quiz-receipt-idx">奖</span>
                    <div className="quiz-receipt-text">
                      <div className="quiz-receipt-en">{shift.perfectLabel}</div>
                      <div className="quiz-receipt-zh">3 轮一次全对，额外奖励！</div>
                    </div>
                  </div>
                  <span className="mono-tag yellow">+${bonusAmount}</span>
                </div>
              )}
            </div>

            <div className="clear-cta-stack">
              <button
                type="button"
                className="neo-btn yellow big-play-cta"
                onClick={handlePlayAnother}
              >
                <RotateCw size={16} strokeWidth={2.6} />
                <span>{shift.mode === 'boss' ? '再接一笔新外贸单' : '再当一轮服务员赚小费'}</span>
              </button>

              <button
                type="button"
                className="neo-btn mint big-play-cta"
                onClick={() => {
                  stopSpeaking();
                  onExit();
                }}
              >
                <Check size={17} strokeWidth={3} />
                <span>收下收益，回主页看余额</span>
              </button>

              {nextLevel && onSelectNextLevel && (
                <button
                  type="button"
                  className="neo-btn ink big-play-cta"
                  onClick={() => {
                    stopSpeaking();
                    onSelectNextLevel(nextLevel.id);
                  }}
                >
                  <span>继续学下一课：{nextLevel.title}</span>
                  <ArrowRight size={17} strokeWidth={2.6} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;
  const progressPct = Math.round(((qIdx + (solved ? 1 : 0)) / shift.questions.length) * 100);

  return (
    <div className="wz-stack">
      {/* Top Progress + Live Earnings Counter */}
      <div className="play-topbar">
        <button
          type="button"
          className="neo-mini-btn"
          onClick={() => {
            stopSpeaking();
            onExit();
          }}
          aria-label="退出小测试"
        >
          <X size={17} strokeWidth={2.8} />
        </button>

        <div className="energy-track">
          <div className="energy-fill" style={{ width: `${Math.max(12, progressPct)}%` }} />
        </div>

        <span className="mono-tag yellow quiz-live-coin">
          <Coins size={13} strokeWidth={2.6} /> +${sessionEarned}
        </span>
      </div>

      {/* Role Switcher (Waiter vs Trade Boss) */}
      <div className="quiz-role-tabs">
        <button
          type="button"
          className={`quiz-role-tab ${mode === 'waiter' ? 'active waiter' : ''}`}
          onClick={() => handleSwitchMode('waiter')}
        >
          <Coffee size={14} strokeWidth={2.6} />
          <span>服务员 · 赚小费</span>
        </button>
        <button
          type="button"
          className={`quiz-role-tab ${mode === 'boss' ? 'active boss' : ''}`}
          onClick={() => handleSwitchMode('boss')}
        >
          <Briefcase size={14} strokeWidth={2.6} />
          <span>外贸老板 · 接单</span>
        </button>
      </div>

      {/* Comic 旺仔 */}
      <MascotWangzai mood={mascotMood} speech={mascotLine} compact={true} />

      {/* Main Listening Challenge Card */}
      <section className="neo-card quiz-stage-card">
        <div className="tape-band" style={{ background: bandColor }}>
          <span className="tape-code">
            第 {qIdx + 1}/{shift.questions.length} 轮 · {currentQ.speaker}
          </span>
          <span className="tape-stage-label">
            答对 +${currentQ.reward} {currentQ.rewardLabel}
          </span>
        </div>

        <div className="quiz-stage-body">
          <div className="quiz-task-hint">{currentQ.taskHint}</div>

          {/* Big Listening Audio Box */}
          <div className="quiz-audio-box">
            <button
              type="button"
              className={`neo-btn ${shift.mode === 'boss' ? 'sky' : 'yellow'} quiz-listen-btn`}
              onClick={() => playPromptAudio()}
            >
              <Volume2 size={18} strokeWidth={2.6} />
              <span>
                {isSpeaking
                  ? '正在播放对方语音...'
                  : shift.mode === 'boss'
                    ? '点这里听海外买家说话'
                    : '点这里听老外顾客说话'}
              </span>
            </button>

            <div className="quiz-audio-tools">
              <button
                type="button"
                className="neo-mini-btn"
                onClick={() => {
                  const nextSlow = !slowMode;
                  setSlowMode(nextSlow);
                  playPromptAudio(nextSlow);
                }}
              >
                {slowMode ? '当前慢速 · 换常速' : '当前常速 · 换慢速'}
              </button>

              <button
                type="button"
                className="neo-mini-btn"
                onClick={() => setPeekEn((v) => !v)}
              >
                {peekEn ? <EyeOff size={13} strokeWidth={2.5} /> : <Eye size={13} strokeWidth={2.5} />}
                <span>{peekEn ? '收起英文' : '看一眼英文'}</span>
              </button>
            </div>

            {peekEn && (
              <div className="quiz-peek-transcript">
                <div className="quiz-peek-en">{currentQ.promptEn}</div>
                {(solved || currentQ.kind === 'boss_reply') && (
                  <div className="quiz-peek-zh">{currentQ.promptZh}</div>
                )}
              </div>
            )}
          </div>

          {/* 3 Choices (Chinese meaning for listening OR Boss reply for closing round) */}
          <div className="quiz-choices">
            {currentQ.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C'][idx] || `${idx + 1}`;
              const isWrong = wrongIds.includes(opt.id);
              const isRightRevealed = solved && opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={solved || isWrong}
                  className={`quiz-choice-btn ${isRightRevealed ? 'correct' : ''} ${
                    isWrong ? 'wrong' : ''
                  }`}
                  onClick={() => handlePickOption(opt)}
                >
                  <span className="quiz-choice-letter">{letter}</span>
                  <span className="quiz-choice-content">
                    {currentQ.kind === 'boss_reply' ? (
                      <>
                        <span className="quiz-choice-en">{opt.en}</span>
                        <span className="quiz-choice-subzh">{opt.zh}</span>
                      </>
                    ) : (
                      <span className="quiz-choice-zh">{opt.zh}</span>
                    )}
                  </span>
                  {isRightRevealed && (
                    <span className="quiz-award-pill">+${lastAward}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Solved Bottom Action */}
          {solved && (
            <button
              type="button"
              className="neo-btn coral big-play-cta"
              onClick={handleNext}
            >
              <span>
                {qIdx + 1 < shift.questions.length
                  ? shift.mode === 'boss'
                    ? '下一轮谈判'
                    : '接待下一位顾客'
                  : '收工算钱，查看总收益'}
              </span>
              <ArrowRight size={17} strokeWidth={2.8} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
