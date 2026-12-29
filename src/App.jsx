import React, { useState, useEffect, useMemo } from 'react';
import {
  Disc3,
  Library,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import { getLevelById } from './utils/levelBuilder';
import {
  DEFAULT_STATE,
  loadState,
  saveState,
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
import { getDueSrsPhrases, recordSrsResult } from './utils/srsEngine';
import { stopSpeaking } from './utils/speech';
import { playGentleSuccess, playSoftTap } from './utils/chime';
import LevelMap from './components/LevelMap';
import LevelPlay from './components/LevelPlay';
import NotebookView from './components/NotebookView';
import FreeChatView from './components/FreeChatView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('map');
  const [playingLevelId, setPlayingLevelId] = useState(null);
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, playingLevelId]);

  // Auto-import buddy status (#buddy=...) OR one-tap auto-sync room invite (#sync=...)
  useEffect(() => {
    const cloudInvite = readCloudInviteFromUrlHash();
    if (cloudInvite) {
      setState((prev) => {
        const next = { ...prev, cloudSync: cloudInvite };
        syncWithPrivateGist({
          gistId: cloudInvite.gistId,
          token: cloudInvite.token,
          seat: cloudInvite.seat,
          mySnapshot: buildMySnapshot(next),
        }).then((res) => {
          if (res.ok && res.buddy) {
            setState((curr) => ({ ...curr, buddy: res.buddy }));
          }
        });
        return next;
      });
      setToast(`已自动绑定双人实时同步（席位 ${cloudInvite.seat}）`);
      window.setTimeout(() => setToast(''), 3600);
      return;
    }

    const incoming = readBuddyFromUrlHash();
    if (incoming) {
      setState((prev) => ({ ...prev, buddy: incoming }));
      setToast(`已同步「${incoming.name}」的今日打卡和学习时长`);
      window.setTimeout(() => setToast(''), 3200);
    }
  }, []);

  useEffect(() => {
    if (state.cloudSync?.gistId && state.cloudSync?.token) {
      syncWithPrivateGist({
        gistId: state.cloudSync.gistId,
        token: state.cloudSync.token,
        seat: state.cloudSync.seat,
        mySnapshot: buildMySnapshot(state),
      }).then((res) => {
        if (res.ok && res.buddy) {
          setState((prev) => ({ ...prev, buddy: res.buddy }));
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__wzToastTimer);
    window.__wzToastTimer = window.setTimeout(() => setToast(''), 2800);
  };

  const updateSetting = (key, value) => {
    playSoftTap(state.soundEnabled);
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleChallengePassed = (beansDelta = 10) => {
    const today = getLocalDateStr();
    setState((prev) => ({
      ...prev,
      beans: (prev.beans || 0) + beansDelta,
      todayDate: today,
      todayChallenges: (prev.todayChallenges || 0) + 1,
    }));
  };

  const handleSrsReviewed = (phrase, rememberedCleanly) => {
    setState((prev) => ({
      ...prev,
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
    setState((prev) => {
      const dates = Array.isArray(prev.checkInDates) ? prev.checkInDates : [];
      const nextDates = dates.includes(today) ? dates : [...dates, today];
      const nextSrsBank = heroPhrase
        ? recordSrsResult(prev.srsBank || {}, heroPhrase, rememberedCleanly)
        : prev.srsBank || {};
      const nextState = {
        ...prev,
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

      if (nextState.cloudSync?.gistId && nextState.cloudSync?.token) {
        syncWithPrivateGist({
          gistId: nextState.cloudSync.gistId,
          token: nextState.cloudSync.token,
          seat: nextState.cloudSync.seat,
          mySnapshot: buildMySnapshot(nextState),
        }).then((res) => {
          if (res.ok && res.buddy) {
            setState((curr) => ({ ...curr, buddy: res.buddy }));
          }
        });
      }
      return nextState;
    });
  };

  const handleToggleFavorite = (item) => {
    playSoftTap(state.soundEnabled);
    const exists = state.favorites.some((f) => f.en.toLowerCase() === item.en.toLowerCase());
    setState((prev) => ({
      ...prev,
      favorites: toggleFavoriteItem(prev.favorites, item),
    }));
    showToast(exists ? '已移出收藏夹' : '已存入卡带收藏夹');
  };

  const handleAddToReview = (item, reason) => {
    playSoftTap(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      reviewList: addOrUpdateReviewItem(prev.reviewList, item, reason),
    }));
    showToast('已加入备忘句列表');
  };

  const handleWordReplayed = (word, item) => {
    setState((prev) => ({
      ...prev,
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
      beans: (prev.beans || 0) + 10,
      reviewList: prev.reviewList.map((r) =>
        r.id === id ? { ...r, mastered: true, practiceCount: (r.practiceCount || 0) + 1 } : r
      ),
    }));
    showToast('已标记顺口 +10 XP');
  };

  const handleDeleteReview = (id) => {
    setState((prev) => ({
      ...prev,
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

  const streak = calcCurrentStreak(state.checkInDates || []);

  return (
    <div className={`wz-shell ${playingLevel ? 'in-play' : ''}`}>
      {!playingLevel && (
        <header className="wz-topbar">
          <button
            type="button"
            className="wz-brand-btn"
            onClick={() => {
              stopSpeaking();
              setActiveTab('map');
            }}
          >
            WANGZAI
          </button>

          <div className="wz-top-pills">
            <span className="wz-top-tag mint">
              DAY {String(streak).padStart(2, '0')}
            </span>
            <button
              type="button"
              className={`wz-top-tag ${state.speechRate === 0.75 ? 'yellow' : ''}`}
              onClick={() => updateSetting('speechRate', state.speechRate === 0.75 ? 1.0 : 0.75)}
            >
              {state.speechRate === 0.75 ? '0.8X' : '1.0X'}
            </button>
            <button
              type="button"
              className={`wz-top-tag ${state.assistLevel === 'nanny' ? 'sky' : ''}`}
              onClick={() =>
                updateSetting('assistLevel', state.assistLevel === 'nanny' ? 'minimal' : 'nanny')
              }
            >
              {state.assistLevel === 'nanny' ? '辅助' : '挑战'}
            </button>
          </div>
        </header>
      )}

      {toast && <div className="wz-toast">{toast}</div>}

      <main className="wz-main">
        {playingLevel ? (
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
                onStartLevel={(id) => {
                  playSoftTap(state.soundEnabled);
                  setPlayingLevelId(id);
                }}
                onOpenNotebook={() => setActiveTab('notebook')}
                onUpdateProfile={(profile) => setState((prev) => ({ ...prev, profile }))}
                onUpdateBuddy={(buddy) => setState((prev) => ({ ...prev, buddy }))}
                onUpdateCloudSync={(cloudSync) => setState((prev) => ({ ...prev, cloudSync }))}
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

            {activeTab === 'chat' && (
              <FreeChatView
                state={state}
                onUpdateAiConfig={(cfg) => updateSetting('aiConfig', cfg)}
                onAddToReview={handleAddToReview}
                onSentencePracticed={() => handleChallengePassed(5)}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                state={state}
                installPrompt={installPrompt}
                onInstallApp={handleInstallApp}
                onUpdateSetting={updateSetting}
                onResetProgress={() => {
                  setState({ ...DEFAULT_STATE });
                  showToast('已恢复初始状态');
                }}
              />
            )}
          </>
        )}
      </main>

      {!playingLevel && (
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
            <span>PLAY</span>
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
            <span>TAPES</span>
            {activeReviews.length > 0 && <span className="wz-nav-badge">{activeReviews.length}</span>}
          </button>

          <button
            type="button"
            className={`wz-nav-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setActiveTab('chat');
            }}
          >
            <MessageSquare size={18} strokeWidth={2.5} />
            <span>CHAT</span>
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
            <span>SET</span>
          </button>
        </nav>
      )}
    </div>
  );
}
