import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getGoalPlans } from '../api/goalplan.api';
import { setActivePlan, setActiveDiet } from '../api/user.api';
import toast from 'react-hot-toast';
import Spinner from '../components/ui/Spinner';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, CheckCircleIcon, BoltIcon, FireIcon, HeartIcon, StarIcon, TrophyIcon, ArrowsRightLeftIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import FeaturedPlans from '../components/plans/FeaturedPlans';

const GOAL_META = {
  'muscle-gain':  { label: 'Muscle Gain',   icon: BoltIcon,             color: 'text-blue-400',   bg: 'bg-blue-900/30',   border: 'border-blue-500/40' },
  'lean-muscle':  { label: 'Lean Muscle',    icon: StarIcon,             color: 'text-purple-400', bg: 'bg-purple-900/30', border: 'border-purple-500/40' },
  'weight-loss':  { label: 'Weight Loss',    icon: FireIcon,             color: 'text-orange-400', bg: 'bg-orange-900/30', border: 'border-orange-500/40' },
  'bulk':         { label: 'Bulk / Mass',    icon: TrophyIcon,           color: 'text-yellow-400', bg: 'bg-yellow-900/30', border: 'border-yellow-500/40' },
  'endurance':    { label: 'Endurance',      icon: HeartIcon,            color: 'text-green-400',  bg: 'bg-green-900/30',  border: 'border-green-500/40' },
  'flexibility':  { label: 'Flexibility',    icon: ArrowsRightLeftIcon,  color: 'text-teal-400',   bg: 'bg-teal-900/30',   border: 'border-teal-500/40' },
};

const DIFF_COLORS = {
  beginner:     'text-green-400 bg-green-900/30',
  intermediate: 'text-yellow-400 bg-yellow-900/30',
  advanced:     'text-red-400 bg-red-900/30',
};

