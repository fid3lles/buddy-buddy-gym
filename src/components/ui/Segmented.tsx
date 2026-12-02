type Props<T extends string> = { label: string; options: T[]; value: T; onChange: (v: T) => void }

/** Seletor em pílula (ex.: kg / lbs). */
export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="bb-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}
