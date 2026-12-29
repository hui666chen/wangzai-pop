import React, { useState } from 'react';
import { Share2, RefreshCw, Cloud, Link2, Check, Edit3, X } from 'lucide-react';
import {
  buildMySnapshot,
  buildWeChatShareLink,
  buildCloudInviteLink,
  formatStudyDuration,
  syncWithPrivateGist,
} from '../utils/buddySync';

const PLAYER_TAGS = ['P1', 'A', 'V', 'K', 'M', 'Z'];

export default function BuddySpace({
  state,
  onUpdateProfile,
  onUpdateBuddy,
  onUpdateCloudSync,
  onToast,
}) {
  const [editingMe, setEditingMe] = useState(false);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [nameInput, setNameInput] = useState(state.profile?.name || '我');
  const [avatarInput, setAvatarInput] = useState(state.profile?.avatar || 'P1');
  const [noteInput, setNoteInput] = useState(state.profile?.cheerNote || '两分钟搞定今天份');

  const [gistId, setGistId] = useState(state.cloudSync?.gistId || '54af096ac3fd8da75da41edea01001df');
  const [token, setToken] = useState(state.cloudSync?.token || '');
  const [seat, setSeat] = useState(state.cloudSync?.seat || 'A');

  const me = buildMySnapshot(state);
  const buddy = state.buddy;
  const hasCloud = Boolean(state.cloudSync?.gistId && state.cloudSync?.token);

  const handleCopyWeChatLink = async () => {
    const link = buildWeChatShareLink(me);
    const text = `[WANGZAI POP] ${me.name} 今日已学 ${formatStudyDuration(me.todaySeconds)}（${me.checkedToday ? '已打卡' : '待打卡'}，连胜 ${me.streak} 天）。点链接同步我的进度：${link}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast('已复制进度链接，直接发微信给搭子');
    } catch {
      window.prompt('复制发给微信搭子：', text);
    }
  };

  const handleCopyCloudInvite = async () => {
    if (!gistId.trim() || !token.trim()) {
      if (onToast) onToast('请先填入你的 Gist ID 和 Token');
      return;
    }
    const friendSeat = seat === 'A' ? 'B' : 'A';
    const inviteUrl = buildCloudInviteLink({
      gistId: gistId.trim(),
      token: token.trim(),
      friendSeat,
    });
    const text = `[WANGZAI POP 双人自动同步] 点一下这个链接就自动绑定 P2 席位（不用注册 GitHub）：${inviteUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast('已复制 P2 一键绑定链接，发微信给对方点一下就行');
    } catch {
      window.prompt('发给搭子的一键绑定链接：', text);
    }
  };

  const handleSaveProfile = () => {
    onUpdateProfile({
      name: nameInput.trim() || '我',
      avatar: avatarInput || 'P1',
      cheerNote: noteInput.trim() || '两分钟搞定今天份',
    });
    setEditingMe(false);
    if (onToast) onToast('玩家名片已更新');
  };

  const handleSyncNow = async (overrideCfg = null) => {
    const cfg = overrideCfg || state.cloudSync;
    if (!cfg?.gistId || !cfg?.token) {
      setShowCloudModal(true);
      return;
    }
    setSyncing(true);
    const res = await syncWithPrivateGist({
      gistId: cfg.gistId,
      token: cfg.token,
      seat: cfg.seat || 'A',
      mySnapshot: me,
    });
    setSyncing(false);
    if (res.ok) {
      if (res.buddy) onUpdateBuddy(res.buddy);
      if (onToast) onToast(res.buddy ? `已同步 ${res.buddy.name} 的最新打卡状态` : '已上传你的进度，等待 P2 搭子打卡');
    } else if (onToast) {
      onToast(`同步失败：${res.error || '请检查网络或 Token'}`);
    }
  };

  const handleSaveCloud = async () => {
    const clean = { gistId: gistId.trim(), token: token.trim(), seat };
    onUpdateCloudSync(clean);
    setShowCloudModal(false);
    if (clean.gistId && clean.token) {
      await handleSyncNow(clean);
    }
  };

  return (
    <section className="neo-card buddy-hud">
      <div className="buddy-hud-top">
        <div className="hud-title-row">
          <span className="mono-tag yellow">2P ARCADE</span>
          <span className="hud-sub">仅限 1 位搭子席位</span>
        </div>
        <div className="hud-actions">
          <button
            type="button"
            className="neo-mini-btn"
            onClick={() => setEditingMe((v) => !v)}
            title="编辑我的名片"
          >
            <Edit3 size={13} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            className={`neo-mini-btn ${hasCloud ? 'mint' : ''}`}
            onClick={() => (hasCloud ? handleSyncNow() : setShowCloudModal((v) => !v))}
            title={hasCloud ? '立即同步云端' : '配置双人自动同步'}
          >
            {syncing ? <RefreshCw size={13} strokeWidth={2.5} className="spin" /> : <Cloud size={13} strokeWidth={2.5} />}
          </button>
          <button
            type="button"
            className="neo-mini-btn"
            onClick={handleCopyWeChatLink}
            title="发微信同步进度"
          >
            <Share2 size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* P1 vs P2 Dual Arcade Slots */}
      <div className="arcade-seats">
        {/* P1: ME */}
        <div className={`arcade-seat p1 ${me.checkedToday ? 'ok' : ''}`}>
          <div className="seat-head">
            <span className="seat-badge p1">{me.avatar && me.avatar.length <= 3 ? me.avatar : 'P1'}</span>
            <span className="seat-name">{me.name}</span>
            <span className={`seat-dot ${me.checkedToday ? 'on-coral' : ''}`} />
          </div>
          <div className="seat-stats">
            <span className="mono-val">{formatStudyDuration(me.todaySeconds)}</span>
            <span className="seat-state">{me.checkedToday ? 'OK' : '待打卡'}</span>
          </div>
          <div className="seat-foot">
            连胜 {me.streak} 天 · 累计 {formatStudyDuration(me.totalSeconds)}
          </div>
        </div>

        {/* P2: EXCLUSIVE SINGLE FRIEND */}
        <div className={`arcade-seat p2 ${buddy?.checkedToday ? 'ok' : ''}`}>
          {buddy ? (
            <>
              <div className="seat-head">
                <span className="seat-badge p2">P2</span>
                <span className="seat-name">{buddy.name}</span>
                <span className={`seat-dot ${buddy.checkedToday ? 'on-mint' : ''}`} />
              </div>
              <div className="seat-stats">
                <span className="mono-val">{formatStudyDuration(buddy.todaySeconds || 0)}</span>
                <span className="seat-state">{buddy.checkedToday ? 'OK' : '待打卡'}</span>
              </div>
              <div className="seat-foot">
                连胜 {buddy.streak || 0} 天 · 累计 {formatStudyDuration(buddy.totalSeconds || 0)}
              </div>
            </>
          ) : (
            <div className="seat-empty">
              <div className="seat-head">
                <span className="seat-badge empty">P2</span>
                <span className="seat-name">虚位以待</span>
              </div>
              <button
                type="button"
                className="neo-btn tiny-btn"
                onClick={handleCopyWeChatLink}
              >
                发微信拉搭子入座
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline Profile Editor */}
      {editingMe && (
        <div className="hud-drawer">
          <div className="drawer-row">
            <span className="drawer-label">我的昵称</span>
            <input
              type="text"
              className="neo-input"
              value={nameInput}
              maxLength={10}
              onChange={(e) => setNameInput(e.target.value)}
            />
          </div>
          <div className="drawer-row">
            <span className="drawer-label">玩家代号</span>
            <div className="tag-pick-row">
              {PLAYER_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`neo-chip ${avatarInput === t ? 'active' : ''}`}
                  onClick={() => setAvatarInput(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="drawer-row">
            <span className="drawer-label">今日签语</span>
            <input
              type="text"
              className="neo-input"
              value={noteInput}
              maxLength={24}
              onChange={(e) => setNoteInput(e.target.value)}
            />
          </div>
          <div className="drawer-actions">
            <button type="button" className="neo-btn" onClick={() => setEditingMe(false)}>
              取消
            </button>
            <button type="button" className="neo-btn mint" onClick={handleSaveProfile}>
              <Check size={14} strokeWidth={2.6} /> 保存名片
            </button>
          </div>
        </div>
      )}

      {/* Optional Private GitHub Gist Real-Time Sync Drawer */}
      {showCloudModal && (
        <div className="hud-drawer">
          <div className="drawer-head">
            <span className="mono-tag mint">CLOUD AUTO SYNC</span>
            <button type="button" className="icon-x-mini" onClick={() => setShowCloudModal(false)}>
              <X size={14} strokeWidth={2.5} />
            </button>
          </div>
          <p className="drawer-hint">
            填一次你的私密 Gist ID 和只勾 gist 权限的 Token，然后点下方「复制 P2 一键绑定链接」发给搭子，对方无需 GitHub 账号也能自动互看打卡。
          </p>
          <div className="drawer-row">
            <span className="drawer-label">Gist ID</span>
            <input
              type="text"
              className="neo-input mono"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="54af096ac3fd8da75da41edea01001df"
            />
          </div>
          <div className="drawer-row">
            <span className="drawer-label">Token</span>
            <input
              type="password"
              className="neo-input mono"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_...（仅勾选 gist 权限）"
            />
          </div>
          <div className="drawer-row">
            <span className="drawer-label">我的席位</span>
            <div className="tag-pick-row">
              <button
                type="button"
                className={`neo-chip ${seat === 'A' ? 'active' : ''}`}
                onClick={() => setSeat('A')}
              >
                席位 A（我）
              </button>
              <button
                type="button"
                className={`neo-chip ${seat === 'B' ? 'active' : ''}`}
                onClick={() => setSeat('B')}
              >
                席位 B（搭子）
              </button>
            </div>
          </div>
          <div className="drawer-actions">
            <button type="button" className="neo-btn yellow" onClick={handleCopyCloudInvite}>
              <Link2 size={14} strokeWidth={2.5} /> 复制 P2 一键绑定链接
            </button>
            <button type="button" className="neo-btn ink" onClick={handleSaveCloud}>
              保存并同步
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
