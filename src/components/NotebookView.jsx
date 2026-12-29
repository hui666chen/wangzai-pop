import React, { useState, useMemo } from 'react';
import { Check, Trash2, BookOpen, Volume2, Eye } from 'lucide-react';
import GentleLadder from './GentleLadder';
import SentenceCard from './SentenceCard';
import {
  getAllSrsPhrases,
  getStageInfo,
  formatNextReviewLabel,
} from '../utils/srsEngine';
import { speakText } from '../utils/speech';

export default function NotebookView({
  state,
  onSrsReviewed,
  onMarkMastered,
  onDeleteReview,
  onToggleFavorite,
  onAddToReview,
  onWordReplayed,
  onSentencePracticed,
}) {
  const srsItems = useMemo(() => getAllSrsPhrases(state.srsBank || {}), [state.srsBank]);
  const [tab, setTab] = useState(srsItems.length > 0 ? 'srs' : 'review');
  const [practicingId, setPracticingId] = useState(null);
  const [testingSrsId, setTestingSrsId] = useState(null);
  const [srsFlipped, setSrsFlipped] = useState(false);

  const activeReviews = state.reviewList.filter((r) => !r.mastered);
  const masteredReviews = state.reviewList.filter((r) => r.mastered);

  const isFav = (en) => state.favorites.some((f) => f.en.toLowerCase() === en.toLowerCase());

  return (
    <div className="wz-stack">
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#FFE066' }}>
          <span className="tape-code">TAPE VAULT · 记忆卡带盒</span>
          <span className="tape-stage-label">{srsItems.length} TAPES</span>
        </div>
        <div className="vault-head-body">
          <div className="vault-desc">
            刷过的每套骨架自动按 1天 → 3天 → 7天 → 15天 遗忘曲线排期倒带。
          </div>
          <div className="mode-tabs three">
            <button
              type="button"
              className={`mode-tab ${tab === 'srs' ? 'active' : ''}`}
              onClick={() => setTab('srs')}
            >
              记忆曲线 ({srsItems.length})
            </button>
            <button
              type="button"
              className={`mode-tab ${tab === 'review' ? 'active' : ''}`}
              onClick={() => setTab('review')}
            >
              备忘句 ({activeReviews.length})
            </button>
            <button
              type="button"
              className={`mode-tab ${tab === 'favorites' ? 'active' : ''}`}
              onClick={() => setTab('favorites')}
            >
              收藏 ({state.favorites.length})
            </button>
          </div>
        </div>
      </section>

      {tab === 'srs' && (
        <>
          {srsItems.length === 0 ? (
            <div className="neo-card empty-box">
              <div className="empty-title">卡带盒还是空的</div>
              <div className="empty-sub">回首页花 2 分钟刷完第 1 盘卡带，就会自动存入遗忘曲线。</div>
            </div>
          ) : (
            <div className="wz-stack">
              {srsItems.map((item) => {
                const info = getStageInfo(item.stage);
                const dueLabel = formatNextReviewLabel(item.nextReviewAt, item.stage);
                const isDue = item.stage < 5 && item.nextReviewAt <= Date.now();
                const isTesting = testingSrsId === item.id;

                return (
                  <div key={item.id} className="neo-card vault-item">
                    <div className="between-row">
                      <span className={`mono-tag ${isDue ? 'coral' : 'mint'}`}>
                        {info.short} · {info.label}
                      </span>
                      <span className="vault-due">{dueLabel}</span>
                    </div>

                    <div className="energy-track slim">
                      <div
                        className="energy-fill"
                        style={{ width: `${info.pct}%`, background: info.color }}
                      />
                    </div>

                    {isTesting ? (
                      <div className="stage-box center">
                        <div className="section-mini-label">盲测自检</div>
                        <div className="recall-zh" style={{ fontSize: 17 }}>“{item.zh}”</div>
                        {!srsFlipped ? (
                          <button
                            type="button"
                            className="neo-btn coral"
                            style={{ marginTop: 10 }}
                            onClick={() => {
                              setSrsFlipped(true);
                              speakText(item.en, { rate: state.speechRate });
                            }}
                          >
                            <Eye size={14} strokeWidth={2.5} /> 掀开核对原声
                          </button>
                        ) : (
                          <div style={{ marginTop: 10 }}>
                            <div className="tape-en">{item.en}</div>
                            <div className="judge-grid" style={{ marginTop: 10 }}>
                              <button
                                type="button"
                                className="neo-btn yellow"
                                onClick={() => {
                                  if (onSrsReviewed) onSrsReviewed(item, false);
                                  setTestingSrsId(null);
                                  setSrsFlipped(false);
                                }}
                              >
                                有点模糊，明天再练
                              </button>
                              <button
                                type="button"
                                className="neo-btn mint"
                                onClick={() => {
                                  if (onSrsReviewed) onSrsReviewed(item, true);
                                  onSentencePracticed();
                                  setTestingSrsId(null);
                                  setSrsFlipped(false);
                                }}
                              >
                                记牢了，升级
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="vault-item-row">
                        <div className="vault-item-text">
                          {item.patternFormula && (
                            <span className="mono-tag yellow" style={{ marginBottom: 4 }}>
                              {item.patternFormula}
                            </span>
                          )}
                          <div className="tape-en" style={{ fontSize: 15.5 }}>{item.en}</div>
                          <div className="tape-zh">{item.zh}</div>
                        </div>
                        <div className="hud-actions">
                          <button
                            type="button"
                            className="neo-mini-btn"
                            onClick={() => speakText(item.en, { rate: state.speechRate })}
                            aria-label="听原声"
                          >
                            <Volume2 size={14} strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            className="neo-mini-btn text-btn yellow"
                            onClick={() => {
                              setTestingSrsId(item.id);
                              setSrsFlipped(false);
                            }}
                          >
                            盲测
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'review' && (
        <>
          {activeReviews.length === 0 ? (
            <div className="neo-card empty-box">
              <div className="empty-title">备忘句已清空</div>
              <div className="empty-sub">练习中反复点听的词句会自动收到这里。</div>
            </div>
          ) : (
            <div className="wz-stack">
              {activeReviews.map((item) => {
                const isPracticing = practicingId === item.id;
                return (
                  <div key={item.id} className="neo-card vault-item">
                    <div className="between-row">
                      <span className="mono-tag sky">{item.reason || '待顺口'}</span>
                      <div className="hud-actions">
                        <button
                          type="button"
                          className="neo-mini-btn text-btn"
                          onClick={() => setPracticingId(isPracticing ? null : item.id)}
                        >
                          <BookOpen size={12} strokeWidth={2.5} /> {isPracticing ? '收起' : '跟读'}
                        </button>
                        <button
                          type="button"
                          className="neo-mini-btn text-btn mint"
                          onClick={() => onMarkMastered(item.id)}
                        >
                          <Check size={12} strokeWidth={3} /> 顺口了
                        </button>
                      </div>
                    </div>

                    {isPracticing ? (
                      <GentleLadder
                        item={item}
                        speechRate={state.speechRate}
                        assistLevel={state.assistLevel}
                        voiceName={state.voiceName}
                        soundEnabled={state.soundEnabled}
                        isFavorite={isFav(item.en)}
                        inReview={true}
                        actionLabel="练完了，标记已顺口"
                        onToggleFavorite={onToggleFavorite}
                        onWordReplayed={onWordReplayed}
                        onComplete={() => {
                          onSentencePracticed();
                          onMarkMastered(item.id);
                          setPracticingId(null);
                        }}
                      />
                    ) : (
                      <SentenceCard
                        item={item}
                        speechRate={state.speechRate}
                        assistLevel={state.assistLevel}
                        voiceName={state.voiceName}
                        isFavorite={isFav(item.en)}
                        inReview={true}
                        defaultShowBlocks={false}
                        onToggleFavorite={onToggleFavorite}
                        onWordReplayed={onWordReplayed}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {masteredReviews.length > 0 && (
            <div className="neo-card vault-item">
              <div className="mono-tag mint">已顺口 ({masteredReviews.length})</div>
              <div className="wz-stack" style={{ gap: 8 }}>
                {masteredReviews.map((item) => (
                  <div key={item.id} className="between-row mastered-row">
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13.5 }}>{item.en}</div>
                      <div style={{ fontSize: 12, color: '#52525B' }}>{item.zh}</div>
                    </div>
                    <button
                      type="button"
                      className="neo-mini-btn"
                      onClick={() => onDeleteReview(item.id)}
                      title="移除"
                    >
                      <Trash2 size={13} strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'favorites' && (
        <>
          {state.favorites.length === 0 ? (
            <div className="neo-card empty-box">
              <div className="empty-title">还没有收藏的骨架</div>
              <div className="empty-sub">通关时点一下收藏，常用句型就会整齐归档在这里。</div>
            </div>
          ) : (
            <div className="wz-stack">
              {state.favorites.map((item) => (
                <div key={item.id} className="neo-card vault-item">
                  <SentenceCard
                    item={item}
                    speechRate={state.speechRate}
                    assistLevel={state.assistLevel}
                    voiceName={state.voiceName}
                    isFavorite={true}
                    defaultShowBlocks={false}
                    onToggleFavorite={onToggleFavorite}
                    onAddToReview={onAddToReview}
                    onWordReplayed={onWordReplayed}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
