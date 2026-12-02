/** "Etapa 1 de 2 · Dados do treino" com barras de progresso. */
export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="bb-steps">
      <p className="bb-steps-label">
        Etapa {current + 1} de {steps.length}
        <b> · {steps[current]}</b>
      </p>
      <div className="bb-steps-bars" aria-hidden>
        {steps.map((s, i) => (
          <i key={s} className={i < current ? 'done' : i === current ? 'on' : ''} />
        ))}
      </div>
    </div>
  )
}
