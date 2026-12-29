import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { PATTERN_RULES } from '../data/patternGuides';
import { speakText } from '../utils/speech';

/**
 * Interactive Show-Don't-Lecture Pattern Card:
 * Tap any real-world chip -> live-plugs into the sentence & plays studio audio!
 * Zero walls of text.
 */
export default function PatternExplainer({
  unitId,
  patternFormula,
  patternZh,
  drills = [],
  speechRate = 0.75,
  voiceName = '',
  defaultOpen = true,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeIdx, setActiveIdx] = useState(null);

  const rule = PATTERN_RULES[unitId] || '';
  const activeDrill = activeIdx !== null ? drills[activeIdx] : null;

  const handleTapChip = (idx) => {
    setActiveIdx(idx);
    const d = drills[idx];
    if (d?.fullEn) {
      speakText(d.fullEn, { rate: speechRate, voiceName });
    }
  };

  return (
    <div className="swap-card">
      <div className="swap-top">
        <div className="swap-formula-row">
          <span className="formula-tag">句型</span>
          {activeDrill ? (
            <span className="formula-text">
              {activeDrill.before}
              <span className="live-slot-highlight">{activeDrill.slot}</span>
              {activeDrill.after}
            </span>
          ) : (
            <span className="formula-text">{patternFormula}</span>
          )}
        </div>

        {!defaultOpen && (
          <button
            type="button"
            className="guide-toggle-btn"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? '收起' : '怎么套词'}
          </button>
        )}
      </div>

      <div className="formula-zh-line">
        {activeDrill ? activeDrill.fullZh : patternZh}
      </div>

      {open && (
        <div className="swap-drawer">
          {rule && <div className="swap-rule-pill">{rule}</div>}

          {drills.length > 0 && (
            <>
              <div className="swap-hint-label">点下面任意一个，看句型怎么变（同时播原声）：</div>
              <div className="swap-chip-row">
                {drills.map((d, i) => {
                  const isOn = activeIdx === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`swap-chip ${isOn ? 'active' : ''}`}
                      onClick={() => handleTapChip(i)}
                    >
                      <Volume2 size={12} strokeWidth={2.6} style={{ flexShrink: 0 }} />
                      <span>{d.slot}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
