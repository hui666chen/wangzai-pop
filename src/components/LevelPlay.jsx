import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Volume2,
  ArrowRight,
  Lightbulb,
  Mic,
  Square,
  Play,
  Star,
  RotateCcw,
  BookmarkPlus,
  Share2,
  Eye,
  Check,
  Send,
  LifeBuoy,
  Gauge,
  Coins,
} from 'lucide-react';
import { buildLevelChallenges, getNextLevel } from '../utils/levelBuilder';
import { calcCurrentStreak } from '../utils/storage';
import { buildMySnapshot, buildWeChatShareLink, formatStudyDuration } from '../utils/buddySync';
import { getStageInfo } from '../utils/srsEngine';
import {
  RIGHT_PRAISES,
  COMEBACK_PRAISES,
  GENTLE_COMFORTS,
  DAILY_QUOTES,
  pickRandom,
} from '../data/encouragements';
import {
  speakText,
  stopSpeaking,
  startPrivateRecording,
  startGentleRecognition,
  compareSpokenGently,
  isSpeechRecognitionSupported,
} from '../utils/speech';
import {
  playTilePop,
  playGentleNudge,
  playGentleSuccess,
  playScenarioComplete,
  playSoftTap,
} from '../utils/chime';
import WordChipLine from './WordChipLine';
import MascotWangzai from './MascotWangzai';
import PatternExplainer from './PatternExplainer';

