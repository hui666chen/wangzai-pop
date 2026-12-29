import React, { useState, useMemo } from 'react';
import { Volume2, Turtle, Star, BookmarkPlus, Layers, X } from 'lucide-react';
import { tokenizeSentence } from '../data/wordDict';
import { speakText, speakWord } from '../utils/speech';

const ROLE_LABELS = {
  who: '谁 / 主角',
  action: '核心动作',
  what: '对象 / 内容',
  time: '时间',
  extra: '语气 / 补充',
};

export default function SentenceCard({
  item,
  speechRate = 0.75,
  assistLevel = 'nanny',
  voiceName = '',
  isFavorite = false,
  inReview = false,
  defaultShowBlocks = true,
  compact = false,
  matchedWords = null,
  onToggleFavorite,
  onAddToReview,
  onWordReplayed,
}) {
  const [selectedToken, setSelectedToken] = useState(null);
  const [speakingMode, setSpeakingMode] = useState(''); // '' | 'slow' | 'normal'
  const [showBlocks, setShowBlocks] = useState(defaultShowBlocks);
  const [revealZhOverride, setRevealZhOverride] = useState(false);
  const [tapCounts, setTapCounts] = useState({});

  const tokens = useMemo(
    () => tokenizeSentence(item.en, item.wordNotes || {}),
    [item.en, item.wordNotes]
  );

  const showNannyZh = assistLevel === 'nanny' || revealZhOverride;

  const handlePlay = (rate, label) => {
    setSpeakingMode(label);
    speakText(item.en, {
      rate,
      voiceName,
      onEnd: () => setSpeakingMode(''),
    });
  };

  const handleWordClick = (tok) => {
    setSelectedToken(tok);
    speakWord(tok.clean, { voiceName });
    const key = tok.clean.toLowerCase();
    const nextCount = (tapCounts[key] || 0) + 1;
    setTapCounts((prev) => ({ ...prev, [key]: nextCount }));
    if (nextCount === 2 && onWordReplayed) {
      onWordReplayed(tok.clean, item);
    }
  };

  const isTokenMatched = (tok) => {
    if (!matchedWords) return false;
    const found = matchedWords.find((w) => w.word.toLowerCase() === tok.clean.toLowerCase());
    return Boolean(found && found.matched);
  };

  return (
    <div>
      {/* Clickable super-nanny word flow */}
      <div className="word-flow" aria-label="逐词点读句子">
        {tokens.map((tok) => {
          const selected = selectedToken && selectedToken.id === tok.id;
          const matched = isTokenMatched(tok);
          return (
            <button
              key={tok.id}
              type="button"
              className={`word-chip ${selected ? 'selected' : ''} ${matched ? 'matched' : ''}`}
              onClick={() => handleWordClick(tok)}
              title="点击听这个词的发音和音标"
            >
              <span className="word-en">
                {tok.lead}
                {tok.clean}
                {tok.trail}
              </span>
              {showNannyZh && tok.zh && <span className="word-zh">{tok.zh}</span>}
            </button>
          );
        })}
      </div>

      {/* Tap-any-word detail popover */}
      {selectedToken && (
        <div className="word-popover">
          <div className="word-pop-top">
            <div className="word-pop-main">
              <span className="word-pop-en">{selectedToken.clean}</span>
              {selectedToken.ipa && <span className="word-pop-ipa">{selectedToken.ipa}</span>}
              {selectedToken.stress && (
                <span className="word-pop-stress">重音: {selectedToken.stress}</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => speakWord(selectedToken.clean, { voiceName })}
              >
                <Volume2 size={13} /> 再听
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: 4 }}
                onClick={() => setSelectedToken(null)}
                aria-label="关闭词卡"
              >
                <X size={15} />
              </button>
            </div>
          </div>
          {selectedToken.zh && (
            <div className="word-pop-zh">
              意思：<strong>{selectedToken.zh}</strong>
            </div>
          )}
          {selectedToken.tip && <div className="word-pop-tip">💡 发音/用法小贴士：{selectedToken.tip}</div>}
        </div>
      )}

      {/* Full Chinese translation */}
      {showNannyZh ? (
        item.zh && <div className="sentence-zh-line">{item.zh}</div>
      ) : (
        <div style={{ marginTop: 8 }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '4px 8px', fontSize: 12 }}
            onClick={() => setRevealZhOverride(true)}
          >
            👀 偷看一眼中文和逐词提示
          </button>
        </div>
      )}

      {/* Audio & Action Toolbar */}
      <div className="action-bar">
        <button
          type="button"
          className={`btn-soft ${speakingMode === 'slow' ? 'active' : ''}`}
          onClick={() => handlePlay(0.75, 'slow')}
        >
          <Turtle size={15} /> 0.75x 慢读
        </button>
        <button
          type="button"
          className={`btn-soft ${speakingMode === 'normal' ? 'active' : ''}`}
          onClick={() => handlePlay(1.0, 'normal')}
        >
          <Volume2 size={15} /> 常速读
        </button>

        {!compact && item.blocks && item.blocks.length > 0 && (
          <button
            type="button"
            className={`btn-soft ${showBlocks ? 'active' : ''}`}
            onClick={() => setShowBlocks((v) => !v)}
          >
            <Layers size={14} /> {showBlocks ? '收起积木' : '语序积木'}
          </button>
        )}

        {onAddToReview && (
          <button
            type="button"
            className={`btn-soft ${inReview ? 'active' : ''}`}
            onClick={() => onAddToReview(item, '主动标记有点卡壳')}
          >
            <BookmarkPlus size={14} /> {inReview ? '已在小本本' : '有点卡壳'}
          </button>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            className={`btn-soft ${isFavorite ? 'active' : ''}`}
            onClick={() => onToggleFavorite(item)}
            aria-label="收藏句子"
          >
            <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} />
            {isFavorite ? '已收藏' : '收藏'}
          </button>
        )}
      </div>

      {/* Super-Nanny Lego Word Order Breakdown */}
      {!compact && showBlocks && item.blocks && item.blocks.length > 0 && (
        <div className="lego-section">
          <div className="lego-label">🧱 像搭积木一样看懂语序（点上方任意英文词可单独听发音）</div>
          <div className="lego-row">
            {item.blocks.map((blk, i) => (
              <div key={`${blk.en}-${i}`} className={`lego-block role-${blk.role || 'extra'}`}>
                <span style={{ fontSize: 10, opacity: 0.75, fontWeight: 700 }}>
                  {ROLE_LABELS[blk.role] || '词块'}
                </span>
                <span className="lego-en">{blk.en}</span>
                {showNannyZh && <span className="lego-zh">{blk.zh}</span>}
              </div>
            ))}
          </div>
          {item.orderTip && <div className="order-tip-box">✨ 语序小贴士：{item.orderTip}</div>}
        </div>
      )}
    </div>
  );
}
