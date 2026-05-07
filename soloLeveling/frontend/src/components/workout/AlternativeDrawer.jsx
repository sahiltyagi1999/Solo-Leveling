import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import axiosClient from '../../api/axiosClient';
import Spinner from '../ui/Spinner';

export default function AlternativeDrawer({ exerciseId, isOpen, onClose, onSelect }) {
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !exerciseId) return;
    setLoading(true);
    axiosClient.get(`/exercises/${exerciseId}/alternatives`)
      .then(res => setAlternatives(res.data.alternatives))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [exerciseId, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 20 }}
            className="fixed bottom-0 left-0 right-0 rounded-t-2xl z-50 p-5 max-h-[80vh] overflow-y-auto"
            style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-theme-base">Alternative Exercises</h3>
              <button onClick={onClose}><XMarkIcon className="w-6 h-6 text-theme-muted" /></button>
            </div>
            <p className="text-sm text-theme-muted mb-4">Same muscle group — pick one that works for you</p>

            {loading ? (
              <div className="flex justify-center py-8"><Spinner /></div>
            ) : alternatives.length === 0 ? (
              <p className="text-center text-theme-dim py-8">No alternatives found</p>
            ) : (
              <div className="space-y-3">
                {alternatives.map(alt => (
                  <button key={alt._id} onClick={() => { onSelect(alt); onClose(); }}
                    className="w-full card flex items-center gap-4 hover:border-solo-purple transition-all text-left">
                    <img src={alt.imageUrl || 'https://placehold.co/60x60/1a1a27/7c3aed?text=💪'}
                      alt={alt.name}
                      onError={e => { e.target.src = 'https://placehold.co/60x60/1a1a27/7c3aed?text=💪'; }}
                      className="w-14 h-14 rounded-lg object-cover" />
                    <div>
                      <p className="font-semibold text-theme-base">{alt.name}</p>
                      <p className="text-sm text-theme-muted">{alt.primaryMuscle}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs text-theme-dim rounded px-2 py-0.5" style={{ background: 'var(--bg-border)' }}>{alt.equipment}</span>
                        <span className="text-xs text-theme-dim rounded px-2 py-0.5" style={{ background: 'var(--bg-border)' }}>{alt.difficultyLevel}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
