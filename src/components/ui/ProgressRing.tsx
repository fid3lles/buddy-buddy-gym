import { cx } from './cx'

type Props = { value: number; size?: number; stroke?: number; onBrand?: boolean; label?: string; showLabel?: boolean }

export function ProgressRing({ value, size = 88, stroke = 8, onBrand, label = 'Progresso', showLabel = true }: Props) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div
      className={cx('bb-ring', onBrand && 'bb-ring-onbrand')}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="bb-ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="bb-ring-bar"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
        />
      </svg>
      {showLabel && (
        <span className="bb-ring-label" style={{ fontSize: Math.round(size * 0.22) }}>
          {v}%
        </span>
      )}
    </div>
  )
}
