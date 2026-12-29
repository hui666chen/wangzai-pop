import React, { useState, useMemo } from 'react';
import { Volume2, X } from 'lucide-react';
import { tokenizeSentence } from '../data/wordDict';
import { speakWord } from '../utils/speech';

/**
 * Clean, lightweight tap-any-word English sentence strip.
 * Keeps screen uncluttered while offering 1-tap studio pronunciation + IPA + stress + Chinese tip!
 */
export default function WordChipLine({
  en,
  wordNotes = {},
  showInlineZh = false,
  voiceName = '',
  matchedWords = null,
  onWordReplayed,
  size = 'lg', // 'lg' | 'md'
}) {
  const [selected, setSelected] = useState(null);
  const [taps, setTaps] = useState({});

  const tokens = useMemo(() => tokenizeSentence(en, wordNotes), [en, wordNotes]);

  const handleClick = (tok) => {
    setSelected((prev) => (prev && prev.id === tok.id ? tok : tok));
    speakWord(tok.clean, { voiceName });
    const k = tok.clean.toLowerCase();
    const n = (taps[k] || 0) + 1;
    setTaps((prev) => ({ ...prev, [k]: n }));
    if (n === 2 && onWordReplayed) onWordReplayed(tok.clean);
  };

  const isMatched = (tok) => {
    if (!matchedWords) return false;
    const found = matchedWords.find((w) => w.word.toLowerCase() === tok.clean.toLowerCase());
    return Boolean(found && found.matched);
  };

  return (
    <div>
      <div className="word-flow">
        {tokens.map((tok) => {
          const active = selected && selected.id === tok.id;
          const matched = isMatched(tok);
          return (
            <button
              key={tok.id}
              type="button"
              className={`word-chip ${active ? 'selected' : ''} ${matched ? 'matched' : ''}`}
              style={size === 'md' ? { padding: '4px 7px' } : undefined}
              onClick={() => handleClick(tok)}
              title="点击听这个词的真人发音和音标"
            >
              <span
                className="word-en"
                style={size === 'md' ? { fontSize: 15.5 } : { fontSize: 19 }}
              >
                {tok.lead}
                {tok.clean}
                {tok.trail}
              </span>
              {showInlineZh && tok.zh && <span className="word-zh">{tok.zh}</span>}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="word-popover">
          <div className="word-pop-top">
            <div className="word-pop-main">
              <span className="word-pop-en">{selected.clean}</span>
              {selected.ipa && <span className="word-pop-ipa">{selected.ipa}</span>}
              {selected.stress && (
                <span className="word-pop-stress">重音 {selected.stress}</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '4px 9px', fontSize: 12 }}
                onClick={() => speakWord(selected.clean, { voiceName })}
              >
                <Volume2 size={13} /> 再听
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: 3 }}
                onClick={() => setSelected(null)}
                aria-label="关闭"
              >
                <X size={15} />
              </button>
            </div>
          </div>
          {selected.zh && (
            <div className="word-pop-zh">
              意思：<strong>{selected.zh}</strong>
            </div>
          )}
          {selected.tip && <div className="word-pop-tip">💡 {selected.tip}</div>}
        </div>
      )}
    </div>
  );
}
