import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getPlans } from '../../api/plan.api';
import { setActivePlan } from '../../api/user.api';
import toast from 'react-hot-toast';

// Static metadata for the two iconic plans — shown when slugs are found in Atlas
const ICONIC_META = {
  'saitama-plan': {
    accentColor: '#facc15',          // yellow – "hero" gold
    accentBg: 'rgba(250,204,21,0.06)',
    accentBorder: 'rgba(250,204,21,0.18)',
    badge: '100 · 100 · 100 · 10km',
    badgeColor: '#facc15',
    tagline: 'Become a hero for fun.',
    tags: ['No Rest Days', 'Endurance', 'Bodyweight', 'Legendary'],
    // Unsplash hero-training photo
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700&fit=crop&q=80',
    character: 'Saitama',
    universe: 'One Punch Man',
  },
  'sung-jin-woo-plan': {
    accentColor: '#a78bfa',          // violet – shadow monarch
    accentBg: 'rgba(167,139,250,0.06)',
    accentBorder: 'rgba(167,139,250,0.2)',
    badge: 'SYSTEM: Daily Quest',
    badgeColor: '#a78bfa',
    tagline: 'Arise. The weakest hunter becomes the strongest.',
    tags: ['Penalty Zone', 'Full Body', 'Hypertrophy', 'S-Rank'],
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&fit=crop&q=80',
    character: 'Sung Jin-Woo',
    universe: 'Solo Leveling',
  },
};

export default function FeaturedPlans({ compact = false }) {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [selecting, setSelecting] = useState(null);

  useEffect(() => {
    getPlans({})
      .then(res => {
        const iconic = res.data.plans.filter(p =>
          p.slug === 'saitama-plan' || p.slug === 'sung-jin-woo-plan'
        );
        setPlans(iconic);
      })
      .catch(() => {});
  }, []);

  const selectPlan = async (plan) => {
    setSelecting(plan._id);
    try {
      await setActivePlan(plan._id);
      updateUser({ activePlanId: plan });
      toast.success(`"${plan.name}" selected!`);
      navigate('/workout');
    } catch {
      toast.error('Failed to select plan');
    } finally {
      setSelecting(null);
    }
  };

  if (plans.length === 0) return null;

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Featured Plans</h2>
            <p className="text-xs text-gray-600 mt-0.5">Legendary training protocols</p>
          </div>
        </div>
      )}
      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {plans.map(plan => {
          const meta = ICONIC_META[plan.slug];
          if (!meta) return null;
          const isActive =
            (user?.activePlanId?._id || user?.activePlanId)?.toString() === plan._id?.toString();

          return (
            <div
              key={plan._id}
              className="relative overflow-hidden rounded-2xl border flex flex-col"
              style={{ borderColor: meta.accentBorder, background: '#0d0d15' }}
            >
              {/* Hero image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={meta.image}
                  alt={plan.name}
                  className="w-full h-full object-cover object-center"
                  style={{ filter: 'brightness(0.55)' }}
                  onError={e => { e.target.style.display = 'none'; }}
                />
                {/* Gradient overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to bottom, transparent 30%, #0d0d15 100%), linear-gradient(135deg, ${meta.accentColor}18 0%, transparent 60%)`,
                  }}
                />

                {/* Universe badge top-left */}
                <div className="absolute top-3 left-3">
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-md"
                    style={{ background: meta.accentBg, color: meta.accentColor, border: `1px solid ${meta.accentBorder}` }}
                  >
                    {meta.badge}
                  </span>
                </div>

                {/* Active badge */}
                {isActive && (
                  <div className="absolute top-3 right-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-green-500/20 text-green-400 border border-green-500/30">
                      Active
                    </span>
                  </div>
                )}

                {/* Character name over image bottom */}
                <div className="absolute bottom-0 left-0 right-0 px-4 pb-3">
                  <p className="text-[10px] font-medium uppercase tracking-widest" style={{ color: meta.accentColor }}>
                    {meta.universe}
                  </p>
                  <h3 className="text-lg font-black text-white leading-tight">{plan.name}</h3>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 flex flex-col flex-1 gap-3">
                <p className="text-xs text-gray-500 italic">"{meta.tagline}"</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {meta.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-md font-medium"
                      style={{ background: meta.accentBg, color: meta.accentColor, border: `1px solid ${meta.accentBorder}` }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { val: `${plan.durationWeeks}w`, label: 'Duration', color: null },
                    { val: `${plan.daysPerWeek}d`,   label: 'Per week', color: null },
                    { val: `+${plan.totalXPReward}`, label: 'XP reward', color: '#f59e0b' },
                  ].map(({ val, label, color }) => (
                    <div key={label} className="rounded-lg py-2" style={{ background: 'var(--bg-card)' }}>
                      <p className="text-sm font-bold text-theme-base" style={color ? { color } : {}}>{val}</p>
                      <p className="text-[10px] text-theme-dim">{label}</p>
                    </div>
                  ))}
                </div>

                {/* Difficulty badge */}
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 font-medium">
                    {plan.difficulty}
                  </span>
                  <span className="text-xs text-gray-600">{plan.xpPerDay} XP / day</span>
                </div>

                {/* Select button */}
                <button
                  onClick={() => !isActive && selectPlan(plan)}
                  disabled={selecting === plan._id || isActive}
                  className="mt-auto w-full py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                  style={
                    isActive
                      ? { background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)', cursor: 'default' }
                      : { background: meta.accentColor, color: '#000' }
                  }
                >
                  {selecting === plan._id ? 'Selecting...' : isActive ? '✓ Currently Active' : `Start ${meta.character}'s Plan`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
