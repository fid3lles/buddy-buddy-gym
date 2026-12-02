import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Avatar, Button, DayStrip, DaysLegend, SectionHeader, TodayCard, type Dia, type EstadoDia } from '../components/ui'
import { dataCurta, dataPorExtenso, diasDaSemana, hojeISO, partesDoDia } from '../lib/datas'
import { foiIniciado, podeReporHoje, sessaoAtiva, treinoPlanejado } from '../lib/rotacao'
import { primeiroNome } from '../lib/perfil'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Sessao } from '../types'

/**
 * Painel diário: tela informativa (saudação, semana e treino do dia). Os treinos são registrados só em Treinar;
 * "Começar treino" aqui inicia o treino e leva ao Treinar.
 */
export default function PainelDiario() {
  const [hoje] = useState(hojeISO)
  const navigate = useNavigate()
  const perfil = useTreinoStore((s) => s.perfil)
  const nome = perfil ? primeiroNome(perfil.nome) : undefined
  const treinos = useTreinoStore((s) => s.treinos)
  const ordem = useTreinoStore((s) => s.ordem)
  const ponteiro = useTreinoStore((s) => s.ponteiro)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const reporTreino = useTreinoStore((s) => s.reporTreino)
  const comecarTreino = useTreinoStore((s) => s.comecarTreino)

  const porId = (id: string) => treinos.find((t) => t.id === id)
  const ativa = sessaoAtiva(sessoes, hoje)
  const planejado = treinoPlanejado(ordem, ponteiro)
  const treinoId = ativa?.treinoId ?? planejado
  const treino = treinoId ? porId(treinoId) : undefined

  const saudacao = (
    <header className="bb-card pd-hello-card">
      <div className="min-w-0 flex-1">
        <p className="pd-date">{dataPorExtenso(hoje)}</p>
        <h1 className="pd-hello">{nome ? `Bom treino, ${nome}` : 'Bom treino'}</h1>
      </div>
      <Link to="/configuracoes" aria-label="Ajustes" className="shrink-0 rounded-full">
        <Avatar name={nome} src={perfil?.foto} size={52} />
      </Link>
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
  const iniciado = foiIniciado(ativa)
  const statusHoje = resultado === 'completo' ? 'complete' : resultado === 'parcial' ? 'partial' : iniciado ? 'started' : 'pending'
  const substituido = ativa?.origem === 'reposicao' && planejado && planejado !== treino.id ? porId(planejado) : undefined

  return (
    <div className="pd-bg flex flex-col gap-6">
      {saudacao}
      {secaoSemana}
      <TodayCard
        letter={treino.letra}
        title={treino.nome}
        count={treino.exercicios.length}
        status={statusHoje}
        eyebrow={ativa?.origem === 'reposicao' ? `Reposição · Treino ${treino.letra}` : undefined}
        note={substituido ? `substitui o ${substituido.letra} hoje` : undefined}
        onAction={() => {
          // "Começar treino" já inicia o treino: o Treinar abre com os botões de série.
          if (!iniciado) comecarTreino(hoje)
          navigate('/treinar')
        }}
      />
    </div>
  )
}