function renderRhythm(rhythmText) {
  if (!rhythmText) return null;
  const parts = rhythmText.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function getPeekWords(en = '') {
  const words = en.trim().split(/\s+/);
  if (words.length <= 2) return `${words[0] || ''} ...`;
  return `${words.slice(0, 2).join(' ')} ...`;
}

export default function LevelPlay({
  level,
  dueSrsCard = null,
  state,
  onExit,
  onSelectLevel,
  onStartQuiz,
  onLevelCleared,
  onSrsReviewed,
  onChallengePassed,
  onToggleFavorite,
  onAddToReview,
  onToast,
}) {
  const initialQueue = useMemo(
    () => buildLevelChallenges(level, dueSrsCard),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level.id]
  );
  const nextLevel = useMemo(() => getNextLevel(level.id), [level.id]);

  const [queue, setQueue] = useState(initialQueue);
  const [idx, setIdx] = useState(0);
  const [earnedBeans, setEarnedBeans] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hadAnyMistake, setHadAnyMistake] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [cleared, setCleared] = useState(false);

  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotSpeech, setMascotSpeech] = useState('');

  const [passed, setPassed] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [bannerTip, setBannerTip] = useState('');
  const [shakingKey, setShakingKey] = useState('');

  const [heardChunks, setHeardChunks] = useState({});
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillSolved, setDrillSolved] = useState(false);
  const [placedTiles, setPlacedTiles] = useState([]);
  const [hintTileId, setHintTileId] = useState('');
  const [blindPeek, setBlindPeek] = useState(false);
  const [blindFlipped, setBlindFlipped] = useState(false);

  const [rpTurnIdx, setRpTurnIdx] = useState(0);
  const [rpHistory, setRpHistory] = useState([]);
  const [rpSelectedReplyIdx, setRpSelectedReplyIdx] = useState(0);
  const [rpRescueOpen, setRpRescueOpen] = useState(false);
  const [rpReplayingAll, setRpReplayingAll] = useState(false);

  const [speakTab, setSpeakTab] = useState('stt');
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [micNotice, setMicNotice] = useState('');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [matchResult, setMatchResult] = useState(null);

  const recorderRef = useRef(null);
  const recogRef = useRef(null);
  const audioPlayRef = useRef(null);
  const replayCancelRef = useRef(false);
  const startTimeRef = useRef(Date.now());
  const queuedComebackIdsRef = useRef(new Set());

  const current = queue[idx] || null;
  const isNanny = state.assistLevel === 'nanny';

  useEffect(() => {
    stopSpeaking();
    replayCancelRef.current = true;
    setQueue(initialQueue);
    setIdx(0);
    setEarnedBeans(0);
    setCombo(0);
    setHadAnyMistake(false);
    setSessionSeconds(0);
    setCleared(false);
    queuedComebackIdsRef.current = new Set();
    startTimeRef.current = Date.now();
  }, [initialQueue]);

  useEffect(() => {
    if (cleared) return undefined;
    const t = setInterval(() => {
      setSessionSeconds(Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [cleared, level.id]);

  useEffect(() => {
    stopSpeaking();
    replayCancelRef.current = true;
    setRpReplayingAll(false);
    if (recorderRef.current) recorderRef.current.stop();
    if (recogRef.current) recogRef.current.stop();

    setPassed(false);
    setBannerText('');
    setBannerTip('');
    setShakingKey('');
    setHeardChunks({});
    setDrillIdx(0);
    setDrillSolved(false);
    setPlacedTiles([]);
    setHintTileId('');
    setBlindPeek(false);
    setBlindFlipped(false);
    setRpTurnIdx(0);
    setRpHistory([]);
    setRpSelectedReplyIdx(0);
    setRpRescueOpen(isNanny);
    setIsRecording(false);
    setAudioLevel(0);
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setMicNotice('');
    setIsRecognizing(false);
    setLiveTranscript('');
    setMatchResult(null);

    if (current && !cleared) {
      const openingLines = {
        pattern_shadow: '先看懂句型规律，再点色块分段跟读一遍。',
        pattern_drill: current.isComeback
          ? '再练一遍刚才做错的，这次肯定稳。'
          : '句型不变，连换 3 个场景词，学 1 句顶 4 句。',
        lego_build: current.isComeback
          ? '再拼一遍，语序就彻底稳了。'
          : '按英语顺序把整句拼起来，不用死背。',
        blind_recall: current.isSrsReview
          ? '这句旧内容到复习时间了，考考自己还记得吗？'
          : '盖住英文停两秒，试着自己说出来。',
        multi_roleplay: `${current.partner?.name || '对方'} 会连续追问 3 轮，不会说就点右上角「看参考回复」。`,
      };
      setMascotMood(
        current.kind === 'pattern_shadow' || current.kind === 'multi_roleplay'
          ? 'listening'
          : 'idle'
      );
      setMascotSpeech(openingLines[current.kind] || '来，继续这一格。');

      const timer = setTimeout(() => {
        if (current.kind === 'pattern_shadow') {
          speakText(current.item.en, {
            rate: state.speechRate,
            voiceName: state.voiceName,
            onEnd: () => setMascotMood((m) => (m === 'listening' ? 'idle' : m)),
          });
        } else if (current.kind === 'multi_roleplay' && current.turns?.[0]) {
          speakText(current.turns[0].npcEn, {
            rate: state.speechRate,
            voiceName: state.voiceName,
            partnerName: current.partner?.name || '',
            onEnd: () => setMascotMood((m) => (m === 'listening' ? 'idle' : m)),
          });
        } else {
          setMascotMood('idle');
        }
      }, 240);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [idx, initialQueue, cleared]);

  const scheduleComeback = (stepObj) => {
    setHadAnyMistake(true);
    const baseId = stepObj.baseStepId || stepObj.id;
    if (queuedComebackIdsRef.current.has(baseId)) return;
    queuedComebackIdsRef.current.add(baseId);
    setQueue((prev) => [
      ...prev,
      {
        ...stepObj,
        id: `${baseId}-comeback`,
        baseStepId: baseId,
        isComeback: true,
        badge: '再练一遍 · 错题巩固',
      },
    ]);
  };

  const markStepWin = (item, headline, tip, beansDelta = 10) => {
    setPassed(true);
    setCombo((c) => c + 1);
    setMascotMood('happy');
    const praisePool = current?.isComeback ? COMEBACK_PRAISES : RIGHT_PRAISES;
    setMascotSpeech(pickRandom(praisePool, idx + earnedBeans + combo));
    setBannerText(headline);
    setBannerTip(tip || item?.orderTip || '');
    setEarnedBeans((b) => b + beansDelta);
    playGentleSuccess(state.soundEnabled);
    onChallengePassed(beansDelta);
  };

  const nudgeMascot = (customHint, key, addComeback = true) => {
    playGentleNudge(state.soundEnabled);
    setCombo(0);
    setMascotMood('nudge');
    setMascotSpeech(customHint || pickRandom(GENTLE_COMFORTS, idx + earnedBeans));
    if (addComeback && current && !current.isComeback) {
      scheduleComeback(current);
    }
    if (key) {
      setShakingKey(key);
      setTimeout(() => setShakingKey(''), 420);
    }
  };

  const handleGoNext = () => {
    stopSpeaking();
    replayCancelRef.current = true;
    if (idx + 1 >= queue.length) {
      const finalSecs = Math.max(20, Math.round((Date.now() - startTimeRef.current) / 1000));
      setSessionSeconds(finalSecs);
      setCleared(true);
      setMascotMood('party');
      playScenarioComplete(state.soundEnabled);
      onLevelCleared(level.id, 3, 25, finalSecs, level.hero, !hadAnyMistake);
      setEarnedBeans((b) => b + 25);
    } else {
      setIdx(idx + 1);
    }
  };

  // ==================== STEP 1 ====================
  const handlePlayChunk = (chunk, cIdx) => {
    playSoftTap(state.soundEnabled);
    setHeardChunks((prev) => ({ ...prev, [cIdx]: true }));
    setMascotMood('listening');
    speakText(chunk.en, {
      rate: 0.78,
      voiceName: state.voiceName,
      onEnd: () => setMascotMood('idle'),
    });
  };

  const handleShadowStt = () => {
    setMicNotice('');
    if (isRecognizing) {
      if (recogRef.current) recogRef.current.stop();
      setIsRecognizing(false);
      return;
    }
    playSoftTap(state.soundEnabled);
    setLiveTranscript('');
    setMatchResult(null);
    const handle = startGentleRecognition({
      onInterim: (txt) => setLiveTranscript(txt),
      onResult: (finalTxt) => {
        setLiveTranscript(finalTxt);
        const res = compareSpokenGently(current.item.en, finalTxt);
        setMatchResult(res);
        if (res.ratio >= 0.45) {
          markStepWin(current.item, '跟读过关', res.feedback, 15);
        } else {
          setMicNotice(res.feedback);
        }
      },
      onEnd: (finalTxt) => {
        setIsRecognizing(false);
        if (finalTxt && !matchResult) {
          const res = compareSpokenGently(current.item.en, finalTxt);
          setMatchResult(res);
          if (res.ratio >= 0.45) {
            markStepWin(current.item, '跟读过关', res.feedback, 15);
          }
        }
      },
      onError: (msg) => {
        setMicNotice(msg);
        setIsRecognizing(false);
      },
    });
    if (handle) {
      recogRef.current = handle;
      setIsRecognizing(true);
      setMascotMood('listening');
      setMascotSpeech('跟着原声读一遍，说清的词会亮薄荷绿。');
    }
  };

  // ==================== STEP 2 ====================
  const activeDrill = current?.kind === 'pattern_drill' ? current.drills?.[drillIdx] : null;

  const handlePickDrillSlot = (choice, cIdx) => {
    if (!activeDrill || drillSolved || passed) return;
    if (choice.toLowerCase() === activeDrill.slot.toLowerCase()) {
      setDrillSolved(true);
      setCombo((c) => c + 1);
      playTilePop(state.soundEnabled, drillIdx + 1);
      setMascotMood('happy');
      setMascotSpeech(`第 ${drillIdx + 1} 句拿下，顺嘴跟读一遍原声。`);
      setTimeout(() => {
        speakText(activeDrill.fullEn, { rate: state.speechRate, voiceName: state.voiceName });
      }, 180);

      if (drillIdx + 1 >= current.drills.length) {
        markStepWin(
          current.item,
          '3 组换词全部完成',
          '同一个句型连续造出 3 句真话，手感已经出来了。',
          15
        );
      }
    } else {
      nudgeMascot('不对，看上面场景再选一块。', `drill-${cIdx}`, false);
    }
  };

  const handleNextDrillRound = () => {
    stopSpeaking();
    playSoftTap(state.soundEnabled);
    setDrillIdx((d) => d + 1);
    setDrillSolved(false);
    setMascotMood('idle');
    setMascotSpeech(`第 ${drillIdx + 2} 组，换个新场景。`);
  };

  // ==================== STEP 3 ====================
  const handleTapAvailableTile = (tile) => {
    if (passed) return;
    if (placedTiles.some((t) => t.tileId === tile.tileId)) return;
    const nextPlaced = [...placedTiles, tile];
    setPlacedTiles(nextPlaced);
    setHintTileId('');
    playTilePop(state.soundEnabled, nextPlaced.length - 1);
    speakText(tile.en, { rate: 0.92, voiceName: state.voiceName });

    if (nextPlaced.length === current.item.blocks.length) {
      const builtEn = nextPlaced.map((t) => t.en).join(' ');
      const targetEn = current.item.blocks.map((b) => b.en).join(' ');
      if (builtEn === targetEn) {
        setTimeout(() => {
          speakText(current.item.en, { rate: state.speechRate, voiceName: state.voiceName });
        }, 280);
        markStepWin(current.item, '拼句完成', current.item.orderTip, 15);
      } else {
        setTimeout(() => {
          nudgeMascot('语序差一点，点上面词块退回重排，或者要提示。', 'lego-tray', true);
        }, 160);
      }
    }
  };

  const handleRemovePlacedTile = (tileId) => {
    if (passed) return;
    playSoftTap(state.soundEnabled);
    setPlacedTiles((prev) => prev.filter((t) => t.tileId !== tileId));
  };

  const handleLegoHint = () => {
    if (passed || !current) return;
    const expectedBlocks = current.item.blocks;
    let goodPrefixLen = 0;
    while (
      goodPrefixLen < placedTiles.length &&
      placedTiles[goodPrefixLen].en === expectedBlocks[goodPrefixLen]?.en
    ) {
      goodPrefixLen += 1;
    }
    const cleanPrefix = placedTiles.slice(0, goodPrefixLen);
    const nextExpectedEn = expectedBlocks[goodPrefixLen]?.en;
    const nextTile = current.tiles.find(
      (t) => t.en === nextExpectedEn && !cleanPrefix.some((p) => p.tileId === t.tileId)
    );
    setPlacedTiles(cleanPrefix);
    if (nextTile) {
      setHintTileId(nextTile.tileId);
      setMascotMood('nudge');
      setMascotSpeech(`下一块是「${nextTile.en}」，已帮你标亮。`);
      playSoftTap(state.soundEnabled);
    }
  };

  // ==================== STEP 4 ====================
  const handleFlipBlind = () => {
    playSoftTap(state.soundEnabled);
    setBlindFlipped(true);
    speakText(current.item.en, { rate: state.speechRate, voiceName: state.voiceName });
  };

  const handleBlindSelfCheck = (remembered) => {
    if (passed) return;
    if (current.isSrsReview && onSrsReviewed) {
      onSrsReviewed(current.item, remembered);
    }
    if (remembered) {
      const nextStageInfo = getStageInfo((current.srsStage || 0) + 1);
      markStepWin(
        current.item,
        current.isSrsReview ? `复习成功 → ${nextStageInfo.short}` : '记住了！',
        current.isSrsReview
          ? `下次会在「${nextStageInfo.nextText}」再提醒你。`
          : current.item.orderTip || '不看英文也能自己想出来，才算真记住。',
        15
      );
    } else {
      if (!current.isComeback) {
        scheduleComeback(current);
      }
      setMascotMood('nudge');
      setMascotSpeech('没关系，本课最后再顺手练它一遍。');
      setPassed(true);
      setBannerText('已安排在最后再练 1 遍');
      setBannerTip(current.item.orderTip || `多听一遍：${current.item.en}`);
      playSoftTap(state.soundEnabled);
    }
  };

  // ==================== STEP 5 ====================
  const activeRpTurn =
    current?.kind === 'multi_roleplay' && !passed ? current.turns?.[rpTurnIdx] || null : null;
  const activeRpReply =
    activeRpTurn?.replies?.[rpSelectedReplyIdx] || activeRpTurn?.replies?.[0] || null;

  const commitRoleplayReply = (replyObj) => {
    if (!activeRpTurn || !replyObj) return;
    stopSpeaking();
    playTilePop(state.soundEnabled, rpTurnIdx + 2);

    const newHistory = [
      ...rpHistory,
      {
        turnIdx: rpTurnIdx,
        npcEn: activeRpTurn.npcEn,
        npcZh: activeRpTurn.npcZh,
        userEn: replyObj.en,
        userZh: replyObj.zh,
      },
    ];
    setRpHistory(newHistory);
    setLiveTranscript('');
    setMatchResult(null);
    setMicNotice('');
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });

    const nextTurn = rpTurnIdx + 1;
    if (nextTurn >= current.turns.length) {
      speakText(replyObj.en, { rate: state.speechRate, voiceName: state.voiceName });
      markStepWin(
        current.item,
        '3 轮对话全部完成',
        `和 ${current.partner.name} 的 3 轮对话完成了，可以点上方按钮整段回放。`,
        20
      );
    } else {
      setRpTurnIdx(nextTurn);
      setRpSelectedReplyIdx(0);
      setRpRescueOpen(isNanny);
      setCombo((c) => c + 1);
      setMascotMood('happy');
      setMascotSpeech(`第 ${nextTurn} 轮接住了，听听 ${current.partner.name} 追问了什么。`);
      speakText(replyObj.en, {
        rate: 0.95,
        voiceName: state.voiceName,
        onEnd: () => {
          setTimeout(() => {
            const upcoming = current.turns[nextTurn];
            if (upcoming) {
              setMascotMood('listening');
              speakText(upcoming.npcEn, {
                rate: state.speechRate,
                voiceName: state.voiceName,
                partnerName: current.partner?.name || '',
                onEnd: () => setMascotMood('idle'),
              });
            }
          }, 380);
        },
      });
    }
  };

  const handleRoleplayStt = () => {
    if (!activeRpTurn || !activeRpReply) return;
    setMicNotice('');
    if (isRecognizing) {
      if (recogRef.current) recogRef.current.stop();
      setIsRecognizing(false);
      return;
    }
    playSoftTap(state.soundEnabled);
    setLiveTranscript('');
    setMatchResult(null);

    const handle = startGentleRecognition({
      onInterim: (txt) => setLiveTranscript(txt),
      onResult: (finalTxt) => {
        setLiveTranscript(finalTxt);
        let bestReply = activeRpReply;
        let bestRes = compareSpokenGently(activeRpReply.en, finalTxt);
        for (const r of activeRpTurn.replies || []) {
          const cand = compareSpokenGently(r.en, finalTxt);
          if (cand.ratio > bestRes.ratio) {
            bestRes = cand;
            bestReply = r;
          }
        }
        setMatchResult(bestRes);
        if (bestRes.ratio >= 0.42) {
          setTimeout(() => commitRoleplayReply(bestReply), 650);
        } else {
          setMicNotice(bestRes.feedback);
        }
      },
      onEnd: (finalTxt) => {
        setIsRecognizing(false);
        if (finalTxt && !matchResult) {
          const res = compareSpokenGently(activeRpReply.en, finalTxt);
          setMatchResult(res);
          if (res.ratio >= 0.42) {
            setTimeout(() => commitRoleplayReply(activeRpReply), 650);
          }
        }
      },
      onError: (msg) => {
        setMicNotice(msg);
        setIsRecognizing(false);
      },
    });
    if (handle) {
      recogRef.current = handle;
      setIsRecognizing(true);
      setMascotMood('listening');
      setMascotSpeech('直接说就行，听懂关键词就自动进下一轮。');
    }
  };

  const handleToggleRecord = async () => {
    setMicNotice('');
    if (isRecording) {
      if (recorderRef.current) recorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    playSoftTap(state.soundEnabled);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl('');
    }
    const handle = await startPrivateRecording({
      onLevel: (lvl) => setAudioLevel(lvl),
      onStop: (url) => {
        setRecordedUrl(url);
        setIsRecording(false);
        setMascotMood('happy');
        setMascotSpeech('录好了，听完对比直接点发送进下一轮。');
      },
      onError: (msg) => {
        setMicNotice(msg);
        setIsRecording(false);
      },
    });
    if (handle) {
      recorderRef.current = handle;
      setIsRecording(true);
      setMascotMood('listening');
      setMascotSpeech('录音中，仅存本机不上传。');
    }
  };

  const handlePlayMine = () => {
    if (!recordedUrl) return;
    if (audioPlayRef.current) {
      audioPlayRef.current.pause();
      audioPlayRef.current.currentTime = 0;
    }
    const a = new Audio(recordedUrl);
    audioPlayRef.current = a;
    a.play().catch(() => {});
  };

  const handleReplayFullRoleplay = async () => {
    if (rpReplayingAll) {
      replayCancelRef.current = true;
      stopSpeaking();
      setRpReplayingAll(false);
      return;
    }
    replayCancelRef.current = false;
    setRpReplayingAll(true);
    const speakAsync = (text, partnerName = '') =>
      new Promise((resolve) => {
        if (replayCancelRef.current) {
          resolve();
          return;
        }
        speakText(text, {
          rate: state.speechRate,
          voiceName: state.voiceName,
          partnerName,
          onEnd: () => setTimeout(resolve, 260),
        });
      });

    for (const h of rpHistory) {
      if (replayCancelRef.current) break;
      await speakAsync(h.npcEn, current?.partner?.name || '');
      if (replayCancelRef.current) break;
      await speakAsync(h.userEn, '');
    }
    setRpReplayingAll(false);
  };

  const handleShareWinToBuddy = async () => {
    const me = buildMySnapshot(state);
    const link = buildWeChatShareLink(me);
    const text = `【旺仔口语】${me.name} 刚学完「${level.title}」（今日已学 ${formatStudyDuration(me.todaySeconds)}，连签 ${me.streak} 天）。点链接同步进度：${link}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast('已复制战报链接，发微信给搭子');
    } catch {
      window.prompt('复制发微信给搭子：', text);
    }
  };

  const isFav = (en) => state.favorites.some((f) => f.en.toLowerCase() === en.toLowerCase());

  // ==================== CLEAR / STAMPED CARTRIDGE SCREEN ====================
  if (cleared) {
    const streak = Math.max(1, calcCurrentStreak(state.checkInDates || []));
    const dailyQuote = pickRandom(DAILY_QUOTES, streak + (state.beans || 0));
    return (
      <div className="wz-stack">
        <div className="neo-card clear-card">
          <div className="tape-band" style={{ background: '#A5F3C4' }}>
            <span className="tape-code">{level.tapeCode} · 已完成</span>
            <span className="tape-stage-label">连签 {streak} 天</span>
          </div>

          <div className="clear-body">
            <MascotWangzai mood="party" compact={false} />

            <h2 className="clear-title">本课完成，今日打卡成功</h2>

            <div className="clear-stats-row">
              <span className="mono-tag sky">本次 {formatStudyDuration(sessionSeconds)}</span>
              <span className="mono-tag mint">连续 {streak} 天</span>
            </div>

            <div className="clear-trophy">
              <div className="tape-formula-bar" style={{ marginBottom: 8 }}>
                <span className="formula-tag">句型</span>
                <span className="formula-text">{level.patternFormula}</span>
              </div>
              <div className="tape-en">{level.hero.en}</div>
              <div className="tape-zh">{level.hero.zh}</div>

              {level.drills && level.drills.length > 0 && (
                <div className="clear-drills">
                  <div className="clear-drills-head">本课一起学会的 3 句拓展（点一下重听）</div>
                  {level.drills.map((d, dI) => (
                    <button
                      key={dI}
                      type="button"
                      className="clear-drill-btn"
                      onClick={() => speakText(d.fullEn, { rate: state.speechRate })}
                    >
                      <Volume2 size={13} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                      <span>{d.fullEn}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="clear-mini-actions">
                <button
                  type="button"
                  className="neo-btn"
                  onClick={() =>
                    speakText(level.hero.en, { rate: state.speechRate, voiceName: state.voiceName })
                  }
                >
                  <Volume2 size={14} strokeWidth={2.5} /> 再听原声
                </button>
                <button
                  type="button"
                  className={`neo-btn ${isFav(level.hero.en) ? 'yellow' : ''}`}
                  onClick={() => onToggleFavorite(level.hero)}
                >
                  <Star size={14} strokeWidth={2.5} fill={isFav(level.hero.en) ? 'currentColor' : 'none'} />
                  {isFav(level.hero.en) ? '已收藏' : '收藏'}
                </button>
              </div>
            </div>

            <div className="clear-note">{dailyQuote}</div>

            <div className="clear-cta-stack">
              {onStartQuiz && (
                <button
                  type="button"
                  className="neo-btn coral big-play-cta"
                  onClick={() =>
                    onStartQuiz({
                      levelId: level.id,
                      mode: level.track === 'trade' ? 'boss' : 'waiter',
                      nextLevelId: nextLevel?.id || null,
                    })
                  }
                >
                  <Coins size={17} strokeWidth={2.7} />
                  <span>
                    {level.track === 'trade'
                      ? '课后小测：当外贸老板接单赚钱（最高 +$400）'
                      : '课后小测：当服务员听英语赚小费（最高 +$28）'}
                  </span>
                </button>
              )}
              <button type="button" className="neo-btn mint big-play-cta" onClick={onExit}>
                <Check size={17} strokeWidth={3} /> 打卡完成，返回首页
              </button>
              <button type="button" className="neo-btn yellow big-play-cta" onClick={handleShareWinToBuddy}>
                <Share2 size={16} strokeWidth={2.5} /> 发微信给搭子同步进度
              </button>
              {nextLevel && (
                <button
                  type="button"
                  className="neo-btn ink big-play-cta"
                  onClick={() => onSelectLevel(nextLevel.id)}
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

  if (!current) return null;
  const progressPct = Math.round(((idx + (passed ? 1 : 0)) / queue.length) * 100);

  return (
    <div className="wz-stack">
      {/* Top Arcade Energy Bar */}
      <div className="play-topbar">
        <button type="button" className="neo-mini-btn" onClick={onExit} aria-label="退出">
          <X size={17} strokeWidth={2.8} />
        </button>

        <div className="energy-track">
          <div className="energy-fill" style={{ width: `${Math.max(10, progressPct)}%` }} />
        </div>

        {combo >= 2 ? (
          <span className="mono-tag coral">x{combo}</span>
        ) : (
          <span className="mono-tag yellow">+{earnedBeans}</span>
        )}
      </div>

      {/* Comic 旺仔 Companion */}
      <MascotWangzai mood={mascotMood} speech={mascotSpeech} compact={true} />

      {/* Main Retro Cartridge Challenge Card */}
      <section className="neo-card play-card" key={`${current.id}-${idx}`}>
        <div
          className="tape-band"
          style={{
            background: current.isComeback
              ? '#FFE066'
              : current.isSrsReview
                ? '#A5F3C4'
                : level.bandColor,
          }}
        >
          <span className="tape-code">{current.badge}</span>
          <span className="tape-stage-label">
            {String(idx + 1).padStart(2, '0')} / {String(queue.length).padStart(2, '0')}
          </span>
        </div>

        <div className="play-card-body">
          <h2 className="play-prompt">{current.prompt}</h2>

          {/* ==================== STEP 1: PATTERN & CHUNK SHADOWING ==================== */}
          {current.kind === 'pattern_shadow' && (
            <div className="step-stack">
              <PatternExplainer
                key={level.id}
                unitId={level.id}
                patternFormula={current.patternFormula}
                patternZh={current.patternZh}
                drills={level.drills || []}
                speechRate={state.speechRate}
                voiceName={state.voiceName}
                defaultOpen={true}
              />

              {current.item.chunks && current.item.chunks.length > 0 && (
                <div>
                  <div className="section-mini-label">分段跟读（点每一段慢速听）</div>
                  <div className="chunk-grid">
                    {current.item.chunks.map((ch, cIdx) => (
                      <button
                        key={cIdx}
                        type="button"
                        className={`neo-btn chunk-key ${heardChunks[cIdx] ? 'mint' : ''}`}
                        onClick={() => handlePlayChunk(ch, cIdx)}
                      >
                        <span className="chunk-key-en">
                          <Volume2 size={13} strokeWidth={2.5} /> {ch.en}
                        </span>
                        <span className="chunk-key-zh">{ch.zh}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="stage-box">
                <WordChipLine
                  en={current.item.en}
                  wordNotes={current.item.wordNotes}
                  showInlineZh={isNanny}
                  voiceName={state.voiceName}
                  matchedWords={matchResult ? matchResult.wordStates : null}
                  onWordReplayed={(w) => onAddToReview(current.item, `跟读时反复听了「${w}」`)}
                />
                <div className="stage-zh">{current.item.zh}</div>
                {current.item.rhythm && (
                  <div className="rhythm-bar">重音节拍：{renderRhythm(current.item.rhythm)}</div>
                )}

                <div className="audio-btn-row">
                  <button
                    type="button"
                    className="neo-btn"
                    onClick={() =>
                      speakText(current.item.en, { rate: 0.75, voiceName: state.voiceName })
                    }
                  >
                    <Gauge size={14} strokeWidth={2.5} /> 慢速
                  </button>
                  <button
                    type="button"
                    className="neo-btn"
                    onClick={() =>
                      speakText(current.item.en, { rate: 1.0, voiceName: state.voiceName })
                    }
                  >
                    <Volume2 size={14} strokeWidth={2.5} /> 常速
                  </button>
                  {isSpeechRecognitionSupported() && !passed && (
                    <button
                      type="button"
                      className={`neo-btn ${isRecognizing ? 'coral' : 'yellow'}`}
                      onClick={handleShadowStt}
                    >
                      {isRecognizing ? <Square size={14} fill="currentColor" /> : <Mic size={14} strokeWidth={2.5} />}
                      {isRecognizing ? '停止' : '开口试读'}
                    </button>
                  )}
                </div>

                {liveTranscript && <div className="stt-out">识别到：“{liveTranscript}”</div>}
                {micNotice && <div className="notice-strip">{micNotice}</div>}
              </div>

              {!passed && (
                <button
                  type="button"
                  className="neo-btn coral big-play-cta"
                  onClick={() =>
                    markStepWin(
                      current.item,
                      '句型看懂了',
                      '下一步保持句型不变，连换 3 个场景词。',
                      10
                    )
                  }
                >
                  <span>听懂了，进入换词练习</span>
                  <ArrowRight size={17} strokeWidth={2.6} />
                </button>
              )}
            </div>
          )}

          {/* ==================== STEP 2: SPEAK PATTERN DRILL ×3 ==================== */}
          {current.kind === 'pattern_drill' && activeDrill && (
            <div className="step-stack">
              <div className="round-strip">
                {current.drills.map((_, dI) => {
                  const isDone = dI < drillIdx || (dI === drillIdx && drillSolved);
                  const isCurr = dI === drillIdx && !drillSolved;
                  return (
                    <div
                      key={dI}
                      className={`round-pill ${isDone ? 'done' : ''} ${isCurr ? 'curr' : ''}`}
                    >
                      {isDone ? <Check size={12} strokeWidth={3} /> : `${dI + 1}`} 第 {dI + 1} 组
                    </div>
                  );
                })}
              </div>

              <div className="stage-box center">
                <div className="mono-tag sky" style={{ marginBottom: 8 }}>
                  场景 {drillIdx + 1}/3 · {activeDrill.sceneZh}
                </div>
                <div className="drill-line">
                  <span>{activeDrill.before}</span>
                  <span className={`drill-slot ${drillSolved ? 'filled' : ''}`}>
                    {drillSolved ? activeDrill.slot : '   ?   '}
                  </span>
                  <span>{activeDrill.after}</span>
                </div>
                <div className="stage-zh">“{activeDrill.fullZh}”</div>

                {drillSolved && (
                  <div className="audio-btn-row center">
                    <button
                      type="button"
                      className="neo-btn"
                      onClick={() =>
                        speakText(activeDrill.fullEn, { rate: 0.78, voiceName: state.voiceName })
                      }
                    >
                      <Gauge size={13} strokeWidth={2.5} /> 慢速跟读
                    </button>
                    <button
                      type="button"
                      className="neo-btn"
                      onClick={() =>
                        speakText(activeDrill.fullEn, { rate: 1.0, voiceName: state.voiceName })
                      }
                    >
                      <Volume2 size={13} strokeWidth={2.5} /> 常速听一遍
                    </button>
                  </div>
                )}
              </div>

              <div className="choice-list">
                {activeDrill.choices.map((ch, cIdx) => {
                  const isWinner = drillSolved && ch.toLowerCase() === activeDrill.slot.toLowerCase();
                  const isShaking = shakingKey === `drill-${cIdx}`;
                  return (
                    <button
                      key={ch}
                      type="button"
                      className={`neo-btn choice-btn ${isWinner ? 'mint' : ''} ${isShaking ? 'shake' : ''}`}
                      onClick={() => handlePickDrillSlot(ch, cIdx)}
                      disabled={drillSolved}
                    >
                      <span className="choice-idx">{['A', 'B', 'C'][cIdx]}</span>
                      <span className="choice-val">{ch}</span>
                      {isWinner && <span className="mono-tag ink">OK</span>}
                    </button>
                  );
                })}
              </div>

              {drillSolved && !passed && (
                <button type="button" className="neo-btn ink big-play-cta" onClick={handleNextDrillRound}>
                  <span>下一组 ({drillIdx + 2}/{current.drills.length})</span>
                  <ArrowRight size={17} strokeWidth={2.6} />
                </button>
              )}
            </div>
          )}

          {/* ==================== STEP 3: LEGO WORD-ORDER ==================== */}
          {current.kind === 'lego_build' && (
            <div className="step-stack">
              <div className="stage-box center">
                <div className="lego-zh">“{current.item.zh}”</div>
                <button
                  type="button"
                  className="neo-btn"
                  style={{ marginTop: 8 }}
                  onClick={() =>
                    speakText(current.item.en, { rate: 0.78, voiceName: state.voiceName })
                  }
                >
                  <Volume2 size={14} strokeWidth={2.5} /> 听一遍原声
                </button>
              </div>

              <div className={`lego-slot-tray ${passed ? 'done' : ''} ${shakingKey === 'lego-tray' ? 'shake' : ''}`}>
                {placedTiles.length === 0 ? (
                  <span className="tray-empty">点下面积木块，按英语顺序拼到这里</span>
                ) : (
                  placedTiles.map((tile) => (
                    <button
                      key={tile.tileId}
                      type="button"
                      className={`neo-btn lego-key role-${tile.role || 'extra'}`}
                      onClick={() => handleRemovePlacedTile(tile.tileId)}
                    >
                      <span className="lego-en">{tile.en}</span>
                      {isNanny && tile.zh && <span className="lego-sub">{tile.zh}</span>}
                    </button>
                  ))
                )}
              </div>

              <div className="lego-pool">
                {current.tiles.map((tile) => {
                  const used = placedTiles.some((p) => p.tileId === tile.tileId);
                  const hinted = hintTileId === tile.tileId;
                  return (
                    <button
                      key={tile.tileId}
                      type="button"
                      className={`neo-btn lego-key role-${tile.role || 'extra'} ${used ? 'used' : ''} ${hinted ? 'hinted' : ''}`}
                      disabled={used || passed}
                      onClick={() => handleTapAvailableTile(tile)}
                    >
                      <span className="lego-en">{tile.en}</span>
                      {isNanny && tile.zh && <span className="lego-sub">{tile.zh}</span>}
                    </button>
                  );
                })}
              </div>

              {!passed && (
                <div className="between-row">
                  <button type="button" className="text-switch-btn" onClick={handleLegoHint}>
                    <Lightbulb size={14} strokeWidth={2.5} /> 旺仔提示下一块
                  </button>
                  {placedTiles.length > 0 && (
                    <button type="button" className="text-switch-btn" onClick={() => setPlacedTiles([])}>
                      <RotateCcw size={13} strokeWidth={2.5} /> 重拼
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== STEP 4: PIMSLEUR BLIND RECALL ==================== */}
          {current.kind === 'blind_recall' && (
            <div className="step-stack">
              <div className="stage-box center">
                <div className="section-mini-label">看中文停 2 秒，试着自己说出英文</div>
                <div className="recall-zh">“{current.item.zh}”</div>

                {!blindFlipped ? (
                  <div className="recall-controls">
                    {blindPeek && (
                      <div className="mono-tag yellow" style={{ fontSize: 13 }}>
                        开头提示：{getPeekWords(current.item.en)}
                      </div>
                    )}
                    <button type="button" className="neo-btn coral big-play-cta" onClick={handleFlipBlind}>
                      <Eye size={16} strokeWidth={2.6} /> 掀开核对原声
                    </button>
                    <div className="audio-btn-row center">
                      {!blindPeek && (
                        <button
                          type="button"
                          className="neo-btn"
                          onClick={() => {
                            playSoftTap(state.soundEnabled);
                            setBlindPeek(true);
                          }}
                        >
                          偷看前 2 词
                        </button>
                      )}
                      <button
                        type="button"
                        className="neo-btn"
                        onClick={() =>
                          speakText(current.item.en, { rate: 0.78, voiceName: state.voiceName })
                        }
                      >
                        <Volume2 size={14} strokeWidth={2.5} /> 听声音提示
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="recall-reveal">
                    <WordChipLine
                      en={current.item.en}
                      wordNotes={current.item.wordNotes}
                      showInlineZh={false}
                      voiceName={state.voiceName}
                    />
                    <div className="audio-btn-row center" style={{ marginTop: 8 }}>
                      <button
                        type="button"
                        className="neo-btn"
                        onClick={() =>
                          speakText(current.item.en, { rate: state.speechRate, voiceName: state.voiceName })
                        }
                      >
                        <Volume2 size={14} strokeWidth={2.5} /> 重听原声
                      </button>
                    </div>
                    {!passed && (
                      <div className="judge-grid">
                        <button
                          type="button"
                          className="neo-btn yellow"
                          onClick={() => handleBlindSelfCheck(false)}
                        >
                          差一点，待会再练 1 遍
                        </button>
                        <button
                          type="button"
                          className="neo-btn mint"
                          onClick={() => handleBlindSelfCheck(true)}
                        >
                          自己想出来了
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== STEP 5: 3-TURN CONNECTED ROLEPLAY ==================== */}
          {current.kind === 'multi_roleplay' && (
            <div className="step-stack">
              <div className="round-strip">
                {current.turns.map((_, tI) => {
                  const isDone = tI < rpHistory.length;
                  const isCurr = !passed && tI === rpTurnIdx;
                  return (
                    <div
                      key={tI}
                      className={`round-pill ${isDone ? 'done' : ''} ${isCurr ? 'curr' : ''}`}
                    >
                      {isDone ? <Check size={12} strokeWidth={3} /> : `0${tI + 1}`} 第 {tI + 1} 轮
                    </div>
                  );
                })}
              </div>

              {rpHistory.length > 0 && (
                <div className="rp-log">
                  {rpHistory.map((h) => (
                    <React.Fragment key={h.turnIdx}>
                      <div className="rp-line npc">
                        <span className="rp-tag npc">{current.partner.name}</span>
                        <div
                          className="rp-box npc"
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            speakText(h.npcEn, {
                              rate: state.speechRate,
                              partnerName: current.partner.name,
                            })
                          }
                        >
                          <div className="rp-en">{h.npcEn}</div>
                          <div className="rp-zh">{h.npcZh}</div>
                        </div>
                      </div>
                      <div className="rp-line user">
                        <div
                          className="rp-box user"
                          role="button"
                          tabIndex={0}
                          onClick={() => speakText(h.userEn, { rate: state.speechRate })}
                        >
                          <div className="rp-en">{h.userEn}</div>
                          <div className="rp-zh">{h.userZh}</div>
                        </div>
                        <span className="rp-tag user">P1</span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {passed && rpHistory.length > 0 && (
                <button type="button" className="neo-btn yellow big-play-cta" onClick={handleReplayFullRoleplay}>
                  {rpReplayingAll ? <Square size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                  <span>{rpReplayingAll ? '停止回放' : '完整回放刚才的 3 轮对话'}</span>
                </button>
              )}

              {activeRpTurn && activeRpReply && (
                <>
                  {/* Current NPC Line */}
                  <div className="npc-active-box">
                    <div className="npc-active-head">
                      <span className="mono-tag lavender">
                        {current.partner.name} · {current.partner.role}
                      </span>
                      <div className="hud-actions">
                        <button
                          type="button"
                          className="neo-mini-btn text-btn"
                          onClick={() =>
                            speakText(activeRpTurn.npcEn, {
                              rate: 0.75,
                              partnerName: current.partner.name,
                            })
                          }
                        >
                          0.8X
                        </button>
                        <button
                          type="button"
                          className="neo-mini-btn"
                          onClick={() =>
                            speakText(activeRpTurn.npcEn, {
                              rate: 1.0,
                              partnerName: current.partner.name,
                            })
                          }
                        >
                          <Volume2 size={13} strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                    <div className="npc-active-en">{activeRpTurn.npcEn}</div>
                    <div className="npc-active-zh">{activeRpTurn.npcZh}</div>
                  </div>

                  {/* Goal + Rescue Pack Toggle */}
                  <div className="goal-strip">
                    <span>目标：{activeRpTurn.goalZh}</span>
                    <button
                      type="button"
                      className="neo-mini-btn text-btn yellow"
                      onClick={() => {
                        playSoftTap(state.soundEnabled);
                        setRpRescueOpen((v) => !v);
                      }}
                    >
                      <LifeBuoy size={13} strokeWidth={2.5} />
                      <span>{rpRescueOpen ? '收起提示' : '看参考回复'}</span>
                    </button>
                  </div>

                  {rpRescueOpen ? (
                    <div className="choice-list">
                      {activeRpTurn.replies.map((rep, rIdx) => {
                        const selected = rIdx === rpSelectedReplyIdx;
                        return (
                          <div
                            key={rIdx}
                            className={`rp-option-card ${selected ? 'selected' : ''}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              playSoftTap(state.soundEnabled);
                              setRpSelectedReplyIdx(rIdx);
                              setMatchResult(null);
                              speakText(rep.en, { rate: state.speechRate, voiceName: state.voiceName });
                            }}
                          >
                            <div className="between-row" style={{ marginBottom: 4 }}>
                              <span className={`mono-tag ${selected ? 'mint' : 'yellow'}`}>
                                {rep.tag || `参考 ${rIdx + 1}`}
                              </span>
                              <span className="rp-opt-hint">
                                {selected ? '已选这句' : '点一下试听'}
                              </span>
                            </div>
                            {selected && matchResult ? (
                              <WordChipLine
                                en={rep.en}
                                showInlineZh={false}
                                voiceName={state.voiceName}
                                matchedWords={matchResult.wordStates}
                              />
                            ) : (
                              <div className="rp-opt-en">{rep.en}</div>
                            )}
                            <div className="rp-opt-zh">{rep.zh}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="stage-box center" style={{ padding: 12 }}>
                      <span className="stage-zh">
                        挑战模式：直接按麦克风开口回话，不会说就点右上角「看参考回复」。
                      </span>
                    </div>
                  )}

                  {/* Voice Mode Switch */}
                  <div className="mode-tabs">
                    <button
                      type="button"
                      className={`mode-tab ${speakTab === 'stt' ? 'active' : ''}`}
                      onClick={() => {
                        setSpeakTab('stt');
                        setMicNotice('');
                      }}
                    >
                      开口识别（逐词绿灯）
                    </button>
                    <button
                      type="button"
                      className={`mode-tab ${speakTab === 'record' ? 'active' : ''}`}
                      onClick={() => {
                        setSpeakTab('record');
                        setMicNotice('');
                      }}
                    >
                      本机录音对比
                    </button>
                  </div>

                  {/* Tactile Console Action Row */}
                  <div className="console-dock">
                    {speakTab === 'stt' ? (
                      <button
                        type="button"
                        className={`neo-btn mic-square ${isRecognizing ? 'coral' : 'yellow'}`}
                        onClick={handleRoleplayStt}
                        aria-label="开口回复"
                      >
                        {isRecognizing ? <Square size={18} fill="currentColor" /> : <Mic size={19} strokeWidth={2.6} />}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={`neo-btn mic-square ${isRecording ? 'coral' : 'yellow'}`}
                        onClick={handleToggleRecord}
                        aria-label="私密录音"
                      >
                        {isRecording ? <Square size={18} fill="currentColor" /> : <Mic size={19} strokeWidth={2.6} />}
                      </button>
                    )}

                    <button
                      type="button"
                      className="neo-btn ink flex-1-btn"
                      onClick={() => commitRoleplayReply(activeRpReply)}
                    >
                      <Send size={15} strokeWidth={2.5} />
                      <span>
                        {rpTurnIdx + 1 >= current.turns.length
                          ? '发出最后一句通关'
                          : `发出这句 → 第 ${rpTurnIdx + 2} 轮`}
                      </span>
                    </button>
                  </div>

                  {isRecording && (
                    <div className="wave-row">
                      {[0.4, 0.85, 1, 0.7, 0.9, 0.5].map((m, i) => (
                        <span
                          key={i}
                          className="wave-stick"
                          style={{ height: `${Math.max(6, Math.min(22, 6 + audioLevel * 22 * m))}px` }}
                        />
                      ))}
                    </div>
                  )}

                  {recordedUrl && speakTab === 'record' && (
                    <div className="audio-btn-row center">
                      <button
                        type="button"
                        className="neo-btn"
                        onClick={() =>
                          speakText(activeRpReply.en, { rate: 0.9, voiceName: state.voiceName })
                        }
                      >
                        <Volume2 size={14} strokeWidth={2.5} /> 听原声
                      </button>
                      <button type="button" className="neo-btn mint" onClick={handlePlayMine}>
                        <Play size={14} fill="currentColor" /> 听我的录音
                      </button>
                    </div>
                  )}

                  {liveTranscript && <div className="stt-out">识别到：“{liveTranscript}”</div>}
                  {micNotice && <div className="notice-strip">{micNotice}</div>}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Sticky Win Drawer */}
      {passed && (
        <div className="neo-card win-dock">
          <div className="between-row">
            <span className="win-headline">{bannerText}</span>
            {current.item && (
              <button
                type="button"
                className="text-switch-btn"
                onClick={() => onAddToReview(current.item, '顺手加入备忘句')}
              >
                <BookmarkPlus size={14} strokeWidth={2.5} /> 记备忘
              </button>
            )}
          </div>
          {bannerTip && <div className="win-tip">{bannerTip}</div>}
          <button type="button" className="neo-btn ink big-play-cta" onClick={handleGoNext}>
            <span>{idx + 1 >= queue.length ? '完成本课并打卡' : '继续下一步'}</span>
            <ArrowRight size={17} strokeWidth={2.6} />
          </button>
        </div>
      )}
    </div>
  );
}
