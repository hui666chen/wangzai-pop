import React, { useState } from 'react';
import {
  Download,
  Volume2,
  RotateCcw,
  Smartphone,
  Check,
  Cloud,
  RefreshCw,
  Link2,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { speakText } from '../utils/speech';
import { buildCloudInviteLink } from '../utils/buddySync';

export default function SettingsView({
  state,
  syncingCloud = false,
  installPrompt,
  onInstallApp,
  onUpdateSetting,
  onUpdateCloudSync,
  onSyncCloudNow,
  onToast,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const [gistId, setGistId] = useState(state.cloudSync?.gistId || '54af096ac3fd8da75da41edea01001df');
  const [token, setToken] = useState(state.cloudSync?.token || '');
  const [seat, setSeat] = useState(state.cloudSync?.seat || 'A');
  const hasCloud = Boolean(state.cloudSync?.gistId && state.cloudSync?.token);
  const [editingCloud, setEditingCloud] = useState(!hasCloud);

  const handleEnableCloud = async () => {
    const clean = { gistId: gistId.trim(), token: token.trim(), seat };
    if (!clean.gistId || !clean.token) {
      if (onToast) onToast('请先填入 Token');
      return;
    }
    onUpdateCloudSync(clean);
    if (onSyncCloudNow) {
      const res = await onSyncCloudNow(clean);
      if (res?.ok) setEditingCloud(false);
    }
  };

  const handleCopyDeviceLink = async (targetSeat, label) => {
    const cleanId = (state.cloudSync?.gistId || gistId || '').trim();
    const cleanToken = (state.cloudSync?.token || token || '').trim();
    if (!cleanId || !cleanToken) {
      if (onToast) onToast('请先开启自动存档');
      return;
    }
    const url = buildCloudInviteLink({ gistId: cleanId, token: cleanToken, friendSeat: targetSeat });
    const mySeat = state.cloudSync?.seat || seat;
    const text =
      targetSeat === mySeat
        ? `【旺仔口语 · 同步到我的另一台设备】点开链接即自动同步全部打卡和学习进度：${url}`
        : `【旺仔口语 · 邀请一起打卡】点开链接直接加入，不用注册账号：${url}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast(`已复制「${label}」链接，发微信点开就行`);
    } catch {
      window.prompt('复制下面链接发到微信：', text);
    }
  };

  const lastSyncStr = state.lastCloudSyncAt
    ? new Date(state.lastCloudSyncAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className="wz-stack">
      {/* 1. Single Clean Always-On Cloud Auto-Save Card */}
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#A5F3C4' }}>
          <span className="tape-code">云端自动存档</span>
          <span className="tape-stage-label">
            {hasCloud ? (lastSyncStr ? `自动同步中 · ${lastSyncStr}` : '已开启') : '未绑定'}
          </span>
        </div>

        <div className="vault-head-body wz-stack">
          {hasCloud && !editingCloud ? (
            <>
              <div className="between-row">
                <div className="setting-sub" style={{ marginTop: 0 }}>
                  自动存档一直开着，学完每课都会自动同步到你的所有设备（当前：{seat === 'A' ? '我' : '好友'}）。
                </div>
                <button
                  type="button"
                  className="neo-mini-btn mint"
                  onClick={() => onSyncCloudNow && onSyncCloudNow()}
                  disabled={syncingCloud}
                  title="立即同步一次"
                >
                  <RefreshCw size={13} strokeWidth={2.5} className={syncingCloud ? 'spin' : ''} />
                </button>
              </div>

              <div className="sync-link-row">
                <button
                  type="button"
                  className="neo-btn sky"
                  onClick={() => handleCopyDeviceLink(state.cloudSync?.seat || 'A', '同步到我的手机')}
                >
                  <Smartphone size={14} strokeWidth={2.5} /> 同步到我的手机
                </button>
                <button
                  type="button"
                  className="neo-btn yellow"
                  onClick={() =>
                    handleCopyDeviceLink(
                      (state.cloudSync?.seat || 'A') === 'A' ? 'B' : 'A',
                      '发给 1 位好友'
                    )
                  }
                >
                  <Link2 size={14} strokeWidth={2.5} /> 发给 1 位好友
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="text-switch-btn"
                  onClick={() => setEditingCloud(true)}
                >
                  <Sliders size={12} strokeWidth={2.5} /> 修改绑定配置
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="between-row">
                <span className="setting-sub" style={{ marginTop: 0 }}>
                  填一次 Token 开启后就一直自动存档，手机和电脑无缝同步，不用手动备份。
                </span>
                <a
                  href="https://github.com/settings/tokens/new?description=Wangzai-Sync&scopes=gist"
                  target="_blank"
                  rel="noreferrer"
                  className="neo-mini-btn text-btn yellow"
                  style={{ textDecoration: 'none', flexShrink: 0 }}
                >
                  <span>去生成 Token</span>
                  <ExternalLink size={12} strokeWidth={2.5} />
                </a>
              </div>

              <div className="drawer-row">
                <span className="drawer-label">GitHub Token（点右上角按钮，只勾 gist，滚到底点绿键复制）</span>
                <input
                  type="password"
                  className="neo-input mono"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="粘贴 ghp_... 开头的 Token"
                />
              </div>

              <div className="drawer-row">
                <span className="drawer-label">专属云盘 ID（已自动填好，不用改）</span>
                <input
                  type="text"
                  className="neo-input mono"
                  value={gistId}
                  onChange={(e) => setGistId(e.target.value)}
                />
              </div>

              <div className="drawer-row">
                <span className="drawer-label">当前设备是谁在用</span>
                <div className="tag-pick-row">
                  <button
                    type="button"
                    className={`neo-chip ${seat === 'A' ? 'active' : ''}`}
                    onClick={() => setSeat('A')}
                  >
                    我（席位 A）
                  </button>
                  <button
                    type="button"
                    className={`neo-chip ${seat === 'B' ? 'active' : ''}`}
                    onClick={() => setSeat('B')}
                  >
                    好友（席位 B）
                  </button>
                </div>
              </div>

              <div className="sync-link-row">
                {hasCloud && (
                  <button type="button" className="neo-btn" onClick={() => setEditingCloud(false)}>
                    取消
                  </button>
                )}
                <button
                  type="button"
                  className="neo-btn ink"
                  onClick={handleEnableCloud}
                  disabled={syncingCloud}
                >
                  {syncingCloud ? (
                    <RefreshCw size={14} strokeWidth={2.5} className="spin" />
                  ) : (
                    <Cloud size={14} strokeWidth={2.5} />
                  )}
                  <span>开启自动存档</span>
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 2. Audio & Learning Preferences */}
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#C7D2FE' }}>
          <span className="tape-code">设置</span>
          <span className="tape-stage-label">旺仔口语</span>
        </div>

        <div className="vault-head-body wz-stack">
          <div className="setting-row">
            <div>
              <div className="setting-title">原声语速</div>
              <div className="setting-sub">全站 1,201 条外教录音，慢速不变调</div>
            </div>
            <div className="hud-actions">
              <button
                type="button"
                className={`neo-chip ${state.speechRate === 0.75 ? 'active' : ''}`}
                onClick={() => onUpdateSetting('speechRate', 0.75)}
              >
                慢速
              </button>
              <button
                type="button"
                className={`neo-chip ${state.speechRate === 1.0 ? 'active' : ''}`}
                onClick={() => onUpdateSetting('speechRate', 1.0)}
              >
                常速
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">对话提示模式</div>
              <div className="setting-sub">挑战模式默认折叠参考回复，更像真实对话</div>
            </div>
            <div className="hud-actions">
              <button
                type="button"
                className={`neo-chip ${state.assistLevel === 'nanny' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('assistLevel', 'nanny')}
              >
                带提示
              </button>
              <button
                type="button"
                className={`neo-chip ${state.assistLevel === 'minimal' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('assistLevel', 'minimal')}
              >
                挑战
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">按键音效</div>
              <div className="setting-sub">拼词和通关时的提示音</div>
            </div>
            <button
              type="button"
              className={`neo-chip ${state.soundEnabled ? 'active' : ''}`}
              onClick={() => onUpdateSetting('soundEnabled', !state.soundEnabled)}
            >
              {state.soundEnabled ? '已开启' : '已静音'}
            </button>
          </div>

          <button
            type="button"
            className="neo-btn yellow"
            onClick={() =>
              speakText("Hi there! Take your time, you're doing great.", {
                rate: state.speechRate,
              })
            }
          >
            <Volume2 size={15} strokeWidth={2.5} /> 试听外教原声
          </button>
        </div>
      </section>

      {/* 3. Install on Phone */}
      <section className="neo-card vault-item">
        <div className="between-row">
          <span className="mono-tag mint">添加到手机桌面</span>
          <Smartphone size={16} strokeWidth={2.5} />
        </div>
        <div className="setting-sub" style={{ lineHeight: 1.6 }}>
          <strong>iPhone (Safari)</strong>：点底部分享按钮 → 添加到主屏幕。<br />
          <strong>Android (Chrome / Edge)</strong>：点右上角菜单 → 安装应用 / 添加到主屏幕。
        </div>
        {installPrompt && (
          <button type="button" className="neo-btn mint" onClick={onInstallApp}>
            <Download size={15} strokeWidth={2.5} /> 一键安装到桌面
          </button>
        )}
      </section>

      {/* 4. Reset Progress */}
      <section className="neo-card vault-item">
        <div className="between-row">
          <div>
            <div className="setting-title">重置本机进度</div>
            <div className="setting-sub">仅清空当前设备本地记录</div>
          </div>
          {!confirmReset ? (
            <button type="button" className="neo-btn" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} strokeWidth={2.5} /> 重置进度
            </button>
          ) : (
            <div className="hud-actions">
              <button type="button" className="neo-btn" onClick={() => setConfirmReset(false)}>
                取消
              </button>
              <button
                type="button"
                className="neo-btn coral"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                <Check size={14} strokeWidth={2.6} /> 确认清空
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
