import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, PlayCircleIcon } from '@heroicons/react/24/outline';

export default function ExerciseDetailModal({ exercise, planExercise, isOpen, onClose }) {
  const [showGif, setShowGif] = useState(false);

  useEffect(() => {
    if (isOpen) setShowGif(false);
  }, [isOpen, exercise]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!exercise) return null;

  const mediaSrc = showGif && exercise.gifUrl ? exercise.gifUrl : exercise.imageUrl;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/70 z-50 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden max-h-[92vh] flex flex-col"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              onClick={e => e.stopPropagation()}
            >
              {/* Media header */}
              <div className="relative flex-shrink-0" style={{ background: 'var(--bg-inset2, #0d0d14)' }}>
                <img
                  src={mediaSrc}
                  alt={exercise.name}
                  className="w-full h-56 object-cover"
                  onError={e => { e.target.src = `https://placehold.co/600x224/0d0d14/333?text=${encodeURIComponent(exercise.name)}`; }}
                />

                {exercise.gifUrl && (
                  <button
                    onClick={() => setShowGif(v => !v)}
                    className={`absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      showGif ? 'bg-white text-black' : 'bg-black/60 text-white hover:bg-black/80'
                    }`}
                  >
                    <PlayCircleIcon className="w-4 h-4" />
                    {showGif ? 'Showing GIF' : 'Play demo'}
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                >
                  <XMarkIcon className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="overflow-y-auto flex-1 p-5 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-theme-base">{exercise.name}</h2>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {[exercise.primaryMuscle, exercise.muscleGroup !== exercise.primaryMuscle && exercise.muscleGroup, exercise.equipment]
                        .filter(Boolean)
                        .map(tag => (
                          <span key={tag} className="text-xs rounded-md px-2 py-1 text-theme-muted" style={{ background: 'var(--bg-border)' }}>
                            {tag}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                {planExercise && (
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: planExercise.sets,        label: 'Sets' },
                      { val: planExercise.reps,        label: 'Reps' },
                      { val: `${planExercise.restSeconds}s`, label: 'Rest' },
                    ].map(({ val, label }) => (
                      <div key={label} className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-inset)' }}>
                        <p className="text-base font-bold text-theme-base tabular-nums">{val}</p>
                        <p className="text-xs text-theme-dim mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {exercise.instructions?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-theme-base mb-3">How to perform</h3>
                    <ol className="space-y-3">
                      {exercise.instructions.map(step => (
                        <li key={step.stepNumber} className="flex gap-3">
                          <span className="w-6 h-6 rounded-full text-theme-muted flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5" style={{ background: 'var(--bg-border)' }}>
                            {step.stepNumber}
                          </span>
                          <p className="text-sm text-theme-muted leading-relaxed">{step.text}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {exercise.tips?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-amber-400 mb-2">Pro tips</h3>
                    <ul className="space-y-2">
                      {exercise.tips.map((tip, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-theme-muted">
                          <span className="text-amber-500 mt-0.5 flex-shrink-0">›</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exercise.commonMistakes?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-red-400 mb-2">Common mistakes</h3>
                    <ul className="space-y-2">
                      {exercise.commonMistakes.map((m, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-theme-muted">
                          <span className="text-red-500 mt-0.5 flex-shrink-0">›</span>
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exercise.videoUrl && (
                  <a
                    href={exercise.videoUrl.replace('embed/', 'watch?v=')}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-lg text-sm text-theme-muted hover:text-theme-base transition-colors"
                    style={{ border: '1px solid var(--border)' }}
                  >
                    <PlayCircleIcon className="w-4 h-4" />
                    Watch video tutorial
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
