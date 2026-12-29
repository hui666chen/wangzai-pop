import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Disc3,
  Library,
  SlidersHorizontal,
} from 'lucide-react';
import { getLevelById } from './utils/levelBuilder';
import {
  loadState,
  saveState,
  restoreStateFromIndexedDb,
  requestMobilePersistentStorage,
  addOrUpdateReviewItem,
  toggleFavoriteItem,
  getLocalDateStr,
  calcCurrentStreak,
} from './utils/storage';
import {
  readBuddyFromUrlHash,
  readCloudInviteFromUrlHash,
  buildMySnapshot,
  syncWithPrivateGist,
} from './utils/buddySync';
import { mergeAccountStates } from './utils/accountSync';
import { getDueSrsPhrases, recordSrsResult } from './utils/srsEngine';
import { stopSpeaking } from './utils/speech';
import { playGentleSuccess, playSoftTap } from './utils/chime';
import LevelMap from './components/LevelMap';
import LevelPlay from './components/LevelPlay';
import DailyQuizGame from './components/DailyQuizGame';
import NotebookView from './components/NotebookView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('map');
  const [playingLevelId, setPlayingLevelId] = useState(null);
  const [quizContext, setQuizContext] = useState(null); // { levelId, mode, nextLevelId }
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, playingLevelId, quizContext]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__wzToastTimer);
    window.__wzToastTimer = window.setTimeout(() => setToast(''), 3000);
  };

  // Full multi-device account + 2-seat buddy sync against the user's Private GitHub Gist
  const runCloudSync = async ({ overrideCfg = null, sourceState = null, silent = false } = {}) => {
    const baseState = sourceState || stateRef.current;
    const cfg = overrideCfg || baseState.cloudSync;
    if (!cfg?.gistId || !cfg?.token) {
      return { ok: false, error: '未配置云同步信息' };
    }
    setSyncingCloud(true);
    const res = await syncWithPrivateGist({
      gistId: cfg.gistId,
      token: cfg.token,
      seat: cfg.seat || 'A',
      fullState: baseState,
      mySnapshot: buildMySnapshot(baseState),
    });
    setSyncingCloud(false);

    if (res.ok) {
      setState((curr) => {
        const merged = res.mergedState ? mergeAccountStates(curr, res.mergedState) : curr;
        return {
          ...merged,
          cloudSync: cfg,
          buddy: res.buddy || curr.buddy,
          lastCloudSyncAt: Date.now(),
        };
      });
      if (!silent) {
        showToast(res.message || '账号进度已同步到云端');
      }
    } else if (!silent) {
      showToast(`同步失败：${res.error || '请检查网络或 Token'}`);
    }
    return res;
  };

  // Auto-import buddy status (#buddy=...) OR one-tap device/friend sync link (#sync=...)
  useEffect(() => {
    const cloudInvite = readCloudInviteFromUrlHash();
    if (cloudInvite) {
      const nextState = { ...stateRef.current, cloudSync: cloudInvite };
      setState(nextState);
      runCloudSync({ overrideCfg: cloudInvite, sourceState: nextState, silent: true }).then((res) => {
        if (res.ok) {
          showToast(
            res.restoredFromCloud
              ? `已自动绑定（席位 ${cloudInvite.seat}）并同步你的全部学习记录`
              : `已自动绑定云同步（席位 ${cloudInvite.seat}）`
          );
        } else {
          showToast(`绑定配置已保存，但暂时连不上云端：${res.error || ''}`);
        }
      });
      return;
    }

    const incoming = readBuddyFromUrlHash();
    if (incoming) {
      setState((prev) => ({ ...prev, buddy: incoming }));
      showToast(`已同步「${incoming.name}」的今日打卡和学习时长`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mobile persistence hardening: request persistent storage + recover from IndexedDB if mobile browser evicted localStorage
  useEffect(() => {
    requestMobilePersistentStorage();
    restoreStateFromIndexedDb().then((backup) => {
      if (!backup) return;
      setState((curr) => {
        const currDays = (curr.checkInDates || []).length;
        const bakDays = (backup.checkInDates || []).length;
        const currLessons = Object.keys(curr.levelStars || {}).length;
        const bakLessons = Object.keys(backup.levelStars || {}).length;
        if (bakDays > currDays || bakLessons > currLessons || (!curr.cloudSync?.token && backup.cloudSync?.token)) {
          const merged = mergeAccountStates(curr, backup);
          return {
            ...merged,
            cloudSync: curr.cloudSync?.token ? curr.cloudSync : (backup.cloudSync || curr.cloudSync),
          };
        }
        return curr;
      });
    });
  }, []);

  // Auto-sync on launch, tab return, AND mobile lock-screen/background (pagehide)
  useEffect(() => {
    const syncIfEnabled = () => {
      if (stateRef.current.cloudSync?.gistId && stateRef.current.cloudSync?.token) {
        runCloudSync({ silent: true });
      }
    };
    syncIfEnabled();
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncIfEnabled();
      else saveState(stateRef.current);
    };
    const onPageHide = () => {
      saveState(stateRef.current);
      syncIfEnabled();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pagehide', onPageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced silent cloud auto-save whenever user data changes (always-on once bound!)
  useEffect(() => {
    if (!state.cloudSync?.gistId || !state.cloudSync?.token || !state.updatedAt) return undefined;
    const timer = window.setTimeout(() => {
      runCloudSync({ silent: true });
    }, 2500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.updatedAt]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const updateSetting = (key, value) => {
    playSoftTap(state.soundEnabled);
    setState((prev) => ({ ...prev, [key]: value, updatedAt: Date.now() }));
  };

  const handleChallengePassed = (beansDelta = 10) => {
    const today = getLocalDateStr();
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      beans: (prev.beans || 0) + beansDelta,
      todayDate: today,
      todayChallenges: (prev.todayChallenges || 0) + 1,
    }));
  };

  const handleSrsReviewed = (phrase, rememberedCleanly) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      srsBank: recordSrsResult(prev.srsBank || {}, phrase, rememberedCleanly),
    }));
  };

  const handleLevelCleared = (
    levelId,
    stars,
    bonusBeans = 25,
    elapsedSeconds = 60,
    heroPhrase = null,
    rememberedCleanly = true
  ) => {
    const today = getLocalDateStr();
    let updatedSnapshotState = null;

    setState((prev) => {
      const dates = Array.isArray(prev.checkInDates) ? prev.checkInDates : [];
      const nextDates = dates.includes(today) ? dates : [...dates, today];
      const nextSrsBank = heroPhrase
        ? recordSrsResult(prev.srsBank || {}, heroPhrase, rememberedCleanly)
        : prev.srsBank || {};
      const nextState = {
        ...prev,
        updatedAt: Date.now(),
        beans: (prev.beans || 0) + bonusBeans,
        todayDate: today,
        todayLevelsCleared: (prev.todayLevelsCleared || 0) + 1,
        todayStudySeconds: (prev.todayDate === today ? prev.todayStudySeconds || 0 : 0) + elapsedSeconds,
        totalStudySeconds: (prev.totalStudySeconds || 0) + elapsedSeconds,
        checkInDates: nextDates,
        srsBank: nextSrsBank,
        levelStars: {
          ...prev.levelStars,
          [levelId]: Math.max(prev.levelStars?.[levelId] || 0, stars),
        },
      };
      updatedSnapshotState = nextState;
      return nextState;
    });

    setTimeout(() => {
      const latest = updatedSnapshotState || stateRef.current;
      if (latest.cloudSync?.gistId && latest.cloudSync?.token) {
        runCloudSync({ sourceState: latest, silent: true });
      }
    }, 80);
  };

  const handleQuizEarned = ({ mode, amountUsd }) => {
    if (!amountUsd || amountUsd <= 0) return;
    const today = getLocalDateStr();
    let updatedSnapshotState = null;

    setState((prev) => {
      const prevE = prev.earnings || {};
      const prevTodayUsd = prevE.todayDate === today ? Number(prevE.todayUsd || 0) : 0;
      const nextTips = Number(prevE.tipsUsd || 0) + (mode === 'waiter' ? amountUsd : 0);
      const nextTrade = Number(prevE.tradeUsd || 0) + (mode === 'boss' ? amountUsd : 0);
      const nextTotal = Number(prevE.totalUsd || 0) + amountUsd;
      const nextState = {
        ...prev,
        updatedAt: Date.now(),
        earnings: {
          totalUsd: Math.max(nextTotal, nextTips + nextTrade),
          tipsUsd: nextTips,
          tradeUsd: nextTrade,
          shiftsDone: Number(prevE.shiftsDone || 0) + 1,
          todayUsd: prevTodayUsd + amountUsd,
          todayDate: today,
          lastPlayedDate: today,
        },
      };
      updatedSnapshotState = nextState;
      return nextState;
    });

    showToast(
      mode === 'boss'
        ? `外贸订单利润 +$${amountUsd} 已存入钱包`
        : `服务员小费 +$${amountUsd} 已存入钱包`
    );

    setTimeout(() => {
      const latest = updatedSnapshotState || stateRef.current;
      if (latest.cloudSync?.gistId && latest.cloudSync?.token) {
        runCloudSync({ sourceState: latest, silent: true });
      }
    }, 80);
  };

  const handleToggleFavorite = (item) => {
    playSoftTap(state.soundEnabled);
    const exists = state.favorites.some((f) => f.en.toLowerCase() === item.en.toLowerCase());
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      favorites: toggleFavoriteItem(prev.favorites, item),
    }));
    showToast(exists ? '已移出收藏夹' : '已加入收藏夹');
  };

  const handleAddToReview = (item, reason) => {
    playSoftTap(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      reviewList: addOrUpdateReviewItem(prev.reviewList, item, reason),
    }));
    showToast('已加入备忘句列表');
  };

  const handleWordReplayed = (word, item) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      reviewList: addOrUpdateReviewItem(
        prev.reviewList,
        item,
        `反复听了「${word}」，旺仔顺手记下了`
      ),
    }));
    showToast(`已帮记下「${word}」到备忘句`);
  };

  const handleMarkMastered = (id) => {
    playGentleSuccess(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      beans: (prev.beans || 0) + 10,
      reviewList: prev.reviewList.map((r) =>
        r.id === id ? { ...r, mastered: true, practiceCount: (r.practiceCount || 0) + 1 } : r
      ),
    }));
    showToast('已标记顺口');
  };

  const handleDeleteReview = (id) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      reviewList: prev.reviewList.filter((r) => r.id !== id),
    }));
  };

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res && res.outcome === 'accepted') {
      showToast('已添加到桌面');
      setInstallPrompt(null);
    }
  };

  const activeReviews = useMemo(
    () => state.reviewList.filter((r) => !r.mastered),
    [state.reviewList]
  );

  const dueSrsCards = useMemo(() => getDueSrsPhrases(state.srsBank || {}, 3), [state.srsBank]);

  const playingLevel = useMemo(
    () => (playingLevelId ? getLevelById(playingLevelId) : null),
    [playingLevelId]
  );

  const quizSourceLevel = useMemo(
    () => (quizContext?.levelId ? getLevelById(quizContext.levelId) : null),
    [quizContext?.levelId]
  );

  const quizNextLevel = useMemo(
    () => (quizContext?.nextLevelId ? getLevelById(quizContext.nextLevelId) : null),
    [quizContext?.nextLevelId]
  );

  const isImmersive = Boolean(playingLevel || quizContext);
  const streak = calcCurrentStreak(state.checkInDates || []);

  return (
    <div className={`wz-shell ${isImmersive ? 'in-play' : ''}`}>
      {!isImmersive && (
        <header className="wz-topbar">
          <button
            type="button"
            className="wz-brand-btn"
            onClick={() => {
              stopSpeaking();
              setActiveTab('map');
            }}
          >
            旺仔口语
          </button>

          <div className="wz-top-pills">
            <span className="wz-top-tag mint">连签 {streak} 天</span>
            <button
              type="button"
              className={`wz-top-tag ${state.speechRate === 0.75 ? 'yellow' : ''}`}
              onClick={() => updateSetting('speechRate', state.speechRate === 0.75 ? 1.0 : 0.75)}
            >
              {state.speechRate === 0.75 ? '慢速' : '常速'}
            </button>
            <button
              type="button"
              className={`wz-top-tag ${state.assistLevel === 'nanny' ? 'sky' : ''}`}
              onClick={() =>
                updateSetting('assistLevel', state.assistLevel === 'nanny' ? 'minimal' : 'nanny')
              }
            >
              {state.assistLevel === 'nanny' ? '带提示' : '挑战'}
            </button>
          </div>
        </header>
      )}

      {toast && <div className="wz-toast">{toast}</div>}

      <main className="wz-main">
        {quizContext ? (
          <DailyQuizGame
            sourceLevel={quizSourceLevel}
            initialMode={quizContext.mode}
            nextLevel={quizNextLevel}
            state={state}
            onEarned={handleQuizEarned}
            onExit={() => {
              stopSpeaking();
              setQuizContext(null);
            }}
            onSelectNextLevel={(nextId) => {
              playSoftTap(state.soundEnabled);
              setQuizContext(null);
              setPlayingLevelId(nextId);
            }}
          />
        ) : playingLevel ? (
          <LevelPlay
            level={playingLevel}
            dueSrsCard={dueSrsCards[0] || null}
            state={state}
            onExit={() => {
              stopSpeaking();
              setPlayingLevelId(null);
            }}
            onSelectLevel={(nextId) => {
              playSoftTap(state.soundEnabled);
              setPlayingLevelId(nextId);
            }}
            onStartQuiz={(opts) => {
              playSoftTap(state.soundEnabled);
              setPlayingLevelId(null);
              setQuizContext(opts);
            }}
            onLevelCleared={handleLevelCleared}
            onSrsReviewed={handleSrsReviewed}
            onChallengePassed={handleChallengePassed}
            onToggleFavorite={handleToggleFavorite}
            onAddToReview={handleAddToReview}
            onToast={showToast}
          />
        ) : (
          <>
            {activeTab === 'map' && (
              <LevelMap
                state={state}
                dueSrsCount={dueSrsCards.length}
                activeReviewCount={activeReviews.length}
                syncingCloud={syncingCloud}
                onStartLevel={(id) => {
                  playSoftTap(state.soundEnabled);
                  setPlayingLevelId(id);
                }}
                onStartQuiz={(opts) => {
                  playSoftTap(state.soundEnabled);
                  setQuizContext(opts);
                }}
                onOpenNotebook={() => setActiveTab('notebook')}
                onUpdateProfile={(profile) =>
                  setState((prev) => ({ ...prev, profile, updatedAt: Date.now() }))
                }
                onUpdateBuddy={(buddy) => setState((prev) => ({ ...prev, buddy }))}
                onUpdateCloudSync={(cloudSync) => setState((prev) => ({ ...prev, cloudSync }))}
                onSyncCloudNow={(cfg) => runCloudSync({ overrideCfg: cfg, silent: false })}
                onToast={showToast}
              />
            )}

            {activeTab === 'notebook' && (
              <NotebookView
                state={state}
                onSrsReviewed={handleSrsReviewed}
                onMarkMastered={handleMarkMastered}
                onDeleteReview={handleDeleteReview}
                onToggleFavorite={handleToggleFavorite}
                onAddToReview={handleAddToReview}
                onWordReplayed={handleWordReplayed}
                onSentencePracticed={() => handleChallengePassed(5)}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                state={state}
                syncingCloud={syncingCloud}
                installPrompt={installPrompt}
                onInstallApp={handleInstallApp}
                onUpdateSetting={updateSetting}
                onUpdateCloudSync={(cloudSync) => setState((prev) => ({ ...prev, cloudSync }))}
                onSyncCloudNow={(cfg) => runCloudSync({ overrideCfg: cfg, silent: false })}
                onToast={showToast}
              />
            )}
          </>
        )}
      </main>

      {!isImmersive && (
        <nav className="wz-bottom-nav" aria-label="主导航">
          <button
            type="button"
            className={`wz-nav-btn ${activeTab === 'map' ? 'active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setActiveTab('map');
            }}
          >
            <Disc3 size={18} strokeWidth={2.5} />
            <span>学习</span>
          </button>

          <button
            type="button"
            className={`wz-nav-btn ${activeTab === 'notebook' ? 'active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setActiveTab('notebook');
            }}
          >
            <Library size={18} strokeWidth={2.5} />
            <span>复习本</span>
            {activeReviews.length > 0 && <span className="wz-nav-badge">{activeReviews.length}</span>}
          </button>

          <button
            type="button"
            className={`wz-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setActiveTab('settings');
            }}
          >
            <SlidersHorizontal size={18} strokeWidth={2.5} />
            <span>设置</span>
          </button>
        </nav>
      )}
    </div>
  );
}
