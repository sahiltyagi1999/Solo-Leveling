import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDietPlanById, getDietPlans } from '../api/diet.api';
import MacroDonut from '../components/diet/MacroDonut';
import Spinner from '../components/ui/Spinner';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

export default function DietPlan() {
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const dietId = user?.activeDietPlanId?._id || user?.activeDietPlanId;
    if (dietId) {
      getDietPlanById(dietId)
        .then(res => setPlan(res.data.plan))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      // Auto-find based on gender
      getDietPlans({ gender: user?.gender })
        .then(res => {
          if (res.data.plans.length > 0) {
            return getDietPlanById(res.data.plans[0]._id);
          }
        })
        .then(res => res && setPlan(res.data.plan))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;
  if (!plan) return (
    <div className="text-center py-16">
      <p className="text-5xl mb-4">🥗</p>
      <p className="text-gray-400">Select a workout plan to get a matched diet plan</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{plan.name}</h1>
        <p className="text-gray-400 text-sm capitalize">{plan.goal?.replace('-', ' ')} · {plan.gender}</p>
      </div>

      {/* Macro Overview */}
      <div className="card">
        <h2 className="font-bold text-white mb-4 text-center">Daily Macro Targets</h2>
        <MacroDonut protein={plan.proteinTarget} carbs={plan.carbTarget} fats={plan.fatTarget} calories={plan.calorieTarget} />
        <div className="mt-4 p-3 rounded-lg text-sm text-center" style={{ background: 'var(--bg-border)' }}>
          <p className="text-theme-muted">💧 Hydration Goal: <span className="text-solo-blue font-semibold">{plan.hydrationLiters}L / day</span></p>
        </div>
      </div>

      {/* Notes */}
      {plan.notes && (
        <div className="card bg-solo-purple/10 border-solo-purple">
          <p className="text-sm text-gray-300">{plan.notes}</p>
        </div>
      )}

      {/* Meal Plans */}
      <div className="space-y-3">
        <h2 className="font-bold text-white">Daily Meal Plan</h2>
        {plan.meals?.map((meal, idx) => (
          <div key={idx} className="card">
            <button
              className="w-full flex items-center justify-between"
              onClick={() => setExpanded(expanded === idx ? null : idx)}
            >
              <div className="text-left">
                <p className="font-semibold text-white">{meal.mealName}</p>
                <p className="text-xs text-gray-400">{meal.time} · {meal.totalCalories} kcal · P:{meal.totalProtein}g C:{meal.totalCarbs}g F:{meal.totalFats}g</p>
              </div>
              <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${expanded === idx ? 'rotate-180' : ''}`} />
            </button>

            {expanded === idx && (
              <div className="mt-4 space-y-3 border-t border-solo-border pt-4">
                {meal.items?.map((item, i) => (
                  <div key={i} className="flex justify-between items-start text-sm">
                    <div>
                      <p className="text-white font-medium">{item.name}</p>
                      <p className="text-gray-500">{item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white">{item.calories} kcal</p>
                      <p className="text-xs text-gray-500">P:{item.protein}g C:{item.carbs}g F:{item.fats}g</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Micronutrient Goals */}
      {plan.dailyMicroGoals && (
        <div className="card">
          <h2 className="font-bold text-white mb-4">Daily Micronutrient Targets</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(plan.dailyMicroGoals).filter(([, v]) => v).map(([key, val]) => (
              <div key={key} className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-border)' }}>
                <p className="text-theme-base font-semibold text-sm">{val}{key === 'vitaminD' ? ' IU' : key === 'omega3' ? 'g' : key.startsWith('vitamin') ? 'mcg' : 'mg'}</p>
                <p className="text-xs text-theme-muted mt-0.5">{key.replace('vitamin', 'Vit. ').replace(/([A-Z])/g, ' $1').trim()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
