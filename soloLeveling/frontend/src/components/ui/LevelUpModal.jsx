import { motion, AnimatePresence } from 'framer-motion';
import { getLevelTitle } from '../../utils/xp.utils';

export default function LevelUpModal({ data, onClose }) {
  if (!data) return null;
  const { newLevel, xpEarned, streakBonus, currentStreak, totalCaloriesBurned } = data;
  const levelTitle = getLevelTitle(newLevel);

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    tx: `${(Math.random() - 0.5) * 300}px`,
    ty: `${(Math.random() - 0.5) * 300}px`,
    delay: Math.random() * 0.5,
  }));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Particles */}
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="absolute w-2 h-2 rounded-full bg-solo-gold"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: p.tx, y: p.ty, opacity: 0, scale: 0 }}
            transition={{ duration: 1.5, delay: p.delay }}
            style={{ top: '50%', left: '50%' }}
          />
        ))}

        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 12 }}
          className="card text-center max-w-md w-full mx-4 relative overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Glow background */}
          <div className="absolute inset-0 bg-gradient-to-b from-solo-purple/20 to-transparent pointer-events-none" />

          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-6xl mb-4"
          >
            ⚡
          </motion.div>

          <p className="text-solo-gold text-sm font-semibold tracking-widest uppercase mb-2">Level Up!</p>

          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-black text-white mb-1"
          >
            {newLevel}
          </motion.h2>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-solo-purple font-semibold text-lg mb-6"
          >
            {levelTitle}
          </motion.p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-solo-border rounded-lg p-3">
              <p className="text-2xl font-bold text-solo-gold">+{xpEarned}</p>
              <p className="text-xs text-gray-400">XP Earned</p>
            </div>
            <div className="bg-solo-border rounded-lg p-3">
              <p className="text-2xl font-bold text-orange-400">{currentStreak}</p>
              <p className="text-xs text-gray-400">Day Streak</p>
            </div>
            <div className="bg-solo-border rounded-lg p-3">
              <p className="text-2xl font-bold text-green-400">{totalCaloriesBurned}</p>
              <p className="text-xs text-gray-400">Calories</p>
            </div>
          </div>

          {streakBonus > 0 && (
            <p className="text-sm text-orange-400 mb-4">+{streakBonus} XP streak bonus!</p>
          )}

          <button onClick={onClose} className="btn-primary w-full">
            Continue Your Journey
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
