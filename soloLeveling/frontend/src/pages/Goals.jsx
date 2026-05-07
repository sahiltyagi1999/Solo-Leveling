import { useState, useEffect } from 'react';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../api/goal.api';
import LevelUpModal from '../components/ui/LevelUpModal';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, CheckCircleIcon, PencilIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckSolid } from '@heroicons/react/24/solid';
import { useAuth } from '../context/AuthContext';

const GOAL_TYPES = ['weight', 'strength', 'endurance', 'habit', 'custom'];
const TYPE_ICONS = { weight: '⚖️', strength: '💪', endurance: '🏃', habit: '📅', custom: '🎯' };

export default function Goals() {
  const { updateUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [levelUpData, setLevelUpData] = useState(null);
  const [form, setForm] = useState({ title: '', type: 'custom', targetValue: '', currentValue: '', unit: '', deadline: '', xpReward: 100 });

  useEffect(() => {
    getGoals().then(res => setGoals(res.data.goals)).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createGoal(form);
      setGoals(prev => [res.data.goal, ...prev]);
      setShowForm(false);
      setForm({ title: '', type: 'custom', targetValue: '', currentValue: '', unit: '', deadline: '', xpReward: 100 });
      toast.success('Goal created!');
    } catch { toast.error('Failed to create goal'); }
  };

  const handleComplete = async (goal) => {
    try {
      const res = await updateGoal(goal._id, { isCompleted: true, currentValue: goal.targetValue });
      setGoals(prev => prev.map(g => g._id === goal._id ? res.data.goal : g));
      if (res.data.leveledUp) {
        setLevelUpData({ newLevel: res.data.newLevel, xpEarned: goal.xpReward, streakBonus: 0, currentStreak: 0, totalCaloriesBurned: 0 });
        updateUser({ level: res.data.newLevel });
      } else {
        toast.success(`Goal completed! +${goal.xpReward} XP 🏆`);
      }
    } catch { toast.error('Failed to update goal'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteGoal(id);
      setGoals(prev => prev.filter(g => g._id !== id));
      toast.success('Goal removed');
    } catch { toast.error('Failed to delete'); }
  };

  const active = goals.filter(g => !g.isCompleted);
  const completed = goals.filter(g => g.isCompleted);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Goals</h1>
        <button onClick={() => setShowForm(v => !v)} className="btn-primary flex items-center gap-2">
          <PlusIcon className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="card space-y-4">
          <h3 className="font-bold text-white">New Goal</h3>
          <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            className="input-field" placeholder="Goal title" required />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input-field">
              {GOAL_TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t}</option>)}
            </select>
            <input value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
              className="input-field" placeholder="Unit (kg, reps, days...)" />
            <input type="number" value={form.currentValue} onChange={e => setForm(p => ({ ...p, currentValue: e.target.value }))}
              className="input-field" placeholder="Current value" />
            <input type="number" value={form.targetValue} onChange={e => setForm(p => ({ ...p, targetValue: e.target.value }))}
              className="input-field" placeholder="Target value" />
            <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
              className="input-field" />
            <input type="number" value={form.xpReward} onChange={e => setForm(p => ({ ...p, xpReward: Number(e.target.value) }))}
              className="input-field" placeholder="XP reward" min={0} />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1">Create Goal</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : (
        <>
          {/* Active Goals */}
          <div className="space-y-3">
            <h2 className="font-semibold text-gray-400">{active.length} Active Goals</h2>
            {active.length === 0 ? (
              <div className="card text-center py-8">
                <p className="text-gray-500">No active goals. Add one to start earning XP!</p>
              </div>
            ) : active.map(goal => (
              <div key={goal._id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{TYPE_ICONS[goal.type]}</span>
                    <div>
                      <p className="font-semibold text-white">{goal.title}</p>
                      {goal.targetValue && (
                        <p className="text-sm text-gray-400">
                          {goal.currentValue || 0} / {goal.targetValue} {goal.unit}
                        </p>
                      )}
                      {goal.deadline && (
                        <p className="text-xs text-gray-500">Due: {new Date(goal.deadline).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-solo-gold bg-solo-gold/10 px-2 py-0.5 rounded-full">+{goal.xpReward} XP</span>
                    <button onClick={() => handleComplete(goal)} title="Mark complete">
                      <CheckCircleIcon className="w-6 h-6 text-gray-400 hover:text-green-400 transition-colors" />
                    </button>
                    <button onClick={() => handleDelete(goal._id)} title="Delete">
                      <TrashIcon className="w-5 h-5 text-gray-500 hover:text-red-400 transition-colors" />
                    </button>
                  </div>
                </div>
                {goal.targetValue > 0 && (
                  <div className="mt-3 w-full rounded-full h-1.5" style={{ background: 'var(--bg-border)' }}>
                    <div className="h-full bg-solo-purple rounded-full" style={{ width: `${Math.min((goal.currentValue / goal.targetValue) * 100, 100)}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Completed Goals */}
          {completed.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-semibold text-gray-400">{completed.length} Completed</h2>
              {completed.map(goal => (
                <div key={goal._id} className="card opacity-60">
                  <div className="flex items-center gap-3">
                    <CheckSolid className="w-6 h-6 text-green-400" />
                    <span className="text-2xl">{TYPE_ICONS[goal.type]}</span>
                    <p className="text-gray-300 line-through">{goal.title}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <LevelUpModal data={levelUpData} onClose={() => setLevelUpData(null)} />
    </div>
  );
}
