import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LevelCard from '../components/dashboard/LevelCard';
import RankProgressCard from '../components/dashboard/RankProgressCard';
import FeaturedPlans from '../components/plans/FeaturedPlans';
import { getProgressStats } from '../api/progress.api';
import { FireIcon, BoltIcon, CalendarDaysIcon, TrophyIcon } from '@heroicons/react/24/solid';
import Spinner from '../components/ui/Spinner';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProgressStats()
      .then(res => setStats(res.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{greeting}, {user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-500 text-sm mt-0.5">Ready to level up today?</p>
      </div>

      {/* Level Card */}
      <LevelCard />

      {/* Featured Plans */}
      <FeaturedPlans />

      {/* Rank Progression */}
      {user && <RankProgressCard level={user.level || 1} />}

      {/* Quick Stats */}
      {loading ? (
        <div className="flex justify-center py-6"><Spinner /></div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: FireIcon, label: 'Current Streak', value: `${stats.currentStreak} days`, color: 'text-orange-400' },
            { icon: BoltIcon, label: 'Total Workouts', value: stats.completedDays, color: 'text-solo-purple' },
            { icon: CalendarDaysIcon, label: 'Avg. Completion', value: `${stats.avgCompletion}%`, color: 'text-solo-blue' },
            { icon: TrophyIcon, label: 'Calories Burned', value: `${(stats.totalCalories / 1000).toFixed(1)}k`, color: 'text-solo-gold' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card text-center">
              <Icon className={`w-8 h-8 mx-auto mb-2 ${color}`} />
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      ) : null}

      {/* CTA Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {user?.activePlanId ? (
          <Link to="/workout" className="card hover:border-solo-purple transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-solo-purple/20 rounded-xl flex items-center justify-center text-2xl">💪</div>
              <div>
                <p className="font-bold text-white">Today's Workout</p>
                <p className="text-sm text-gray-400">{user.activePlanId?.name || 'Continue your plan'}</p>
              </div>
            </div>
          </Link>
        ) : (
          <Link to="/plans" className="card hover:border-solo-purple transition-all border-dashed">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-solo-purple/20 rounded-xl flex items-center justify-center text-2xl">🎯</div>
              <div>
                <p className="font-bold text-white">Choose a Plan</p>
                <p className="text-sm text-gray-400">Pick your workout plan to start</p>
              </div>
            </div>
          </Link>
        )}

        <Link to="/diet" className="card hover:border-solo-green transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-900/30 rounded-xl flex items-center justify-center text-2xl">🥗</div>
            <div>
              <p className="font-bold text-white">Diet Plan</p>
              <p className="text-sm text-gray-400">View your nutrition guide</p>
            </div>
          </div>
        </Link>

        <Link to="/goals" className="card hover:border-solo-gold transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-900/30 rounded-xl flex items-center justify-center text-2xl">🏆</div>
            <div>
              <p className="font-bold text-white">Goals</p>
              <p className="text-sm text-gray-400">Track your personal goals</p>
            </div>
          </div>
        </Link>

        <Link to="/progress" className="card hover:border-solo-blue transition-all">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-900/30 rounded-xl flex items-center justify-center text-2xl">📊</div>
            <div>
              <p className="font-bold text-white">Progress</p>
              <p className="text-sm text-gray-400">View your history & stats</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
