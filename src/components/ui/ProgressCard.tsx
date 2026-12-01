import { ProgressRing } from './ProgressRing'

type Props = { title: string; text?: string; value: number }

export function ProgressCard({ title, text, value }: Props) {
  return (
    <section className="bb-progress" aria-live="polite">
      <div className="flex-1">
        <h3>{title}</h3>
        {text && <p>{text}</p>}
      </div>
      <ProgressRing value={value} onBrand label={title} />
    </section>
  )
}
