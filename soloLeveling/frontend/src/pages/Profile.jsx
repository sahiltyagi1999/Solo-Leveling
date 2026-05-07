import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMeasurements, updateProfile } from '../api/user.api';
import { getXPProgress, getLevelTitle } from '../utils/xp.utils';
import toast from 'react-hot-toast';
import { UserCircleIcon } from '@heroicons/react/24/outline';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [editMeasure, setEditMeasure] = useState(false);
  const [saving, setSaving] = useState(false);
  const [meas, setMeas] = useState({
    weight: user?.measurements?.weight || '',
    height: user?.measurements?.height || '',
    chest: user?.measurements?.chest || '',
    waist: user?.measurements?.waist || '',
    hips: user?.measurements?.hips || '',
    bodyFatPct: user?.measurements?.bodyFatPct || '',
  });

  const xpData = user ? getXPProgress(user.xp) : null;
  const levelTitle = user ? getLevelTitle(user.level) : '';

  const handleSaveMeasurements = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(Object.entries(meas).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]));
      await updateMeasurements(payload);
      updateUser({ measurements: payload });
      toast.success('Measurements updated!');
      setEditMeasure(false);
    } catch { toast.error('Failed to update'); } finally { setSaving(false); }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="card flex items-center gap-5">
        <div className="w-20 h-20 bg-gradient-to-br from-solo-purple to-solo-blue rounded-2xl flex items-center justify-center">
          <UserCircleIcon className="w-12 h-12 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-solo-purple">{levelTitle}</p>
          <p className="text-gray-400 text-sm">{user.email}</p>
        </div>
      </div>

      {/* Level & XP */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-white">Level {xpData?.currentLevel}</p>
          <p className="text-sm text-gray-400">{user.xp.toLocaleString()} total XP</p>
        </div>
        <div className="w-full rounded-full h-3" style={{ background: 'var(--bg-border)' }}>
          <div className="bg-gradient-to-r from-solo-purple to-solo-blue h-3 rounded-full"
            style={{ width: `${xpData?.pct}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { label: 'Workouts', value: user.totalWorkoutsCompleted },
            { label: 'Best Streak', value: `${user.longestStreak}d` },
            { label: 'Calories', value: `${((user.totalCaloriesBurned || 0) / 1000).toFixed(1)}k` },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-border)' }}>
              <p className="font-bold text-theme-base">{value}</p>
              <p className="text-xs text-theme-muted">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Measurements */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white">Body Measurements</h2>
          <button onClick={() => setEditMeasure(v => !v)} className="text-sm text-solo-purple hover:underline">
            {editMeasure ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editMeasure ? (
          <form onSubmit={handleSaveMeasurements} className="grid grid-cols-2 gap-3">
            {[
              ['weight', 'Weight (kg)'], ['height', 'Height (cm)'],
              ['chest', 'Chest (cm)'], ['waist', 'Waist (cm)'],
              ['hips', 'Hips (cm)'], ['bodyFatPct', 'Body Fat %'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1">{label}</label>
                <input type="number" value={meas[key]} onChange={e => setMeas(p => ({ ...p, [key]: e.target.value }))}
                  className="input-field" placeholder={label} />
              </div>
            ))}
            <button type="submit" disabled={saving} className="col-span-2 btn-primary">
              {saving ? 'Saving...' : 'Save Measurements'}
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Weight', user.measurements?.weight, 'kg'],
              ['Height', user.measurements?.height, 'cm'],
              ['Chest', user.measurements?.chest, 'cm'],
              ['Waist', user.measurements?.waist, 'cm'],
              ['Hips', user.measurements?.hips, 'cm'],
              ['Body Fat', user.measurements?.bodyFatPct, '%'],
            ].map(([label, val, unit]) => (
              <div key={label} className="rounded-lg p-3" style={{ background: 'var(--bg-border)' }}>
                <p className="text-xs text-theme-muted">{label}</p>
                <p className="font-semibold text-theme-base">{val ? `${val}${unit}` : '—'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout */}
      <button onClick={logout} className="w-full btn-outline text-red-400 border-red-400/40 hover:bg-red-400/10 hover:border-red-400">
        Log Out
      </button>
    </div>
  );
}
