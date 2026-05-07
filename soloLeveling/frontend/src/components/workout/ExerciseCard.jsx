import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircleIcon, ChevronDownIcon, ArrowsRightLeftIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import ExerciseDetailModal from './ExerciseDetailModal';

export default function ExerciseCard({ exercise, planExercise, logEntry, onToggle, onAlternativeRequest, disabled }) {
  const [expanded, setExpanded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const isCompleted = logEntry?.isCompleted || false;

  return (
    <>
      <div
        className={`card transition-colors ${isCompleted ? 'border-green-500/30' : ''}`}
        style={{ borderColor: isCompleted ? 'rgba(34,197,94,0.3)' : 'var(--border)' }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowModal(true)}
            className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 group"
            style={{ background: 'var(--bg-inset)' }}
          >
            <img
              src={exercise?.imageUrl}
              alt={exercise?.name}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
              onError={e => { e.target.src = `https://placehold.co/64x64/1a1a27/555?text=${encodeURIComponent((exercise?.name || 'E')[0])}`; }}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
            </div>
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <button onClick={() => setShowModal(true)} className="text-left group">
                <h3 className={`font-semibold text-sm leading-snug transition-colors ${isCompleted ? 'line-through text-theme-dim' : 'text-theme-base group-hover:text-white'}`}>
                  {exercise?.name}
                </h3>
                <p className="text-xs text-theme-dim mt-0.5">{exercise?.primaryMuscle}</p>
              </button>

              <button
                onClick={() => onToggle(logEntry?._id, { isCompleted: !isCompleted })}
                disabled={disabled}
                className="flex-shrink-0 p-0.5"
              >
                {isCompleted
                  ? <CheckCircleSolid className="w-7 h-7 text-green-500" />
                  : <CheckCircleIcon className="w-7 h-7 text-theme-muted hover:text-theme-base transition-colors" />
                }
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-2">
              {[
                `${planExercise.sets} × ${planExercise.reps}`,
                `${planExercise.restSeconds}s rest`,
              ].map(label => (
                <span key={label} className="text-xs rounded-md px-2 py-1 tabular-nums text-theme-muted" style={{ background: 'var(--bg-inset)' }}>
                  {label}
                </span>
              ))}
              {exercise?.metValue && (
                <span className="text-xs rounded-md px-2 py-1 tabular-nums text-green-500" style={{ background: 'var(--bg-inset)' }}>
                  ~{Math.round(exercise.metValue * 70 * ((planExercise.sets * 2) / 60))} kcal
                </span>
              )}
            </div>

            <div className="flex gap-4 mt-3">
              <button onClick={() => setExpanded(v => !v)} className="flex items-center gap-1.5 text-xs text-theme-dim hover:text-theme-muted transition-colors">
                <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                How to
              </button>
              <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 text-xs text-theme-dim hover:text-theme-muted transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                View detail
              </button>
              <button onClick={() => onAlternativeRequest(exercise?._id)} className="flex items-center gap-1.5 text-xs text-theme-dim hover:text-theme-muted transition-colors ml-auto">
                <ArrowsRightLeftIcon className="w-3.5 h-3.5" />
                Swap
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                <ol className="space-y-2">
                  {exercise?.instructions?.map(step => (
                    <li key={step.stepNumber} className="flex gap-3 text-sm text-theme-muted">
                      <span className="w-5 h-5 rounded-full text-theme-muted flex items-center justify-center text-xs font-semibold flex-shrink-0" style={{ background: 'var(--bg-border)' }}>
                        {step.stepNumber}
                      </span>
                      {step.text}
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ExerciseDetailModal
        exercise={exercise}
        planExercise={planExercise}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
