import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePlan } from '../context/PlanContext';
import ExerciseCard from '../components/workout/ExerciseCard';
import AlternativeDrawer from '../components/workout/AlternativeDrawer';
import LevelUpModal from '../components/ui/LevelUpModal';
import { createOrGetLog, updateExerciseLog, completeDay } from '../api/progress.api';
import { getPlanDay } from '../api/plan.api';
import { getDietPlanById } from '../api/diet.api';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';
import { ChevronLeftIcon, ChevronRightIcon, FireIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';

export default function WorkoutDay() {
  const { user, updateUser } = useAuth();
  const { currentWeek, setCurrentWeek, currentDay, setCurrentDay } = usePlan();
  const [log, setLog] = useState(null);
  const [dayData, setDayData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [altDrawer, setAltDrawer] = useState({ open: false, exerciseId: null });
  const [levelUpData, setLevelUpData] = useState(null);

  const planId = user?.activePlanId?._id || user?.activePlanId;
  const dietId = user?.activeDietPlanId?._id || user?.activeDietPlanId;
  const [dietPlan, setDietPlan] = useState(null);

  useEffect(() => {
    if (!planId) { setLoading(false); return; }
    setLoading(true);
    Promise.all([
      getPlanDay(planId, currentWeek, currentDay),
      createOrGetLog({ planId, weekNumber: currentWeek, dayNumber: currentDay }),
    ])
      .then(([dayRes, logRes]) => {
        setDayData(dayRes.data);
        setLog(logRes.data.log);
      })
      .catch(() => toast.error('Failed to load workout'))
      .finally(() => setLoading(false));
  }, [planId, currentWeek, currentDay]);

  useEffect(() => {
    if (!dietId) return;
    getDietPlanById(dietId).then(res => setDietPlan(res.data.plan)).catch(() => {});
  }, [dietId]);

  const handleToggle = async (exerciseLogId, updates) => {
    if (!log) return;
    try {
      const res = await updateExerciseLog(log._id, exerciseLogId, updates);
      setLog(prev => ({
        ...prev,
        totalCaloriesBurned: res.data.totalCaloriesBurned,
        completionPct: res.data.completionPct,
        exerciseLogs: prev.exerciseLogs.map(el =>
          el._id === exerciseLogId ? { ...el, ...res.data.exerciseLog } : el
        ),
      }));
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleAlternativeSelect = async (alt) => {
    const exerciseLog = log.exerciseLogs.find(el =>
      el.exercise._id === altDrawer.exerciseId || el.exercise === altDrawer.exerciseId
    );
    if (!exerciseLog) return;
    await handleToggle(exerciseLog._id, { usedAlternative: true, alternativeExerciseId: alt._id });
    toast.success(`Swapped to ${alt.name}`);
  };

  const handleCompleteDay = async () => {
    if (!log || completing) return;
    setCompleting(true);
    try {
      const res = await completeDay(log._id);
      updateUser({ xp: res.data.newXP, level: res.data.newLevel, currentStreak: res.data.currentStreak });
      if (res.data.leveledUp) {
        setLevelUpData(res.data);
      } else {
        toast.success(`+${res.data.xpEarned} XP! ${res.data.totalCaloriesBurned} calories burned 🔥`);
      }
      setLog(prev => ({ ...prev, isFullyCompleted: true, completionPct: 100 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete day');
    } finally {
      setCompleting(false);
    }
  };

  if (!planId) return (
    <div className="text-center py-16">
      <p className="text-gray-400 text-lg mb-4">No active plan selected</p>
      <a href="/plans" className="btn-primary">Choose a Plan</a>
    </div>
  );

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  const day = dayData?.day;
  const completedCount = log?.exerciseLogs.filter(el => el.isCompleted).length || 0;
  const totalCount = log?.exerciseLogs.length || 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5 pb-32">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-bold text-white">{day?.title || 'Workout Day'}</h1>
          <span className="text-sm text-gray-400">Week {currentWeek} · Day {currentDay}</span>
        </div>
        <p className="text-gray-400 text-sm">{day?.focus}</p>
      </div>

      {/* Week/Day Selector */}
      <div className="flex items-center gap-2">
        <button onClick={() => setCurrentDay(d => Math.max(1, d - 1))} className="p-2 rounded-lg hover:border-solo-purple transition-colors" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <ChevronLeftIcon className="w-4 h-4 text-theme-muted" />
        </button>
        <div className="flex gap-1 overflow-x-auto flex-1">
          {Array.from({ length: 7 }, (_, i) => i + 1).map(d => (
            <button key={d} onClick={() => setCurrentDay(d)}
              className={`flex-shrink-0 w-9 h-9 rounded-lg text-sm font-semibold transition-all ${
                d === currentDay ? 'bg-solo-purple text-white' : 'text-theme-muted hover:bg-solo-purple/30'
              }`}
              style={d !== currentDay ? { background: 'var(--bg-border)' } : {}}
            >
              {d}
            </button>
          ))}
        </div>
        <button onClick={() => setCurrentDay(d => Math.min(7, d + 1))} className="p-2 rounded-lg hover:border-solo-purple transition-colors" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <ChevronRightIcon className="w-4 h-4 text-theme-muted" />
        </button>
      </div>

      {day?.isRestDay ? (
        <div className="card text-center py-12">
          <p className="text-5xl mb-4">😴</p>
          <h2 className="text-xl font-bold text-white">Rest Day</h2>
          <p className="text-gray-400 mt-2">Recovery is part of the process. Stay hydrated!</p>
        </div>
      ) : (
        <>
          {/* Progress bar */}
          <div className="card">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">{completedCount}/{totalCount} exercises done</span>
              <span className="text-sm font-semibold text-solo-purple">{pct}%</span>
            </div>
            <div className="w-full rounded-full h-2.5" style={{ background: 'var(--bg-border)' }}>
              <motion.div
                className="h-full bg-gradient-to-r from-solo-purple to-solo-blue rounded-full"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1"><FireIcon className="w-3 h-3 text-orange-400" />{log?.totalCaloriesBurned || 0} kcal burned</span>
              {log?.isFullyCompleted && <span className="text-green-400 flex items-center gap-1"><CheckCircleIcon className="w-3 h-3" />Completed!</span>}
            </div>
          </div>

          {/* Exercise List */}
          <div className="space-y-4">
            {day?.exercises?.map((planEx, idx) => {
              const exLog = log?.exerciseLogs.find(el =>
                (el.exercise?._id || el.exercise)?.toString() === (planEx.exercise?._id || planEx.exercise)?.toString()
              );
              return (
                <ExerciseCard
                  key={idx}
                  exercise={planEx.exercise}
                  planExercise={planEx}
                  logEntry={exLog}
                  onToggle={(exerciseLogId, updates) => handleToggle(exerciseLogId || exLog?._id, updates)}
                  onAlternativeRequest={(exId) => setAltDrawer({ open: true, exerciseId: exId })}
                  disabled={log?.isFullyCompleted}
                />
              );
            })}
          </div>
        </>
      )}

      {/* Complete Day button - sticky bottom */}
      {!day?.isRestDay && !log?.isFullyCompleted && (
        <div className="fixed bottom-20 md:bottom-6 left-0 right-0 px-4 md:left-64">
          <button
            onClick={handleCompleteDay}
            disabled={completing || pct < 50}
            className="w-full btn-primary py-4 text-lg shadow-lg disabled:opacity-40"
          >
            {completing ? 'Completing...' : pct < 50 ? `Complete more exercises first (${pct}%)` : `Complete Day (+${dayData?.xpPerDay || 50} XP)`}
          </button>
        </div>
      )}

      {/* Today's Nutrition Panel */}
      {dietPlan && !day?.isRestDay && (
        <DietPanel dietPlan={dietPlan} dayNumber={currentDay} />
      )}

      <AlternativeDrawer
        exerciseId={altDrawer.exerciseId}
        isOpen={altDrawer.open}
        onClose={() => setAltDrawer({ open: false, exerciseId: null })}
        onSelect={handleAlternativeSelect}
      />

      <LevelUpModal data={levelUpData} onClose={() => setLevelUpData(null)} />
    </div>
  );
}

function DietPanel({ dietPlan, dayNumber }) {
  const [expanded, setExpanded] = useState(false);
  // Rotate meals by day so each day feels different (cycle through meals)
  const meals = dietPlan.meals || [];
  const todayMeals = meals.length > 0 ? meals : [];

  return (
    <div className="card border border-green-500/30 bg-green-900/5">
      <button
        className="w-full flex items-center justify-between"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-green-900/40 flex items-center justify-center">
            <span className="text-green-400 text-sm">🥗</span>
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-white text-sm">Today's Nutrition</h3>
            <p className="text-xs text-gray-500">{dietPlan.name} · {dietPlan.calorieTarget} kcal target</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex gap-3 text-xs text-gray-400">
            <span className="text-blue-400 font-medium">{dietPlan.proteinTarget}g P</span>
            <span className="text-yellow-400 font-medium">{dietPlan.carbTarget}g C</span>
            <span className="text-red-400 font-medium">{dietPlan.fatTarget}g F</span>
          </div>
          <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </button>

      {/* Macro bar */}
      <div className="mt-3 flex gap-2 sm:hidden text-xs text-gray-400">
        <span className="text-blue-400 font-medium">{dietPlan.proteinTarget}g Protein</span>
        <span>·</span>
        <span className="text-yellow-400 font-medium">{dietPlan.carbTarget}g Carbs</span>
        <span>·</span>
        <span className="text-red-400 font-medium">{dietPlan.fatTarget}g Fat</span>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {todayMeals.map((meal, i) => (
                <div key={i} className="rounded-xl p-3" style={{ background: 'var(--bg-border)' }}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-white text-sm">{meal.mealName}</p>
                      {meal.time && <p className="text-xs text-gray-500">{meal.time}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-green-400">{meal.totalCalories || meal.items?.reduce((s, it) => s + (it.calories || 0), 0)} kcal</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {meal.items?.map((item, j) => (
                      <div key={j} className="flex items-center gap-2">
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt={item.name}
                            className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                            onError={e => { e.target.style.display = 'none'; }} />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-2">
                            <p className="text-xs text-gray-300 truncate">{item.name}</p>
                            <p className="text-xs text-gray-500 flex-shrink-0">{item.quantity}</p>
                          </div>
                          <div className="flex gap-2 text-xs text-gray-600">
                            <span>{item.calories}kcal</span>
                            <span className="text-blue-400">{item.protein}g P</span>
                            <span className="text-yellow-400">{item.carbs}g C</span>
                            <span className="text-red-400">{item.fats}g F</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {dietPlan.notes && (
                <div className="text-xs text-gray-500 italic border-t border-solo-border pt-2">
                  {dietPlan.notes}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-solo-border">
                <span>Hydration goal: {dietPlan.hydrationLiters}L water</span>
                <a href="/diet" className="text-solo-purple hover:text-purple-400">Full diet plan →</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
