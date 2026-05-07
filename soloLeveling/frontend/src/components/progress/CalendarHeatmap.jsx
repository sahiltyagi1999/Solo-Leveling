import { useMemo, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

const CELL = 13;
const GAP  = 3;
const DAY_COL_W = 26;

// Color scale:
//   anyDone  = at least 1 exercise completed  → purple tint
//   pct 1–33  → light purple
//   pct 33–66 → purple → green gradient
//   pct 66–99 → green
//   pct 100   → deep green
function getCellColor(pct, anyDone, isDark) {
  if (!anyDone && (!pct || pct === 0)) {
    return isDark
      ? { bg: '#1c1c2e', border: '#2e2e45' }
      : { bg: '#e9e9f0', border: '#d0d0e0' };
  }
  // Any exercise done but < 25%
  if (pct < 25)  return { bg: '#c4b5fd', border: '#a78bfa' }; // pale purple
  if (pct < 50)  return { bg: '#7c3aed', border: '#6d28d9' }; // purple
  if (pct < 75)  return { bg: '#22c55e', border: '#16a34a' }; // green
  if (pct < 100) return { bg: '#16a34a', border: '#15803d' }; // strong green
  return { bg: '#15803d', border: '#166534' };                 // deep green
}

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function CalendarHeatmap({ logs }) {
  const { isDark } = useContext(ThemeContext);
  const today = new Date();

  // Build dateMap: iso → { pct, anyDone }
  // anyDone = true if completionPct > 0 OR any exerciseLog is completed
  const dateMap = useMemo(() => {
    const m = {};
    logs.forEach(l => {
      const d = l.date?.split('T')[0];
      if (!d) return;
      const pct = l.completionPct || 0;
      // Check if any individual exercise was completed
      const anyDone = pct > 0 ||
        (Array.isArray(l.exerciseLogs) && l.exerciseLogs.some(el => el.isCompleted));
      m[d] = { pct, anyDone };
    });
    return m;
  }, [logs]);

  // Build 1 year of columns (Sun–Sat per column)
  const columns = useMemo(() => {
    const start = new Date(today);
    start.setFullYear(start.getFullYear() - 1);
    start.setDate(start.getDate() - start.getDay()); // rewind to Sunday

    const cols = [];
    const cursor = new Date(start);
    while (cursor <= today) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const cell = new Date(cursor);
        cell.setDate(cell.getDate() + d);
        col.push({
          iso: cell.toISOString().split('T')[0],
          month: cell.getMonth(),
          day: cell.getDate(),
          inRange: cell <= today,
        });
      }
      cols.push(col);
      cursor.setDate(cursor.getDate() + 7);
    }
    return cols;
  }, []);

  // Month label: first column index where each month first appears
  const monthCols = useMemo(() => {
    const seen = new Set();
    const out = [];
    columns.forEach((col, ci) => {
      col.forEach(cell => {
        if (cell.inRange && cell.day <= 7 && !seen.has(cell.month)) {
          seen.add(cell.month);
          out.push({ ci, month: cell.month });
        }
      });
    });
    return out;
  }, [columns]);

  const totalWorkouts = Object.values(dateMap).filter(v => v.anyDone).length;
  const colStep = CELL + GAP;

  const cardBg    = isDark ? '#12121a' : '#ffffff';
  const cardBdr   = isDark ? '#1e1e2e' : '#e2e8f0';
  const labelClr  = isDark ? '#9ca3af' : '#6b7280';
  const legendClr = isDark ? '#6b7280' : '#9ca3af';
  const titleClr  = isDark ? '#ffffff' : '#111827';
  const subClr    = isDark ? '#6b7280' : '#9ca3af';

  const legendSteps = [
    getCellColor(0,   false, isDark),
    getCellColor(10,  true,  isDark),
    getCellColor(40,  true,  isDark),
    getCellColor(70,  true,  isDark),
    getCellColor(100, true,  isDark),
  ];

  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBdr}`, borderRadius: 12, padding: 20 }}>
      <div className="flex items-center justify-between mb-4">
        <h3 style={{ fontWeight: 600, color: titleClr }}>Workout History</h3>
        <span style={{ fontSize: 12, color: subClr }}>{totalWorkouts} active days · last 12 months</span>
      </div>

      <div className="overflow-x-auto">
        <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 0 }}>

          {/* Month labels */}
          <div style={{ display: 'flex', marginLeft: DAY_COL_W + 4, marginBottom: 5, position: 'relative', height: 14 }}>
            {monthCols.map(({ ci, month }) => (
              <span
                key={month}
                style={{
                  position: 'absolute',
                  left: ci * colStep,
                  fontSize: 10,
                  fontWeight: 500,
                  color: labelClr,
                  whiteSpace: 'nowrap',
                }}
              >
                {MONTH_NAMES[month]}
              </span>
            ))}
          </div>

          {/* Grid */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
            {/* Day-of-week labels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, width: DAY_COL_W, marginRight: 4, flexShrink: 0 }}>
              {['S','M','T','W','T','F','S'].map((l, i) => (
                <div key={i} style={{
                  height: CELL, fontSize: 9, color: legendClr,
                  display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                  paddingRight: 4,
                }}>
                  {(i === 1 || i === 3 || i === 5) ? l : ''}
                </div>
              ))}
            </div>

            {/* Week columns */}
            {columns.map((col, ci) => (
              <div key={ci} style={{ display: 'flex', flexDirection: 'column', gap: GAP, marginRight: GAP }}>
                {col.map((cell, ri) => {
                  if (!cell.inRange) {
                    return <div key={ri} style={{ width: CELL, height: CELL }} />;
                  }
                  const entry = dateMap[cell.iso];
                  const pct     = entry?.pct    ?? 0;
                  const anyDone = entry?.anyDone ?? false;
                  const { bg, border } = getCellColor(pct, anyDone, isDark);

                  const tooltipText = anyDone
                    ? `${cell.iso} · ${pct > 0 ? pct + '% done' : 'started workout'}`
                    : cell.iso;

                  return (
                    <div
                      key={ri}
                      title={tooltipText}
                      style={{
                        width: CELL, height: CELL,
                        borderRadius: 3,
                        background: bg,
                        outline: `1px solid ${border}`,
                        flexShrink: 0,
                        cursor: anyDone ? 'pointer' : 'default',
                        transition: 'transform 0.1s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.5)'; e.currentTarget.style.zIndex = 10; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.zIndex = 0; }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 10 }}>
            <span style={{ fontSize: 10, color: legendClr }}>Less</span>
            {legendSteps.map((c, i) => (
              <div key={i} style={{
                width: CELL, height: CELL, borderRadius: 3,
                background: c.bg, outline: `1px solid ${c.border}`,
              }} />
            ))}
            <span style={{ fontSize: 10, color: legendClr }}>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
