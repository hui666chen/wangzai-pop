import React, { useState } from 'react';
import { Share2, RefreshCw, Cloud, Link2, Check, Edit3, X, Smartphone } from 'lucide-react';
import {
  buildMySnapshot,
  buildWeChatShareLink,
  buildCloudInviteLink,
  formatStudyDuration,
} from '../utils/buddySync';

const PLAYER_TAGS = ['P1', 'A', 'V', 'K', 'M', 'Z'];

export default function BuddySpace({
  state,
  syncingCloud = false,
  onUpdateProfile,
  onUpdateCloudSync,
  onSyncCloudNow,
  onToast,
}) {
  const [editingMe, setEditingMe] = useState(false);
  const [showCloudModal, setShowCloudModal] = useState(false);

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
    const text = `【旺仔口语】${me.name} 今日已学 ${formatStudyDuration(me.todaySeconds)}（${me.checkedToday ? '已打卡' : '待打卡'}，连签 ${me.streak} 天）。点链接同步我的进度：${link}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast('已复制进度链接，直接发微信给搭子');
    } catch {
      window.prompt('复制发给微信搭子：', text);
    }
  };

  const handleCopyBindLink = async (targetSeat, label) => {
    if (!gistId.trim() || !token.trim()) {
      if (onToast) onToast('请先填入你的 Gist ID 和 Token');
      return;
    }
    const inviteUrl = buildCloudInviteLink({
      gistId: gistId.trim(),
      token: token.trim(),
      friendSeat: targetSeat,
    });
    const text =
      targetSeat === seat
        ? `【旺仔口语 · 同步到我的另一台设备】在手机或电脑点开即可自动同步全部打卡和学习进度：${inviteUrl}`
        : `【旺仔口语 · 双人自动同步】点一下这个链接就能自动绑定好友席位（不用注册 GitHub）：${inviteUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast(`已复制「${label}」一键绑定链接`);
    } catch {
      window.prompt('复制链接：', text);
    }
  };

  const handleSaveProfile = () => {
    onUpdateProfile({
      name: nameInput.trim() || '我',
      avatar: avatarInput || 'P1',
      cheerNote: noteInput.trim() || '两分钟搞定今天份',
    });
    setEditingMe(false);
    if (onToast) onToast('名片已更新');
  };

  const handleSaveCloud = async () => {
    const clean = { gistId: gistId.trim(), token: token.trim(), seat };
    onUpdateCloudSync(clean);
    setShowCloudModal(false);
    if (clean.gistId && clean.token && onSyncCloudNow) {
      await onSyncCloudNow(clean);
    }
  };

  return (
    <section className="neo-card buddy-hud">
      <div className="buddy-hud-top">
        <div className="hud-title-row">
          <span className="mono-tag yellow">双人打卡</span>
          <span className="hud-sub">{hasCloud ? '云同步已开启' : '仅限 1 位好友'}</span>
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
            onClick={() =>
              hasCloud && onSyncCloudNow ? onSyncCloudNow() : setShowCloudModal((v) => !v)
            }
            title={hasCloud ? '立即云同步自己的账号和好友打卡' : '配置手机/电脑和好友云同步'}
          >
            {syncingCloud ? (
              <RefreshCw size={13} strokeWidth={2.5} className="spin" />
            ) : (
              <Cloud size={13} strokeWidth={2.5} />
            )}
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

      {/* P1 vs P2 Dual Slots */}
      <div className="arcade-seats">
        <div className={`arcade-seat p1 ${me.checkedToday ? 'ok' : ''}`}>
          <div className="seat-head">
            <span className="seat-badge p1">{me.avatar && me.avatar.length <= 3 ? me.avatar : 'P1'}</span>
            <span className="seat-name">{me.name}</span>
            <span className={`seat-dot ${me.checkedToday ? 'on-coral' : ''}`} />
          </div>
          <div className="seat-stats">
            <span className="mono-val">{formatStudyDuration(me.todaySeconds)}</span>
            <span className="seat-state">{me.checkedToday ? '已打卡' : '未打卡'}</span>
          </div>
          <div className="seat-foot">
            连胜 {me.streak} 天 · 累计 {formatStudyDuration(me.totalSeconds)}
          </div>
        </div>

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
                <span className="seat-state">{buddy.checkedToday ? '已打卡' : '未打卡'}</span>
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
              <button type="button" className="neo-btn tiny-btn" onClick={handleCopyWeChatLink}>
                发微信拉搭子入座
              </button>
            </div>
          )}
        </div>
      </div>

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
            <span className="drawer-label">代号</span>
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
            <span className="drawer-label">签语</span>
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
              <Check size={14} strokeWidth={2.6} /> 保存
            </button>
          </div>
        </div>
      )}

      {showCloudModal && (
        <div className="hud-drawer">
          <div className="drawer-head">
            <span className="mono-tag mint">多设备 + 好友自动云同步</span>
            <button type="button" className="icon-x-mini" onClick={() => setShowCloudModal(false)}>
              <X size={14} strokeWidth={2.5} />
            </button>
          </div>
          <p className="drawer-hint">
            填一次 Gist ID 和只勾 gist 权限的 Token，即可同时实现：<strong>自己手机/电脑自动同步完整进度</strong> + <strong>好友免注册互看打卡</strong>。
          </p>
          <div className="drawer-row">
            <span className="drawer-label">Gist ID</span>
            <input
              type="text"
              className="neo-input mono"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
            />
          </div>
          <div className="drawer-row">
            <span className="drawer-label">GitHub Token（仅勾选 gist 权限）</span>
            <input
              type="password"
              className="neo-input mono"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_..."
            />
          </div>
          <div className="drawer-row">
            <span className="drawer-label">当前设备席位</span>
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
                席位 B（好友）
              </button>
            </div>
          </div>
          <div className="sync-link-row">
            <button
              type="button"
              className="neo-btn sky"
              onClick={() => handleCopyBindLink(seat, '同步到我的手机/电脑')}
            >
              <Smartphone size={14} strokeWidth={2.5} /> 复制到我的另一台设备
            </button>
            <button
              type="button"
              className="neo-btn yellow"
              onClick={() => handleCopyBindLink(seat === 'A' ? 'B' : 'A', '好友绑定')}
            >
              <Link2 size={14} strokeWidth={2.5} /> 复制给好友（免账号）
            </button>
          </div>
          <div className="drawer-actions">
            <button type="button" className="neo-btn ink" onClick={handleSaveCloud}>
              保存并立即同步
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
