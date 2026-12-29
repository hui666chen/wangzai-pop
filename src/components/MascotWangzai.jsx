import React from 'react';

/**
 * Retro Pop comic-outline puppy mascot ("旺仔") with crisp 2.5px ink borders.
 * Moods: 'idle' (cool shades) | 'listening' (soundwaves) | 'happy' (star eyes) | 'nudge' (peek over shades) | 'party' (crown)
 */
export default function MascotWangzai({ mood = 'idle', speech = '', compact = false }) {
  const size = compact ? 56 : 84;
  const bgMap = {
    idle: '#C7D2FE',
    listening: '#BAE6FD',
    happy: '#A5F3C4',
    nudge: '#FFE066',
    party: '#FFE066',
  };

  return (
    <div className={`wz-mascot-row ${compact ? 'compact' : ''}`}>
      <div
        className={`wz-portrait mood-${mood}`}
        style={{
          width: size,
          height: size,
          background: bgMap[mood] || '#C7D2FE',
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 80 80" width={size - 8} height={size - 8} fill="none">
          {/* Party Crown */}
          {mood === 'party' && (
            <path
              d="M28 18 L32 8 L40 14 L48 8 L52 18 Z"
              fill="#FF7A59"
              stroke="#1C1B22"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          )}

          {/* Listening acoustic bars */}
          {mood === 'listening' && (
            <g stroke="#1C1B22" strokeWidth="2.6" strokeLinecap="round">
              <path d="M9 36 V44" />
              <path d="M14 32 V48" />
              <path d="M71 36 V44" />
              <path d="M66 32 V48" />
            </g>
          )}

          {/* Floppy Butter-Yellow Ears */}
          <ellipse
            cx="20"
            cy="44"
            rx="8"
            ry="14"
            transform="rotate(14 20 44)"
            fill="#FFE066"
            stroke="#1C1B22"
            strokeWidth="2.8"
          />
          <ellipse
            cx="60"
            cy="44"
            rx="8"
            ry="14"
            transform="rotate(-14 60 44)"
            fill="#FFE066"
            stroke="#1C1B22"
            strokeWidth="2.8"
          />

          {/* White Puppy Head */}
          <rect
            x="19"
            y="20"
            width="42"
            height="42"
            rx="20"
            fill="#FFFFFF"
            stroke="#1C1B22"
            strokeWidth="2.8"
          />

          {/* Eyes / Retro Shades by Mood */}
          {mood === 'happy' || mood === 'party' ? (
            <g stroke="#1C1B22" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M28 38 Q32 32 36 38" />
              <path d="M44 38 Q48 32 52 38" />
              <circle cx="25" cy="45" r="3" fill="#FF9E8A" stroke="none" />
              <circle cx="55" cy="45" r="3" fill="#FF9E8A" stroke="none" />
            </g>
          ) : mood === 'nudge' ? (
            <g>
              {/* Peeking eyes above lowered shades */}
              <circle cx="32" cy="34" r="2.2" fill="#1C1B22" />
              <circle cx="48" cy="34" r="2.2" fill="#1C1B22" />
              <rect x="26" y="38" width="12" height="7" rx="2.5" fill="#1C1B22" />
              <rect x="42" y="38" width="12" height="7" rx="2.5" fill="#1C1B22" />
              <line x1="38" y1="41" x2="42" y2="41" stroke="#1C1B22" strokeWidth="2.5" />
            </g>
          ) : (
            <g className="wz-shades">
              {/* Signature Cool Retro Sunglasses */}
              <rect x="25" y="33" width="13" height="8.5" rx="2.5" fill="#1C1B22" />
              <rect x="42" y="33" width="13" height="8.5" rx="2.5" fill="#1C1B22" />
              <line x1="38" y1="37" x2="42" y2="37" stroke="#1C1B22" strokeWidth="2.8" />
              <line x1="28" y1="35.8" x2="32" y2="35.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="45" y1="35.8" x2="49" y2="35.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}

          {/* Nose & Mouth */}
          <ellipse cx="40" cy="46.5" rx="3.2" ry="2.2" fill="#1C1B22" />
          {mood === 'happy' || mood === 'party' ? (
            <path
              d="M34 51 Q40 57.5 46 51"
              fill="#FF7A59"
              stroke="#1C1B22"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ) : mood === 'nudge' ? (
            <line x1="36" y1="52.5" x2="44" y2="51.5" stroke="#1C1B22" strokeWidth="2.5" strokeLinecap="round" />
          ) : (
            <path
              d="M35.5 51.5 Q40 55 44.5 51.5"
              stroke="#1C1B22"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {speech && (
        <div className={`wz-speech-box mood-${mood}`}>
          <span className="wz-speech-tag">旺仔</span>
          <span className="wz-speech-text">{speech}</span>
        </div>
      )}
    </div>
  );
}