export default function PlanSelection() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [goalPlans, setGoalPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(null);
  const [expandedGoal, setExpandedGoal] = useState(null);
  const [expandedBodyType, setExpandedBodyType] = useState(null);
  const [filter, setFilter] = useState({ gender: user?.gender || '', difficulty: '' });

  useEffect(() => {
    setLoading(true);
    getGoalPlans(filter)
      .then(res => {
        setGoalPlans(res.data.goalPlans);
        // Auto-expand first section
        if (res.data.goalPlans.length > 0 && !expandedGoal) {
          setExpandedGoal(res.data.goalPlans[0].goalType);
        }
      })
      .catch(() => toast.error('Failed to load plans'))
      .finally(() => setLoading(false));
  }, [filter]);

  // Group by goalType
  const grouped = goalPlans.reduce((acc, gp) => {
    if (!acc[gp.goalType]) acc[gp.goalType] = [];
    acc[gp.goalType].push(gp);
    return acc;
  }, {});

  const selectPlan = async (goalPlan) => {
    setSelecting(goalPlan._id);
    try {
      if (goalPlan.workoutPlanId?._id) {
        await setActivePlan(goalPlan.workoutPlanId._id);
      }
      if (goalPlan.dietPlanId?._id) {
        await setActiveDiet(goalPlan.dietPlanId._id);
        toast.success(`"${goalPlan.title}" selected! Diet auto-assigned.`);
      } else {
        toast.success(`"${goalPlan.title}" selected!`);
      }
      updateUser({ activePlanId: goalPlan.workoutPlanId, activeDietPlanId: goalPlan.dietPlanId });
      navigate('/workout');
    } catch {
      toast.error('Failed to select plan');
    } finally {
      setSelecting(null);
    }
  };

  const isActive = (goalPlan) => {
    const activeId = user?.activePlanId?._id || user?.activePlanId;
    const planId = goalPlan.workoutPlanId?._id || goalPlan.workoutPlanId;
    return activeId && planId && activeId.toString() === planId.toString();
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Choose Your Goal</h1>
        <p className="text-gray-400">Pick the goal that matches your body and ambition. Each plan includes a matched workout + diet.</p>
      </div>

      {/* ── Legendary Plans ──────────────────────────────── */}
      <div>
        <div className="mb-1">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-600">Legendary</span>
        </div>
        <FeaturedPlans />
      </div>

      <div className="border-t border-[#1e1e2e]" />

      {/* ── Goal-based Plans ─────────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold text-white mb-3">All Plans</h2>
        <div className="flex flex-wrap gap-3">
          <select value={filter.gender} onChange={e => setFilter(p => ({ ...p, gender: e.target.value }))}
            className="input-field w-auto">
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <select value={filter.difficulty} onChange={e => setFilter(p => ({ ...p, difficulty: e.target.value }))}
            className="input-field w-auto">
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([goalType, plans]) => {
            const meta = GOAL_META[goalType] || { label: goalType, icon: BoltIcon, color: 'text-gray-400', bg: 'bg-gray-900/30', border: 'border-gray-500/40' };
            const Icon = meta.icon;
            const isExpanded = expandedGoal === goalType;

            return (
              <div key={goalType} className={`card border ${meta.border}`}>
                {/* Goal Section Header */}
                <button
                  className="w-full flex items-center justify-between"
                  onClick={() => setExpandedGoal(isExpanded ? null : goalType)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${meta.bg}`}>
                      <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>
                    <div className="text-left">
                      <h2 className={`font-bold text-lg ${meta.color}`}>{meta.label}</h2>
                      <p className="text-xs text-gray-500">{plans.length} plan{plans.length !== 1 ? 's' : ''} available</p>
                    </div>
                  </div>
                  <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {plans.map(gp => (
                          <GoalPlanCard
                            key={gp._id}
                            goalPlan={gp}
                            meta={meta}
                            active={isActive(gp)}
                            selecting={selecting === gp._id}
                            expandedBodyType={expandedBodyType}
                            setExpandedBodyType={setExpandedBodyType}
                            onSelect={() => selectPlan(gp)}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {Object.keys(grouped).length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400">No plans found for the selected filters.</p>
              <button onClick={() => setFilter({ gender: '', difficulty: '' })} className="mt-3 btn-primary px-4 py-2 text-sm">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function GoalPlanCard({ goalPlan, meta, active, selecting, expandedBodyType, setExpandedBodyType, onSelect }) {
  const bodyKey = goalPlan._id + '-body';
  const showBody = expandedBodyType === bodyKey;

  const workout = goalPlan.workoutPlanId;
  const diet = goalPlan.dietPlanId;

  return (
    <div className={`rounded-xl border p-4 space-y-3 transition-all ${active ? 'border-green-500 bg-green-900/10' : 'border-solo-border bg-solo-card'}`}>
      {/* Image + Title */}
      <div className="flex gap-3">
        <img
          src={goalPlan.imageUrl || `https://placehold.co/80x80/12121a/7c3aed?text=${encodeURIComponent(meta.label[0])}`}
          alt={goalPlan.title}
          onError={e => { e.target.src = `https://placehold.co/80x80/12121a/7c3aed?text=${encodeURIComponent(meta.label[0])}`; }}
          className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
        />
        <div className="min-w-0">
          <h3 className="font-bold text-white text-sm leading-tight">{goalPlan.title}</h3>
          <div className="flex flex-wrap gap-1 mt-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DIFF_COLORS[goalPlan.difficulty]}`}>
              {goalPlan.difficulty}
            </span>
            <span className="text-xs text-gray-400 bg-solo-border rounded-full px-2 py-0.5">
              {goalPlan.gender === 'male' ? '♂' : goalPlan.gender === 'female' ? '♀' : '⚥'}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-400 leading-relaxed">{goalPlan.description}</p>

      {/* Calorie & Protein info */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-solo-border rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500">Calorie adj.</p>
          <p className="text-xs font-semibold text-white truncate">{goalPlan.calorieAdjustment || '—'}</p>
        </div>
        <div className="bg-solo-border rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500">Protein target</p>
          <p className="text-xs font-semibold text-white">{goalPlan.proteinMultiplier}g / kg</p>
        </div>
      </div>

      {/* Linked workout + diet pills */}
      <div className="space-y-1">
        {workout && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <BoltIcon className="w-3 h-3 text-blue-400 flex-shrink-0" />
            <span className="truncate">{workout.name}</span>
            <span className="text-gray-600 flex-shrink-0">{workout.durationWeeks}w · {workout.daysPerWeek}d/wk</span>
          </div>
        )}
        {diet && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <HeartIcon className="w-3 h-3 text-green-400 flex-shrink-0" />
            <span className="truncate">{diet.name}</span>
            <span className="text-gray-600 flex-shrink-0">{diet.calorieTarget} kcal</span>
          </div>
        )}
      </div>

      {/* Focus muscles tags */}
      {goalPlan.focusMuscles?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {goalPlan.focusMuscles.slice(0, 5).map(m => (
            <span key={m} className={`text-xs px-2 py-0.5 rounded-full ${meta.bg} ${meta.color}`}>{m}</span>
          ))}
          {goalPlan.focusMuscles.length > 5 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-solo-border text-gray-500">+{goalPlan.focusMuscles.length - 5}</span>
          )}
        </div>
      )}

      {/* Body type guidance toggle */}
      {goalPlan.bodyTypes?.length > 0 && (
        <div>
          <button
            onClick={() => setExpandedBodyType(showBody ? null : bodyKey)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors"
          >
            <ChevronDownIcon className={`w-3 h-3 transition-transform ${showBody ? 'rotate-180' : ''}`} />
            Body type guidance
          </button>
          <AnimatePresence initial={false}>
            {showBody && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-2 space-y-2">
                  {goalPlan.bodyTypes.map((bt, i) => (
                    <div key={i} className="bg-solo-border rounded-lg p-2">
                      <p className="text-xs font-semibold text-white capitalize">{bt.type}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{bt.description}</p>
                      {bt.adjustments && (
                        <p className={`text-xs mt-1 ${meta.color}`}>
                          <span className="font-medium">Adjust:</span> {bt.adjustments}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* XP reward */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-solo-gold font-semibold">+{goalPlan.totalXPReward} XP on completion</span>
        {active && <span className="text-xs text-green-400 flex items-center gap-1"><CheckCircleSolid className="w-3 h-3" />Active</span>}
      </div>

      {/* Select button */}
      <button
        onClick={onSelect}
        disabled={selecting || active}
        className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all ${
          active ? 'bg-green-700 text-white cursor-default' : 'btn-primary'
        }`}
      >
        {selecting ? 'Selecting...' : active ? '✓ Active Plan' : 'Start This Plan'}
      </button>
    </div>
  );
}
