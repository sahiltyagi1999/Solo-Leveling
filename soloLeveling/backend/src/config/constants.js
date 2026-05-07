// XP required to reach each level (cumulative): 50 * level^2
const XP_TABLE = Array.from({ length: 100 }, (_, i) => {
  const level = i + 1;
  return 50 * level * level;
});

const LEVEL_TITLES = {
  1: 'E-Rank: Novice',
  2: 'E-Rank: Beginner',
  3: 'E-Rank: Apprentice',
  4: 'D-Rank: Trainee',
  5: 'D-Rank: Iron Body',
  7: 'D-Rank: Steel Frame',
  10: 'C-Rank: Warrior',
  15: 'C-Rank: Elite Warrior',
  20: 'B-Rank: Champion',
  25: 'B-Rank: Master',
  30: 'A-Rank: Legend',
  40: 'A-Rank: Grand Master',
  50: 'S-Rank: Monarch',
  75: 'SS-Rank: Shadow Lord',
  100: 'SSS-Rank: Absolute Being',
};

const getLevelTitle = (level) => {
  const thresholds = Object.keys(LEVEL_TITLES)
    .map(Number)
    .sort((a, b) => b - a);
  for (const threshold of thresholds) {
    if (level >= threshold) return LEVEL_TITLES[threshold];
  }
  return LEVEL_TITLES[1];
};

const getLevelFromXP = (totalXP) => {
  let level = 1;
  let cumulative = 0;
  for (let i = 0; i < XP_TABLE.length; i++) {
    cumulative += XP_TABLE[i];
    if (totalXP < cumulative) break;
    level = i + 2;
  }
  return Math.min(level, 100);
};

const XP_REWARDS = {
  COMPLETE_WORKOUT_DAY: 50,
  STREAK_BONUS_PER_DAY: 10,
  MAX_STREAK_BONUS: 100,
  FIRST_WORKOUT_BONUS: 5,
  COMPLETE_FULL_PLAN: 500,
  COMPLETE_GOAL: 100,
};

// Default weights for calorie calculation if not set
const DEFAULT_WEIGHT = { male: 75, female: 62 };

module.exports = { XP_TABLE, getLevelTitle, getLevelFromXP, XP_REWARDS, DEFAULT_WEIGHT };
