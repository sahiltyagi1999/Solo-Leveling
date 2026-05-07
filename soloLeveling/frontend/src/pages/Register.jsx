import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', email: '', password: '', gender: '',
    measurements: { weight: '', height: '' },
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setMeasure = (k, v) => setForm(p => ({ ...p, measurements: { ...p.measurements, [k]: v } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        measurements: {
          weight: form.measurements.weight ? Number(form.measurements.weight) : undefined,
          height: form.measurements.height ? Number(form.measurements.height) : undefined,
        },
      };
      await register(payload);
      toast.success('Welcome to soloLeveling! Choose your plan to begin.');
      navigate('/plans');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-solo-dark flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl font-black text-solo-purple">SL</span>
          <h1 className="text-2xl font-bold text-white mt-2">Become a Hunter</h1>
          <p className="text-gray-400 mt-1">Start your fitness journey</p>
        </div>

        {/* Progress indicator */}
        <div className="flex gap-2 mb-6">
          {[1, 2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all ${step >= s ? 'bg-solo-purple' : 'bg-solo-border'}`} />
          ))}
        </div>

        <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleSubmit} className="card space-y-4">
          {step === 1 && (
            <>
              <h2 className="font-bold text-white">Basic Info</h2>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  className="input-field" placeholder="Your name" required />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                  className="input-field" placeholder="you@example.com" required />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Password</label>
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                  className="input-field" placeholder="Min 6 characters" minLength={6} required />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Gender</label>
                <div className="grid grid-cols-2 gap-3">
                  {['male', 'female'].map(g => (
                    <button key={g} type="button" onClick={() => set('gender', g)}
                      className={`py-3 rounded-lg font-semibold capitalize border transition-all ${
                        form.gender === g ? 'bg-solo-purple border-solo-purple text-white' : 'border-solo-border text-gray-400 hover:border-solo-purple'
                      }`}>
                      {g === 'male' ? '♂ Male' : '♀ Female'}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={!form.gender} className="btn-primary w-full">Next →</button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-bold text-white">Body Measurements <span className="text-gray-500 text-sm font-normal">(optional)</span></h2>
              <p className="text-sm text-gray-400">Used to calculate accurate calorie burns</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Weight (kg)</label>
                  <input type="number" value={form.measurements.weight} onChange={e => setMeasure('weight', e.target.value)}
                    className="input-field" placeholder="70" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Height (cm)</label>
                  <input type="number" value={form.measurements.height} onChange={e => setMeasure('height', e.target.value)}
                    className="input-field" placeholder="175" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating account...' : 'Begin Your Journey ⚡'}
              </button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-gray-400 text-sm hover:text-white">
                ← Back
              </button>
            </>
          )}
        </form>

        <p className="text-center text-gray-400 mt-4">
          Already a hunter?{' '}
          <Link to="/login" className="text-solo-purple hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}
