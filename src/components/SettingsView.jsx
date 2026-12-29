import React, { useState } from 'react';
import {
  Download,
  Volume2,
  RotateCcw,
  Smartphone,
  Check,
  Cloud,
  RefreshCw,
  Copy,
  Upload,
  Link2,
  ExternalLink,
} from 'lucide-react';
import { speakText } from '../utils/speech';
import { encodeBackupCode } from '../utils/accountSync';
import { buildCloudInviteLink } from '../utils/buddySync';

export default function SettingsView({
  state,
  syncingCloud = false,
  installPrompt,
  onInstallApp,
  onUpdateSetting,
  onUpdateCloudSync,
  onSyncCloudNow,
  onImportBackup,
  onToast,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  // Cloud Auto-Sync (Private GitHub Gist)
  const [gistId, setGistId] = useState(state.cloudSync?.gistId || '54af096ac3fd8da75da41edea01001df');
  const [token, setToken] = useState(state.cloudSync?.token || '');
  const [seat, setSeat] = useState(state.cloudSync?.seat || 'A');
  const hasCloud = Boolean(state.cloudSync?.gistId && state.cloudSync?.token);

  // Zero-Config Portable Backup Code (WZ1:...)
  const [importInput, setImportInput] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  const handleSaveCloud = async () => {
    const clean = { gistId: gistId.trim(), token: token.trim(), seat };
    onUpdateCloudSync(clean);
    if (clean.gistId && clean.token && onSyncCloudNow) {
      await onSyncCloudNow(clean);
    } else if (onToast) {
      onToast('请填完整 Gist ID 和 Token 再同步');
    }
  };

  const handleCopyDeviceLink = async (targetSeat, label) => {
    const cleanId = (gistId || state.cloudSync?.gistId || '').trim();
    const cleanToken = (token || state.cloudSync?.token || '').trim();
    if (!cleanId || !cleanToken) {
      if (onToast) onToast('请先填入 Token 并保存');
      return;
    }
    const url = buildCloudInviteLink({ gistId: cleanId, token: cleanToken, friendSeat: targetSeat });
    const text =
      targetSeat === seat
        ? `【旺仔口语 · 同步到我的另一台设备】点开链接自动恢复全部打卡、课程和复习本：${url}`
        : `【旺仔口语 · 好友自动同步】点一下自动绑定好友席位（不用注册 GitHub）：${url}`;
    try {
      await navigator.clipboard.writeText(text);
      if (onToast) onToast(`已复制「${label}」一键链接，发到微信点开即可`);
    } catch {
      window.prompt('复制下面链接发到微信：', text);
    }
  };

  const handleCopyBackupCode = async () => {
    const code = encodeBackupCode(state);
    try {
      await navigator.clipboard.writeText(code);
      if (onToast) onToast('已复制完整存档码，发给微信文件传输助手就能随时恢复');
    } catch {
      window.prompt('复制你的完整存档码：', code);
    }
  };

  const handleDoImport = () => {
    if (!importInput.trim()) return;
    const ok = onImportBackup && onImportBackup(importInput);
    if (ok) {
      setImportInput('');
      setShowImportBox(false);
    }
  };

  const lastSyncStr = state.lastCloudSyncAt
    ? new Date(state.lastCloudSyncAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className="wz-stack">
      {/* 1. Full Account Sync (Multi-Device Cloud + Zero-Config Backup Code) */}
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#A5F3C4' }}>
          <span className="tape-code">账号数据同步</span>
          <span className="tape-stage-label">
            {hasCloud ? (lastSyncStr ? `已同步 ${lastSyncStr}` : '云同步已开') : '手机 & 电脑互通'}
          </span>
        </div>

        <div className="vault-head-body wz-stack">
          {/* Mode A: Zero-Config Portable Backup Code */}
          <div className="sync-subcard">
            <div className="between-row">
              <span className="mono-tag yellow">方式 1 · 一键存档码（免配置）</span>
            </div>
            <div className="setting-sub">
              不配任何账号也能用：复制存档码发给微信文件传输助手，在另一台设备粘贴即可合并全部打卡、已学课程和复习本。
            </div>
            <div className="sync-link-row">
              <button type="button" className="neo-btn yellow" onClick={handleCopyBackupCode}>
                <Copy size={14} strokeWidth={2.5} /> 复制我的存档码
              </button>
              <button
                type="button"
                className="neo-btn"
                onClick={() => setShowImportBox((v) => !v)}
              >
                <Upload size={14} strokeWidth={2.5} /> {showImportBox ? '收起输入框' : '粘贴恢复存档'}
              </button>
            </div>

            {showImportBox && (
              <div className="wz-stack" style={{ gap: 8, marginTop: 4 }}>
                <textarea
                  className="neo-input mono"
                  rows={3}
                  value={importInput}
                  onChange={(e) => setImportInput(e.target.value)}
                  placeholder="把 WZ1:... 开头的存档码粘贴到这里"
                />
                <button type="button" className="neo-btn mint" onClick={handleDoImport}>
                  <Check size={14} strokeWidth={2.6} /> 合并并恢复全部记录
                </button>
              </div>
            )}
          </div>

          {/* Mode B: Free Private GitHub Gist Auto-Sync */}
          <div className="sync-subcard">
            <div className="between-row">
              <span className="mono-tag sky">方式 2 · 免费云端自动同步</span>
              <a
                href="https://github.com/settings/tokens/new?description=Wangzai-Sync&scopes=gist"
                target="_blank"
                rel="noreferrer"
                className="text-switch-btn"
                style={{ textDecoration: 'none' }}
              >
                <span>去生成 Token</span>
                <ExternalLink size={12} strokeWidth={2.5} />
              </a>
            </div>
            <div className="setting-sub">
              用你自己的私密 GitHub Gist 当免费云盘：填一次 Token，电脑和手机学完自动同步完整进度，还能顺带给 1 位好友互看打卡。
            </div>

            <div className="drawer-row">
              <span className="drawer-label">私密 Gist ID（已预填你的专属云盘）</span>
              <input
                type="text"
                className="neo-input mono"
                value={gistId}
                onChange={(e) => setGistId(e.target.value)}
              />
            </div>

            <div className="drawer-row">
              <span className="drawer-label">GitHub Token（点右上角链接，只勾 gist，直接点最底下绿按钮复制）</span>
              <input
                type="password"
                className="neo-input mono"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ghp_..."
              />
            </div>

            <div className="drawer-row">
              <span className="drawer-label">当前设备归属</span>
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
              <button
                type="button"
                className="neo-btn ink"
                onClick={handleSaveCloud}
                disabled={syncingCloud}
              >
                {syncingCloud ? (
                  <RefreshCw size={14} strokeWidth={2.5} className="spin" />
                ) : (
                  <Cloud size={14} strokeWidth={2.5} />
                )}
                <span>{hasCloud ? '立即同步云端' : '保存并开启自动同步'}</span>
              </button>
            </div>

            <div className="sync-link-row">
              <button
                type="button"
                className="neo-btn sky"
                onClick={() => handleCopyDeviceLink(seat, '同步到我的手机/电脑')}
              >
                <Smartphone size={14} strokeWidth={2.5} /> 复制到我的手机（同账号）
              </button>
              <button
                type="button"
                className="neo-btn yellow"
                onClick={() => handleCopyDeviceLink(seat === 'A' ? 'B' : 'A', '好友绑定')}
              >
                <Link2 size={14} strokeWidth={2.5} /> 复制给好友（免账号）
              </button>
            </div>
          </div>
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
