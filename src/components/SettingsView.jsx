import React, { useState } from 'react';
import { Download, Volume2, RotateCcw, Smartphone, Check } from 'lucide-react';
import { speakText } from '../utils/speech';

export default function SettingsView({
  state,
  installPrompt,
  onInstallApp,
  onUpdateSetting,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="wz-stack">
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#C7D2FE' }}>
          <span className="tape-code">CONSOLE SETTINGS · 掌机设置</span>
          <span className="tape-stage-label">v1.0</span>
        </div>

        <div className="vault-head-body wz-stack">
          {/* Speed */}
          <div className="setting-row">
            <div>
              <div className="setting-title">原声语速</div>
              <div className="setting-sub">全站 1,201 条外教录音，慢速保真不变调</div>
            </div>
            <div className="hud-actions">
              <button
                type="button"
                className={`neo-chip ${state.speechRate === 0.75 ? 'active' : ''}`}
                onClick={() => onUpdateSetting('speechRate', 0.75)}
              >
                0.8X 慢速
              </button>
              <button
                type="button"
                className={`neo-chip ${state.speechRate === 1.0 ? 'active' : ''}`}
                onClick={() => onUpdateSetting('speechRate', 1.0)}
              >
                1.0X 常速
              </button>
            </div>
          </div>

          {/* Assist level */}
          <div className="setting-row">
            <div>
              <div className="setting-title">闯关提示模式</div>
              <div className="setting-sub">挑战模式默认折叠急救回复，更像真实对话</div>
            </div>
            <div className="hud-actions">
              <button
                type="button"
                className={`neo-chip ${state.assistLevel === 'nanny' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('assistLevel', 'nanny')}
              >
                辅助模式
              </button>
              <button
                type="button"
                className={`neo-chip ${state.assistLevel === 'minimal' ? 'active' : ''}`}
                onClick={() => onUpdateSetting('assistLevel', 'minimal')}
              >
                挑战模式
              </button>
            </div>
          </div>

          {/* Sound effects */}
          <div className="setting-row">
            <div>
              <div className="setting-title">按键音效</div>
              <div className="setting-sub">积木咔哒声与通关提示音</div>
            </div>
            <button
              type="button"
              className={`neo-chip ${state.soundEnabled ? 'active' : ''}`}
              onClick={() => onUpdateSetting('soundEnabled', !state.soundEnabled)}
            >
              {state.soundEnabled ? '已开启' : '已静音'}
            </button>
          </div>

          {/* Audio test */}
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

      {/* Install on Phone */}
      <section className="neo-card vault-item">
        <div className="between-row">
          <span className="mono-tag mint">ADD TO HOME SCREEN</span>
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

      {/* Reset Progress */}
      <section className="neo-card vault-item">
        <div className="between-row">
          <div>
            <div className="setting-title">重置本地学习进度</div>
            <div className="setting-sub">仅清除本机打卡与记忆记录，不影响旧版网址</div>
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
