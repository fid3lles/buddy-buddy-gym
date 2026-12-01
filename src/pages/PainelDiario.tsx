import { ArrowLeftRight, Check, ChevronRight, Dumbbell, Flame, Play, RotateCcw, Timer } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import {
  Button,
  Chip,
  DayStrip,
  ExerciseRow,
  ProgressCard,
  SectionHeader,
  SetCheck,
  Sheet,
  StatCard,
  StatusBadge,
  TodayCard,
  type Dia,
} from '../components/ui'
import { dataCurta, dataPorExtenso, diasDaSemana, hojeISO, partesDoDia } from '../lib/datas'
import { contarSeries, duracaoEstimada, podeReporHoje, sessaoAtiva, sessaoConcluida, statusDaSessao, treinoPlanejado } from '../lib/rotacao'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Sessao, Treino } from '../types'

const rolarAte = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))

function primeiroPendente(treino: Treino, sessao?: Sessao, excetoId?: string): string | null {
  const ex = treino.exercicios.find(
    (e) => e.id !== excetoId && (sessao?.checks[e.id] ?? []).filter(Boolean).length < e.series,
  )
  return ex?.id ?? null
}

export default function PainelDiario() {
  const [hoje] = useState(hojeISO)
  const treinos = useTreinoStore((s) => s.treinos)
  const ordem = useTreinoStore((s) => s.ordem)
  const ponteiro = useTreinoStore((s) => s.ponteiro)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const alternarSerie = useTreinoStore((s) => s.alternarSerie)
  const trocarTreino = useTreinoStore((s) => s.trocarTreino)
  const reporTreino = useTreinoStore((s) => s.reporTreino)

  const [aberto, setAberto] = useState<{ treinoId: string; exId: string | null } | null>(null)
  const [trocando, setTrocando] = useState(false)

  const porId = (id: string) => treinos.find((t) => t.id === id)
  const ativa = sessaoAtiva(sessoes, hoje)
  const treinoId = ativa?.treinoId ?? treinoPlanejado(ordem, ponteiro)
  const treino = treinoId ? porId(treinoId) : undefined

  if (!treino) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow={dataPorExtenso(hoje)} title="Bom treino" />
        <section className="bb-card flex flex-col items-center gap-3 px-5 py-10 text-center">
          <h2 className="text-title">Nenhum treino na rotação</h2>
          <p className="text-body-sm text-ink-muted">Monte seus treinos em Meu treino para ver o treino do dia aqui.</p>
          <Link to="/meu-treino" className="bb-btn bb-btn-primary bb-btn-md bb-btn-glow">
            Montar treino
          </Link>
        </section>
      </div>
    )
  }

  const { total, feitas, exerciciosFeitos } = contarSeries(treino, ativa)
  const nEx = treino.exercicios.length
  const pct = total ? (feitas / total) * 100 : 0
  const concluido = total > 0 && feitas >= total
  const exAberto = aberto?.treinoId === treino.id ? aberto.exId : primeiroPendente(treino, ativa)

  const abrir = (exId: string | null) => setAberto({ treinoId: treino.id, exId })

  const marcar = (exId: string, serie: number) => {
    const ex = treino.exercicios.find((e) => e.id === exId)
    if (!ex) return
    const atuais = ativa?.checks[exId] ?? []
    const marcando = !atuais[serie]
    const depois = Array.from({ length: ex.series }, (_, i) => (i === serie ? marcando : !!atuais[i]))
    alternarSerie(hoje, exId, serie)
    if (marcando && depois.every(Boolean)) {
      const proximo = primeiroPendente(treino, ativa, exId)
      abrir(proximo)
      if (proximo) rolarAte(`ex-${proximo}`)
    }
  }

  const iniciar = () => {
    const alvo = primeiroPendente(treino, ativa)
    if (!alvo) return
    abrir(alvo)
    rolarAte(`ex-${alvo}`)
  }

  // Semana
  const semana = diasDaSemana(hoje)
  const sessoesSemana = sessoes.filter((s) => semana.includes(s.data))
  const dias: Dia[] = semana.map((iso) => {
    const doDia = sessoesSemana.filter((s) => s.data === iso)
    const feito = doDia.some((s) => sessaoConcluida(porId(s.treinoId), s))
    const pulado = doDia.some((s) => s.pulado)
    return { iso, ...partesDoDia(iso), hoje: iso === hoje, estado: feito ? 'done' : pulado ? 'skipped' : undefined }
  })
  const treinosFeitos = sessoesSemana.filter((s) => sessaoConcluida(porId(s.treinoId), s)).length
  const pulados = sessoesSemana.filter((s) => s.pulado)
  const podeRepor = podeReporHoje(ativa)

  const eyebrow = ativa?.origem === 'reposicao' ? `Reposição · ${treino.letra}` : `Treino de hoje · ${treino.letra}`

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow={dataPorExtenso(hoje)} title="Bom treino" />

      <ProgressCard
        title={concluido ? 'Treino de hoje concluído' : feitas > 0 ? 'Treino em andamento' : 'Pronto para começar'}
        text={`${feitas} de ${total} séries feitas · ${exerciciosFeitos} de ${nEx} exercícios concluídos.`}
        value={pct}
      />

      <TodayCard
        eyebrow={eyebrow}
        title={treino.nome}
        meta={[
          { icon: Dumbbell, text: `${nEx} exercícios` },
          { icon: Timer, text: `~${duracaoEstimada(treino)} min` },
        ]}
        actionLabel={concluido ? 'Treino concluído' : feitas > 0 ? 'Continuar treino' : 'Iniciar treino'}
        actionDisabled={concluido}
        onAction={iniciar}
      />

      {ordem.length > 1 && (
        <section className="flex flex-col gap-3">
          <SectionHeader title="Rotação" subtitle="O próximo treino segue a sua ordem, não o dia da semana." />
          <div className="pd-rot" aria-label="Ordem da rotação">
            {ordem.map((id, i) => {
              const t = porId(id)
              if (!t) return null
              return (
                <Fragment key={id}>
                  {i > 0 && <ChevronRight size={16} className="flex-none" aria-hidden />}
                  <Chip selected={id === treino.id}>
                    {t.letra} · {t.nome}
                  </Chip>
                </Fragment>
              )
            })}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="Plano de hoje"
          subtitle={`${exerciciosFeitos} de ${nEx} exercícios concluídos`}
          actionLabel={treinos.length > 1 ? 'Trocar treino' : undefined}
          onAction={() => setTrocando(true)}
        />
        <div className="flex flex-col gap-3">
          {treino.exercicios.map((ex, i) => {
            const checks = ativa?.checks[ex.id] ?? []
            const feitasEx = checks.filter(Boolean).length
            const aberta = exAberto === ex.id
            const row = (
              <ExerciseRow
                index={i + 1}
                name={ex.nome}
                sets={ex.series}
                reps={ex.reps}
                load={ex.carga}
                status={feitasEx >= ex.series ? 'done' : 'pending'}
                expanded={aberta}
                controls={`painel-${ex.id}`}
                onClick={() => abrir(aberta ? null : ex.id)}
              />
            )
            if (!aberta) {
              return (
                <div key={ex.id} id={`ex-${ex.id}`} className="scroll-mt-24">
                  {row}
                </div>
              )
            }
            return (
              <div key={ex.id} id={`ex-${ex.id}`} className="pd-open">
                {row}
                <div id={`painel-${ex.id}`} className="flex flex-col gap-3">
                  {ex.catalogoId ? (
                    <>
                      <div className="pd-demo">
                        <Play size={28} className="mx-auto" aria-hidden />
                        <span>Demonstração em breve</span>
                      </div>
                      <div className="pd-legend" aria-label="Legenda dos músculos">
                        <span>
                          <i style={{ background: 'var(--muscle-primary)' }} />
                          Principal
                        </span>
                        <span>
                          <i style={{ background: 'var(--muscle-secondary)' }} />
                          Secundário
                        </span>
                        <span>
                          <i style={{ background: 'var(--muscle-rest)' }} />
                          Demais
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-body-sm text-ink-muted">Exercício sem demonstração.</p>
                  )}
                  <SetCheck
                    label={ex.nome}
                    sets={Array.from({ length: ex.series }, (_, k) => ({ reps: ex.reps, load: ex.carga, done: !!checks[k] }))}
                    onToggle={(k) => marcar(ex.id, k)}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="Esta semana"
          subtitle={treinosFeitos === 1 ? '1 treino concluído' : `${treinosFeitos} treinos concluídos`}
        />
        <DayStrip dias={dias} />
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Treinos" value={String(treinosFeitos)} unit="na semana" icon={Flame} />
          <StatCard label="Séries hoje" value={String(feitas)} unit={`de ${total}`} icon={Check} />
        </div>

        {pulados.length > 0 && (
          <div className="flex flex-col gap-3">
            {pulados.map((s) => {
              const t = porId(s.treinoId)
              const reposto = !!s.repostaEm
              return (
                <div key={s.id} className="bb-card flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-body-strong truncate">{t ? `${t.letra} · ${t.nome}` : 'Treino removido'}</div>
                    <div className="text-body-sm text-ink-muted">
                      {reposto ? `Reposto ${dataCurta(s.repostaEm!)}` : `Pulado ${dataCurta(s.data)}`}
                    </div>
                    <div className="mt-1.5">
                      <StatusBadge status={statusDaSessao(t, s)} />
                    </div>
                  </div>
                  {!reposto && t && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={RotateCcw}
                      disabled={!podeRepor}
                      title={podeRepor ? undefined : 'Disponível antes de marcar séries no treino de hoje'}
                      onClick={() => {
                        reporTreino(hoje, s.id)
                        setAberto(null)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      Repor
                    </Button>
                  )}
                </div>
              )
            })}
            {!podeRepor && pulados.some((s) => !s.repostaEm) && (
              <p className="text-body-sm text-ink-muted">Para repor um treino, faça isso antes de marcar séries no treino de hoje.</p>
            )}
          </div>
        )}
      </section>

      <Sheet
        open={trocando}
        title="Trocar treino"
        description={
          feitas > 0
            ? 'As séries já marcadas hoje serão descartadas. O treino atual fica como pulado e pode ser reposto depois.'
            : 'O treino planejado fica marcado como pulado e pode ser reposto depois.'
        }
        onClose={() => setTrocando(false)}
      >
        <div className="flex flex-col gap-3">
          {treinos
            .filter((t) => t.id !== treino.id)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                className="bb-row"
                onClick={() => {
                  trocarTreino(hoje, t.id)
                  setAberto(null)
                  setTrocando(false)
                }}
              >
                <span className="bb-row-thumb !size-11 !text-brand-text">
                  <ArrowLeftRight size={20} aria-hidden />
                </span>
                <span className="bb-row-body">
                  <span className="bb-row-name">
                    {t.letra} · {t.nome}
                  </span>
                  <span className="bb-row-meta">
                    {t.exercicios.length} exercícios · ~{duracaoEstimada(t)} min
                  </span>
                </span>
                <ChevronRight size={18} className="bb-row-chev" aria-hidden />
              </button>
            ))}
        </div>
      </Sheet>
    </div>
  )
}
