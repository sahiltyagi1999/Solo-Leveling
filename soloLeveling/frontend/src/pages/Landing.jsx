import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-solo-darker via-solo-dark to-solo-card flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center p-6 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-solo-purple">SL</span>
          <span className="text-xl font-bold text-white">soloLeveling</span>
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="btn-outline text-sm">Login</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="inline-flex items-center gap-2 bg-solo-purple/20 border border-solo-purple/40 rounded-full px-4 py-2 mb-6">
            <span className="text-solo-purple text-sm font-semibold">RPG-Style Fitness Tracking</span>
            <span className="text-lg">⚡</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Level Up Your
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-solo-purple to-solo-blue"> Fitness</span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Tailored workout plans for men and women. Track daily progress, burn calories, earn XP, level up — and get personalized nutrition with zero deficiencies.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register" className="btn-primary text-lg px-8 py-4">
              Start Your Journey →
            </Link>
            <Link to="/login" className="btn-outline text-lg px-8 py-4">
              Continue Leveling
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full"
        >
          {[
            { icon: '⚡', title: 'XP & Leveling', desc: 'Earn XP, unlock ranks, level up like an RPG' },
            { icon: '🔥', title: 'Calorie Tracking', desc: 'Real-time calorie burn with MET-based formulas' },
            { icon: '💪', title: 'Smart Workouts', desc: 'Plans for all body types, M & F' },
            { icon: '🥗', title: 'Full Nutrition', desc: 'Complete diet plans with zero deficiencies' },
          ].map(f => (
            <div key={f.title} className="card text-left">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-white text-sm">{f.title}</h3>
              <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
