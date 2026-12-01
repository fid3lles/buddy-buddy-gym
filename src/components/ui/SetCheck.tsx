import { Check } from 'lucide-react'

type Serie = { reps?: string; load?: string; done: boolean }

export function SetCheck({ label, sets, onToggle }: { label: string; sets: Serie[]; onToggle: (i: number) => void }) {
  return (
    <div className="bb-sets" role="group" aria-label={`Séries de ${label}`}>
      {sets.map((s, i) => (
        <button
          key={i}
          type="button"
          role="checkbox"
          aria-checked={s.done}
          className="bb-set"
          onClick={() => onToggle(i)}
        >
          <span className="bb-set-box">
            <Check size={16} strokeWidth={3} aria-hidden />
          </span>
          <span className="bb-set-label">Série {i + 1}</span>
          <span className="bb-set-meta">{[s.reps && `${s.reps} reps`, s.load].filter(Boolean).join(' · ')}</span>
        </button>
      ))}
    </div>
  )
}
