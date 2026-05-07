import { useState, useEffect, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLogs, getProgressStats } from '../api/progress.api';
import CalendarHeatmap from '../components/progress/CalendarHeatmap';
import { getXPProgress, getLevelTitle } from '../utils/xp.utils';
import Spinner from '../components/ui/Spinner';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { FireIcon, BoltIcon, TrophyIcon } from '@heroicons/react/24/solid';
import { ThemeContext } from '../context/ThemeContext';

export default function Progress() {
  const { user } = useAuth();
  const { isDark } = useContext(ThemeContext);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getLogs(), getProgressStats()])
      .then(([logsRes, statsRes]) => {
        setLogs(logsRes.data.logs);
        setStats(statsRes.data.stats);
      })
      .finally(() => setLoading(false));
  }, []);

  const xpData = user ? getXPProgress(user.xp) : null;
  const levelTitle = user ? getLevelTitle(user.level) : '';

  const weeklyData = logs.reduce((acc, log) => {
    const week = `Wk${log.weekNumber}`;
    const existing = acc.find(a => a.week === week);
    if (existing) existing.calories += log.totalCaloriesBurned || 0;
    else acc.push({ week, calories: log.totalCaloriesBurned || 0 });
    return acc;
  }, []).slice(-8);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  // Theme-aware colors
  const cardBg      = isDark ? '#12121a' : '#ffffff';
  const cardBorder  = isDark ? '#1e1e2e' : '#e2e8f0';
  const titleClr    = isDark ? '#ffffff' : '#111827';
  const subClr      = isDark ? '#6b7280' : '#9ca3af';
  const tickClr     = isDark ? '#6b7280' : '#9ca3af';
  const tooltipBg   = isDark ? '#1e1e2e' : '#ffffff';
  const tooltipBdr  = isDark ? '#2e2e45' : '#e2e8f0';
  const tooltipClr  = isDark ? '#ffffff' : '#111827';
  const gridClr     = isDark ? '#1e1e2e' : '#f0f0f5';
  const barColor    = '#7c3aed';
  const barHover    = '#a78bfa';
  const progressBg  = isDark ? '#1e1e2e' : '#e9e9f2';

  return (
    <div className="space-y-6">
      <h1 style={{ color: titleClr }} className="text-2xl font-bold">Your Progress</h1>

      {/* Level Progress */}
      {user && xpData && (
        <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, padding: 20 }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-solo-purple font-semibold">{levelTitle}</p>
              <p style={{ color: titleClr }} className="text-3xl font-black">Level {xpData.currentLevel}</p>
            </div>
            <div className="text-right">
              <p style={{ color: subClr }} className="text-sm">{xpData.xpInLevel.toLocaleString()} XP</p>
              <p style={{ color: subClr }} className="text-xs">{xpData.xpNeededForNext.toLocaleString()} to next</p>
            </div>
          </div>
          <div style={{ background: progressBg }} className="w-full rounded-full h-3">
            <div className="bg-gradient-to-r from-solo-purple to-solo-blue h-3 rounded-full transition-all"
              style={{ width: `${xpData.pct}%` }} />
          </div>
          <p style={{ color: subClr }} className="text-xs mt-1">{xpData.pct}%</p>
        </div>
      )}

      {/* Stats Row */}
      {stats && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: <FireIcon className="w-6 h-6 text-orange-400 mx-auto mb-1" />, value: stats.currentStreak, label: 'Day Streak' },
            { icon: <BoltIcon className="w-6 h-6 text-solo-purple mx-auto mb-1" />, value: stats.completedDays, label: 'Workouts' },
            { icon: <TrophyIcon className="w-6 h-6 text-solo-gold mx-auto mb-1" />, value: stats.longestStreak, label: 'Best Streak' },
          ].map(({ icon, value, label }) => (
            <div key={label} style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, padding: 20 }} className="text-center">
              {icon}
              <p style={{ color: titleClr }} className="text-xl font-bold">{value}</p>
              <p style={{ color: subClr }} className="text-xs">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Calendar Heatmap */}
      <CalendarHeatmap logs={logs} />

      {/* Weekly Calorie Chart */}
      {weeklyData.length > 0 && (
        <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 12, padding: 20 }}>
          <div className="flex items-center justify-between mb-6">
            <h3 style={{ color: titleClr }} className="font-semibold">Weekly Calories Burned</h3>
            <span style={{ color: subClr }} className="text-xs">
              {weeklyData.reduce((s, d) => s + d.calories, 0).toLocaleString()} kcal total
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            {weeklyData.length < 3 ? (
              <BarChart data={weeklyData} barCategoryGap="40%" margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={gridClr} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: tickClr, fontSize: 12 }}
                  axisLine={false} tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: tickClr, fontSize: 12 }}
                  axisLine={false} tickLine={false}
                  tickCount={4}
                  tickFormatter={v => `${Math.round(v)}`}
                  domain={[0, dataMax => Math.ceil(Math.max(dataMax, 50) * 1.3 / 10) * 10]}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBdr}`,
                    borderRadius: 8,
                    color: tooltipClr,
                    fontSize: 12,
                    padding: '8px 12px',
                  }}
                  labelStyle={{ color: tooltipClr, fontWeight: 600, marginBottom: 4 }}
                  formatter={v => [`${Math.round(v)} kcal`, 'Calories']}
                  cursor={{ fill: isDark ? 'rgba(124,58,237,0.08)' : 'rgba(124,58,237,0.05)' }}
                />
                <Bar dataKey="calories" radius={[6, 6, 0, 0]} maxBarSize={60}>
                  {weeklyData.map((_, i) => (
                    <Cell key={i} fill={barColor} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <AreaChart data={weeklyData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridClr} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: tickClr, fontSize: 12 }}
                  axisLine={false} tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: tickClr, fontSize: 12 }}
                  axisLine={false} tickLine={false}
                  tickCount={4}
                  tickFormatter={v => `${Math.round(v)}`}
                  domain={[0, dataMax => Math.ceil(Math.max(dataMax, 50) * 1.25 / 10) * 10]}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBdr}`,
                    borderRadius: 8,
                    color: tooltipClr,
                    fontSize: 12,
                    padding: '8px 12px',
                  }}
                  labelStyle={{ color: tooltipClr, fontWeight: 600, marginBottom: 4 }}
                  formatter={v => [`${Math.round(v)} kcal`, 'Calories']}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke={barColor}
                  strokeWidth={2.5}
                  fill="url(#calGrad)"
                  dot={{ fill: barColor, r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: barHover, strokeWidth: 0 }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
