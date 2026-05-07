export const XP_PER_LEVEL = (level) => 50 * level * level;

export const getLevelFromXP = (totalXP) => {
  let level = 1;
  let cumulative = 0;
  for (let i = 1; i <= 100; i++) {
    cumulative += XP_PER_LEVEL(i);
    if (totalXP < cumulative) return level;
    level = i + 1;
  }
  return 100;
};

export const getXPProgress = (totalXP) => {
  const currentLevel = getLevelFromXP(totalXP);
  let xpAtLevelStart = 0;
  for (let i = 1; i < currentLevel; i++) xpAtLevelStart += XP_PER_LEVEL(i);
  const xpForThisLevel = XP_PER_LEVEL(currentLevel);
  const xpInLevel = totalXP - xpAtLevelStart;
  const pct = Math.min(Math.round((xpInLevel / xpForThisLevel) * 100), 100);
  return { currentLevel, xpInLevel, xpNeededForNext: xpForThisLevel - xpInLevel, xpForThisLevel, pct };
};

// ─── Rank system ────────────────────────────────────────────────────
//
// Progression is tied to workout days completed:
//   E-Rank  → clear 15 workout days   (Levels  1–15)
//   D-Rank  → clear 30 workout days   (Levels 16–45)
//   C-Rank  → clear 30 workout days   (Levels 46–75)
//   B-Rank  → clear 30 workout days   (Levels 76–105) capped at 100
//   A-Rank  → clear 30 workout days   (Levels 106–135) capped at 100
//   S-Rank  → clear 30 workout days   (Levels 136–165) capped at 100
//   SS-Rank → elite — remaining levels to 200
//
// In practice levels cap at 100 in this XP system, so we spread them
// proportionally across the 1-100 range to keep the UI sensible:
//
//   E  :  Lv  1–15  (15 levels — one per workout day)
//   D  :  Lv 16–30  (15 levels ≈ 30 days / 2)
//   C  :  Lv 31–45
//   B  :  Lv 46–60
//   A  :  Lv 61–75
//   S  :  Lv 76–88
//   SS :  Lv 89–100

export const RANKS = [
  {
    rank: 'E', label: 'E-Rank',
    color: '#6b7280', glow: 'rgba(107,114,128,0.2)',
    levelStart: 1,  levelEnd: 15,
    requirement: '15 workout days',
    tiers: [
      { level: 1,  title: 'Novice' },
      { level: 5,  title: 'Awakened' },
      { level: 10, title: 'Apprentice' },
      { level: 15, title: 'Beginner Hunter' },
    ],
  },
  {
    rank: 'D', label: 'D-Rank',
    color: '#10b981', glow: 'rgba(16,185,129,0.2)',
    levelStart: 16, levelEnd: 30,
    requirement: '30 workout days',
    tiers: [
      { level: 16, title: 'Trainee' },
      { level: 20, title: 'Iron Body' },
      { level: 26, title: 'Steel Frame' },
      { level: 30, title: 'D-Rank Hunter' },
    ],
  },
  {
    rank: 'C', label: 'C-Rank',
    color: '#3b82f6', glow: 'rgba(59,130,246,0.2)',
    levelStart: 31, levelEnd: 45,
    requirement: '30 workout days',
    tiers: [
      { level: 31, title: 'Warrior' },
      { level: 36, title: 'Elite Warrior' },
      { level: 42, title: 'Battle-Hardened' },
      { level: 45, title: 'C-Rank Hunter' },
    ],
  },
  {
    rank: 'B', label: 'B-Rank',
    color: '#8b5cf6', glow: 'rgba(139,92,246,0.2)',
    levelStart: 46, levelEnd: 60,
    requirement: '30 workout days',
    tiers: [
      { level: 46, title: 'Champion' },
      { level: 51, title: 'Master' },
      { level: 57, title: 'High Master' },
      { level: 60, title: 'B-Rank Hunter' },
    ],
  },
  {
    rank: 'A', label: 'A-Rank',
    color: '#f59e0b', glow: 'rgba(245,158,11,0.2)',
    levelStart: 61, levelEnd: 75,
    requirement: '30 workout days',
    tiers: [
      { level: 61, title: 'Legend' },
      { level: 66, title: 'Grand Master' },
      { level: 72, title: 'Ascendant' },
      { level: 75, title: 'A-Rank Hunter' },
    ],
  },
  {
    rank: 'S', label: 'S-Rank',
    color: '#ef4444', glow: 'rgba(239,68,68,0.2)',
    levelStart: 76, levelEnd: 88,
    requirement: '30 workout days',
    tiers: [
      { level: 76, title: 'Monarch' },
      { level: 81, title: 'Shadow Sovereign' },
      { level: 86, title: 'Apex Hunter' },
      { level: 88, title: 'S-Rank Hunter' },
    ],
  },
  {
    rank: 'SS', label: 'SS-Rank',
    color: '#ffffff', glow: 'rgba(255,255,255,0.15)',
    levelStart: 89, levelEnd: 100,
    requirement: 'Elite — transcend all limits',
    tiers: [
      { level: 89,  title: 'National Hunter' },
      { level: 93,  title: 'Absolute Monarch' },
      { level: 98,  title: 'Ruler of Shadows' },
      { level: 100, title: 'God of Destruction' },
    ],
  },
];

export const getRankForLevel = (level) =>
  RANKS.find(r => level >= r.levelStart && level <= r.levelEnd) || RANKS[0];

export const LEVEL_TITLES = RANKS.flatMap(r => r.tiers.map(t => [t.level, `${r.label}: ${t.title}`]));

export const getLevelTitle = (level) => {
  const rank = getRankForLevel(level);
  const tier = [...rank.tiers].reverse().find(t => level >= t.level);
  return `${rank.label}: ${tier?.title || rank.tiers[0].title}`;
};
