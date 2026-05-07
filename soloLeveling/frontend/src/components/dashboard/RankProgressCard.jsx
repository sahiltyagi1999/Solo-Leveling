import { useContext } from 'react';
import { RANKS, getRankForLevel } from '../../utils/xp.utils';
import { ThemeContext } from '../../context/ThemeContext';

export default function RankProgressCard({ level }) {
  const currentRank = getRankForLevel(level);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-theme-base">Rank Progression</h2>
          <p className="text-xs text-theme-dim mt-0.5">Level {level} · {currentRank.label}</p>
        </div>
        <span
          className="text-sm font-bold px-3 py-1 rounded-md"
          style={{ color: currentRank.color, background: currentRank.glow }}
        >
          {currentRank.label}
        </span>
      </div>

      <div className="space-y-3">
        {RANKS.map((rank, idx) => {
          const isCurrentRank = rank.rank === currentRank.rank;
          const isPast   = RANKS.indexOf(currentRank) > idx;
          const isFuture = RANKS.indexOf(currentRank) < idx;
          return (
            <RankRow
              key={rank.rank}
              rank={rank}
              currentLevel={level}
              isCurrentRank={isCurrentRank}
              isPast={isPast}
              isFuture={isFuture}
            />
          );
        })}
      </div>
    </div>
  );
}

function RankRow({ rank, currentLevel, isCurrentRank, isPast, isFuture }) {
  const { isDark } = useContext(ThemeContext);

  let progress = 0;
  if (isPast) {
    progress = 100;
  } else if (isCurrentRank) {
    const span = rank.levelEnd - rank.levelStart;
    progress = Math.min(100, Math.round(((currentLevel - rank.levelStart) / span) * 100));
  }

  const rowBg = isCurrentRank ? 'var(--bg-inset)' : 'transparent';
  const futureBorderColor = isDark ? '#1e1e2e' : '#d1d5db';
  const futureTextColor   = isDark ? '#374151'  : '#d1d5db';
  const futureIconColor   = isDark ? '#374151'  : '#d1d5db';
  const progressTrackBg   = isDark ? '#0d0d14'  : '#e9e9f0';
  const currentBadgeBg    = isDark ? '#1e1e2e'  : '#e9e9f0';
  const currentBadgeColor = isDark ? '#9ca3af'  : '#6b7280';
  const pastColor         = isDark ? '#6b7280'  : '#9ca3af';

  return (
    <div className="rounded-lg p-3 transition-colors" style={{ background: rowBg }}>
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-black flex-shrink-0 transition-opacity"
          style={{
            background: isFuture ? 'transparent' : rank.glow,
            border: `1px solid ${isFuture ? futureBorderColor : rank.color}`,
            color: isFuture ? futureIconColor : rank.color,
            opacity: isFuture ? 0.5 : 1,
          }}
        >
          {rank.rank}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold" style={{ color: isFuture ? futureTextColor : rank.color }}>
                {rank.label}
              </span>
              {isCurrentRank && (
                <span className="text-xs rounded px-1.5 py-0.5" style={{ background: currentBadgeBg, color: currentBadgeColor }}>
                  Current
                </span>
              )}
              {isPast && (
                <span className="text-xs" style={{ color: pastColor }}>✓ Completed</span>
              )}
            </div>
            <span className="text-xs text-theme-dim tabular-nums flex-shrink-0">
              Lv {rank.levelStart}–{rank.levelEnd}
            </span>
          </div>

          {/* Requirement hint */}
          {!isPast && (
            <p className="text-xs mb-1.5" style={{ color: isFuture ? futureTextColor : pastColor }}>
              {rank.requirement}
            </p>
          )}
          <div className="w-full rounded-full h-1.5 overflow-hidden" style={{ background: progressTrackBg }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: isFuture ? 'transparent' : rank.color,
                opacity: isPast ? 0.5 : 1,
              }}
            />
          </div>

          {isCurrentRank && (
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
              {rank.tiers.map(tier => {
                const unlocked = currentLevel >= tier.level;
                return (
                  <span
                    key={tier.level}
                    className="text-xs flex items-center gap-1"
                    style={{ color: unlocked ? rank.color : futureTextColor }}
                  >
                    <span style={{ opacity: unlocked ? 1 : 0.4 }}>{unlocked ? '✓' : '○'}</span>
                    Lv {tier.level} {tier.title}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
