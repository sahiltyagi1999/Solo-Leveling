import { useContext } from 'react';
import { motion } from 'framer-motion';
import { getXPProgress, getLevelTitle } from '../../utils/xp.utils';
import { useAuth } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { FireIcon } from '@heroicons/react/24/solid';

export default function LevelCard() {
  const { user } = useAuth();
  const { isDark } = useContext(ThemeContext);
  if (!user) return null;
  const { currentLevel, xpInLevel, xpForThisLevel, xpNeededForNext, pct } = getXPProgress(user.xp);
  const title = getLevelTitle(currentLevel);

  return (
    <div className="card relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-solo-purple/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="flex items-center gap-4 mb-4">
        <motion.div
          className="w-16 h-16 bg-gradient-to-br from-solo-purple to-solo-blue rounded-xl flex items-center justify-center text-2xl font-black text-white shadow-lg"
          animate={{ boxShadow: ['0 0 10px #7c3aed', '0 0 25px #7c3aed', '0 0 10px #7c3aed'] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          {currentLevel}
        </motion.div>
        <div>
          <p className="text-xl font-bold text-theme-base">{user.name}</p>
          <p className="text-solo-purple font-semibold">{title}</p>
          <div className="flex items-center gap-1 text-orange-400 text-sm">
            <FireIcon className="w-4 h-4" />
            <span>{user.currentStreak} day streak</span>
          </div>
        </div>
      </div>

      <div className="mb-2 flex justify-between text-sm">
        <span className="text-theme-muted">{xpInLevel.toLocaleString()} XP</span>
        <span className="text-theme-dim">{xpNeededForNext.toLocaleString()} to next level</span>
      </div>
      <div className="w-full rounded-full h-3 overflow-hidden" style={{ background: 'var(--bg-border)' }}>
        <motion.div
          className="h-full bg-gradient-to-r from-solo-purple via-solo-blue to-purple-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
      <p className="text-xs text-theme-dim mt-1 text-right">{pct}%</p>
    </div>
  );
}
