import React, { useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  calcCurrentStreak,
  getThisWeekDays,
  getCurrentMonthGrid,
  getLocalDateStr,
} from '../utils/storage';

export default function CheckInCard({ checkInDates = [], todayLevelsCleared = 0 }) {
  const [showMonth, setShowMonth] = useState(false);
  const streak = calcCurrentStreak(checkInDates);
  const weekDays = getThisWeekDays(checkInDates);
  const monthGrid = getCurrentMonthGrid(checkInDates);
  const checkedToday = checkInDates.includes(getLocalDateStr());

  return (
    <section className={`neo-card checkin-deck ${checkedToday ? 'is-done' : ''}`}>
      <div className="checkin-deck-head">
        <div className="checkin-deck-left">
          <span className={`mono-tag ${checkedToday ? 'mint' : 'yellow'}`}>
            {checkedToday ? `CHECKED · ${todayLevelsCleared} TAPE` : 'TODAY · 待打卡'}
          </span>
          <span className="streak-inline">
            连续 <strong>{streak}</strong> 天
          </span>
        </div>

        <button
          type="button"
          className="neo-mini-btn text-btn"
          onClick={() => setShowMonth((v) => !v)}
        >
          <Calendar size={13} strokeWidth={2.5} />
          <span>月历</span>
          {showMonth ? <ChevronUp size={13} strokeWidth={2.5} /> : <ChevronDown size={13} strokeWidth={2.5} />}
        </button>
      </div>

      {/* Mon-Sun Tactile Keycap Stamps */}
      <div className="keycap-week">
        {weekDays.map((d) => (
          <div
            key={d.dateStr}
            className={`keycap-day ${d.checked ? 'stamped' : ''} ${d.isToday ? 'today' : ''}`}
          >
            <span className="keycap-label">{d.label}</span>
            <div className="keycap-box">
              {d.checked ? <Check size={15} strokeWidth={3} /> : d.dayNum}
            </div>
          </div>
        ))}
      </div>

      {showMonth && (
        <div className="punch-month">
          <div className="punch-month-head">
            <span className="mono-val">{monthGrid.monthLabel}</span>
            <span>累计打卡 {checkInDates.length} 天</span>
          </div>
          <div className="punch-weekdays">
            {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="punch-grid">
            {monthGrid.cells.map((cell, i) =>
              cell ? (
                <div
                  key={cell.dateStr}
                  className={`punch-cell ${cell.checked ? 'checked' : ''} ${cell.isToday ? 'today' : ''}`}
                >
                  {cell.checked ? <Check size={12} strokeWidth={3} /> : cell.day}
                </div>
              ) : (
                <div key={`e-${i}`} className="punch-cell empty" />
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
}
