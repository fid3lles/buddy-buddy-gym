import { ChevronRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Button,
  DayStrip,
  DaysLegend,
  DemoSheet,
  ExerciseRow,
  SectionHeader,
  Sheet,
  TodayCard,
  WeekCountCard,
  type Dia,
  type EstadoDia,
} from '../components/ui'
import { dataCurta, dataPorExtenso, diasDaSemana, hojeISO, partesDoDia } from '../lib/datas'
import { midiaDoExercicio } from '../data/catalogo'
import { textoCargaMinusc } from '../lib/formato'
import { duracaoEstimada, podeReporHoje, sessaoAtiva, temProgresso, treinoPlanejado } from '../lib/rotacao'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Sessao } from '../types'

/** Miniatura do exercício na lista (quando o banco já tem mídia). */
function miniaturaDe(ex: Parameters<typeof midiaDoExercicio>[0]) {
  const { miniatura } = midiaDoExercicio(ex)
  return miniatura ? <img src={miniatura} alt="" loading="lazy" /> : undefined
}

/** Painel diário: tela informativa. Os treinos são registrados só em Treinar. */
export default function PainelDiario() {
  const [hoje] = useState(hojeISO)
  const navigate = useNavigate()
  const nome = useTreinoStore((s) => s.usuario.nome)
  const treinos = useTreinoStore((s) => s.treinos)
  const ordem = useTreinoStore((s) => s.ordem)
  const ponteiro = useTreinoStore((s) => s.ponteiro)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const trocarTreino = useTreinoStore((s) => s.trocarTreino)
  const reporTreino = useTreinoStore((s) => s.reporTreino)

  const [demo, setDemo] = useState<string | null>(null)
  const [trocando, setTrocando] = useState(false)

  const porId = (id: string) => treinos.find((t) => t.id === id)
  const ativa = sessaoAtiva(sessoes, hoje)
  const planejado = treinoPlanejado(ordem, ponteiro)
  const treinoId = ativa?.treinoId ?? planejado
  const treino = treinoId ? porId(treinoId) : undefined

  const saudacao = (
    <header className="bb-card pd-hello-card">
      <div className="min-w-0">
        <p className="pd-date">{dataPorExtenso(hoje)}</p>
        <h1 className="pd-hello">{nome ? `Bom treino, ${nome}` : 'Bom treino'}</h1>
      </div>
      {nome && (
        <span className="pd-avatar" aria-hidden>
          {nome.charAt(0).toUpperCase()}
        </span>
      )}
    </header>
  )

  // ---- Semana ----
  const semana = diasDaSemana(hoje)
  const daSemana = sessoes.filter((s) => semana.includes(s.data))
  const reposicaoEncerrada = (pulada: Sessao) =>
    !!pulada.repostaEm &&
    sessoes.some((s) => s.origem === 'reposicao' && s.data === pulada.repostaEm && s.treinoId === pulada.treinoId && s.resultado)

  const dias: Dia[] = semana.map((iso) => {
    const { semana: diaSemana, dia } = partesDoDia(iso)
    const doDia = daSemana.filter((s) => s.data === iso)
    const registrada = doDia.filter((s) => s.resultado).at(-1)
    const pulada = doDia.find((s) => s.pulado && !reposicaoEncerrada(s))
    let estado: EstadoDia | undefined
    let letra: string | undefined
    if (registrada) {
      estado = registrada.resultado === 'parcial' ? 'partial' : registrada.origem === 'reposicao' ? 'restored' : 'done'
      letra = porId(registrada.treinoId)?.letra
    } else if (pulada) {
      estado = 'skipped'
      letra = porId(pulada.treinoId)?.letra
    }
    return { iso, semana: diaSemana, dia, hoje: iso === hoje, estado, letra }
  })

  const registradas = daSemana.filter((s) => s.resultado).sort((a, b) => a.data.localeCompare(b.data))
  const completos = registradas.filter((s) => s.resultado === 'completo').length
  const letras = registradas.map((s) => ({
    letter: porId(s.treinoId)?.letra ?? '?',
    state: s.resultado === 'parcial' ? ('partial' as const) : ('done' as const),
  }))

  const puladosPendentes = daSemana.filter((s) => s.pulado && !s.repostaEm)
  const podeRepor = podeReporHoje(ativa)
  const inicio = partesDoDia(semana[0])
  const fim = partesDoDia(semana[6])
  const periodo = `${inicio.dia} ${inicio.mes} – ${fim.dia} ${fim.mes}`

  const secaoSemana = (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Esta semana" subtitle={periodo} />
      <DayStrip dias={dias} />
      <DaysLegend />
      {puladosPendentes.map((s) => {
        const t = porId(s.treinoId)
        if (!t) return null
        return (
          <div key={s.id} className="bb-card pd-alert" role="status">
            <span className="pd-alert-ico" aria-hidden>
              {t.letra}
            </span>
            <div className="pd-alert-body">
              <div className="pd-alert-title">Treino {t.letra} pulado</div>
              <div className="pd-alert-meta">
                {t.nome} · {dataCurta(s.data)}
              </div>
            </div>
            {podeRepor && (
              <Button
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                onClick={() => {
                  reporTreino(hoje, s.id)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                Repor
              </Button>
            )}
          </div>
        )
      })}
    </section>
  )

  if (!treino) {
    return (
      <div className="pd-bg flex flex-col gap-6">
        {saudacao}
        <section className="bb-card flex flex-col items-center gap-3 px-5 py-10 text-center">
          <h2 className="text-title">Nenhum treino na rotação</h2>
          <p className="text-body-sm text-ink-muted">Monte seus treinos em Meus treinos para ver o treino do dia aqui.</p>
          <Link to="/meus-treinos" className="bb-btn bb-btn-primary bb-btn-md bb-btn-glow">
            Montar treino
          </Link>
        </section>
      </div>
    )
  }

  const resultado = ativa?.resultado
  const statusHoje = resultado === 'completo' ? 'complete' : resultado === 'parcial' ? 'partial' : 'pending'
  const substituido = ativa?.origem === 'reposicao' && planejado && planejado !== treino.id ? porId(planejado) : undefined
  const exDemo = demo ? treino.exercicios.find((e) => e.id === demo) : undefined
  const midiaDemo = midiaDoExercicio(exDemo)

  return (
    <div className="pd-bg flex flex-col gap-6">
      {saudacao}
      {secaoSemana}

      <div className="flex flex-col gap-3">
        <WeekCountCard count={registradas.length} complete={completos} partial={registradas.length - completos} letters={letras} />
        <TodayCard
          letter={treino.letra}
          title={treino.nome}
          count={treino.exercicios.length}
          status={statusHoje}
          eyebrow={ativa?.origem === 'reposicao' ? `Reposição · Treino ${treino.letra}` : undefined}
          note={substituido ? `substitui o ${substituido.letra} hoje` : undefined}
          actionLabel={temProgresso(ativa) ? 'Continuar treino' : 'Começar treino'}
          onAction={() => navigate('/treinar')}
        />
      </div>

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="Exercícios de hoje"
          subtitle="Toque para ver a execução"
          actionLabel={treinos.length > 1 && !resultado ? 'Trocar treino' : undefined}
          onAction={() => setTrocando(true)}
        />
        <div className="flex flex-col gap-2">
          {treino.exercicios.map((ex, i) => (
            <ExerciseRow
              key={ex.id}
              index={i + 1}
              name={ex.nome}
              sets={ex.series}
              reps={ex.reps}
              load={textoCargaMinusc(ex.carga)}
              thumb={miniaturaDe(ex)}
              onClick={() => setDemo(ex.id)}
            />
          ))}
        </div>
      </section>

      <DemoSheet
        open={!!exDemo}
        title={exDemo?.nome ?? ''}
        hasDemo={midiaDemo.doCatalogo}
        video={midiaDemo.video}
        poster={midiaDemo.miniatura}
        onClose={() => setDemo(null)}
      />

      <Sheet open={trocando} eyebrow="Trocar treino do dia" title="Qual treino você vai fazer?" onClose={() => setTrocando(false)}>
        <p className="bb-sheet-note">
          {temProgresso(ativa) && 'As séries já registradas serão descartadas. '}
          {ativa?.origem === 'reposicao'
            ? 'A reposição é desfeita e o treino volta para a lista de pulados.'
            : ativa?.origem === 'troca'
              ? 'O treino planejado continua marcado como pulado.'
              : `O Treino ${treino.letra} ficará marcado como pulado e a rotação continua.`}
        </p>
        <div className="flex flex-col gap-2">
          {treinos
            .filter((t) => t.id !== treino.id)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                className="bb-queue"
                onClick={() => {
                  trocarTreino(hoje, t.id)
                  setTrocando(false)
                }}
              >
                <span className="bb-queue-grip is-static">
                  <b className="font-display">{t.letra}</b>
                </span>
                <span className="bb-queue-body">
                  <span className="bb-queue-name">{t.nome}</span>
                  <span className="bb-queue-meta">
                    {t.exercicios.length} exercícios · ~{duracaoEstimada(t)} min
                  </span>
                </span>
                <ChevronRight size={18} className="text-ink-subtle" aria-hidden />
              </button>
            ))}
        </div>
      </Sheet>
    </div>
  )
}
