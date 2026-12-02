import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronLeft, ChevronRight, Flag, Repeat } from 'lucide-react'
import { useEffect, useState, type ComponentProps, type HTMLAttributes } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Button,
  DemoSheet,
  FinishDialog,
  ProgressRing,
  QueueRow,
  SectionHeader,
  Sheet,
  StatusBadge,
  TrackExerciseCard,
} from '../components/ui'
import { midiaDoExercicio } from '../data/catalogo'
import { hojeISO } from '../lib/datas'
import { textoSeries } from '../lib/formato'
import { contarSeries, feitasDe, foiIniciado, ordemDeExecucao, sessaoAtiva } from '../lib/rotacao'
import { useTreinoStore } from '../store/useTreinoStore'
import type { ExercicioNoTreino } from '../types'

type ItemFilaProps = Omit<ComponentProps<typeof QueueRow>, 'rowRef' | 'handleRef' | 'handleProps' | 'style' | 'dragging'> & { id: string }

/** Linha da fila "Próximos" arrastável pela alça. */
function ItemFila({ id, ...props }: ItemFilaProps) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id })
  return (
    <QueueRow
      {...props}
      rowRef={setNodeRef}
      handleRef={setActivatorNodeRef}
      handleProps={{ ...attributes, ...listeners } as HTMLAttributes<HTMLButtonElement>}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      dragging={isDragging}
    />
  )
}

export default function Treinar() {
  const [hoje] = useState(hojeISO)
  const navigate = useNavigate()

  const treinos = useTreinoStore((s) => s.treinos)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const iniciarSessao = useTreinoStore((s) => s.iniciarSessao)
  const comecarTreino = useTreinoStore((s) => s.comecarTreino)
  const definirSeries = useTreinoStore((s) => s.definirSeries)
  const reordenar = useTreinoStore((s) => s.reordenar)
  const encerrarTreino = useTreinoStore((s) => s.encerrarTreino)
  const trocarTreino = useTreinoStore((s) => s.trocarTreino)

  // Ao tocar em Treinar, a sessão de hoje é aberta com o treino do dia.
  useEffect(() => iniciarSessao(hoje), [hoje, iniciarSessao])

  const ativa = sessaoAtiva(sessoes, hoje)
  const treino = ativa && treinos.find((t) => t.id === ativa.treinoId)

  /** Exercício completo que continua no card até o usuário tocar em "Próximo exercício". */
  const [fixo, setFixo] = useState<string | null>(null)
  const [demo, setDemo] = useState<string | null>(null)
  const [dialogo, setDialogo] = useState<'complete' | 'partial' | null>(null)
  const [trocando, setTrocando] = useState(false)

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (!treinos.length) {
    return (
      <section className="bb-card mt-2 flex flex-col items-center gap-3 px-5 py-10 text-center">
        <h1 className="text-title">Nenhum treino cadastrado</h1>
        <p className="text-body-sm text-ink-muted">Monte seus treinos em Meus treinos para começar a treinar.</p>
        <Link to="/meus-treinos" className="bb-btn bb-btn-primary bb-btn-md bb-btn-glow">
          Montar treino
        </Link>
      </section>
    )
  }
  if (!ativa || !treino) return null

  // Antes de "Começar treino": dá para trocar o treino e reordenar a fila, mas não registrar séries.
  const iniciado = foiIniciado(ativa)
  const porId = new Map<string, ExercicioNoTreino>(treino.exercicios.map((e) => [e.id, e]))
  const feitas = (id: string) => feitasDe(ativa, id)
  const completo = (id: string) => feitas(id) >= (porId.get(id)?.series ?? 0)

  const ordem = ordemDeExecucao(treino, ativa)
  const pendentes = ordem.filter((id) => !completo(id))
  const atual = fixo && ordem.includes(fixo) ? fixo : pendentes[0]
  const fila = pendentes.filter((id) => id !== atual)
  const feitos = ordem.filter((id) => completo(id) && id !== atual)
  const ex = atual ? porId.get(atual) : undefined

  const { total, feitas: seriesFeitas, exerciciosFeitos } = contarSeries(treino, ativa)
  const nEx = treino.exercicios.length
  const pct = total ? (seriesFeitas / total) * 100 : 0

  const faltando = () =>
    ordem
      .filter((id) => !completo(id))
      .map((id) => {
        const e = porId.get(id)!
        return { name: e.nome, text: textoSeries(feitas(id), e.series) }
      })

  const registrar = (id: string, n: number) => {
    const e = porId.get(id)
    if (!e) return
    definirSeries(hoje, id, n)
    if (n >= e.series) {
      setFixo(id)
      const tudoFeito = treino.exercicios.every((x) => (x.id === id ? n : feitas(x.id)) >= x.series)
      if (tudoFeito) setDialogo('complete')
    }
  }

  const agoraEste = (id: string) => {
    reordenar(hoje, [id, ...ordem.filter((x) => x !== id)])
    setFixo(null)
  }

  const fazerDepois = (id: string) => {
    const resto = ordem.filter((x) => x !== id)
    const proximo = fila[0]
    const pos = proximo ? resto.indexOf(proximo) + 1 : resto.length
    resto.splice(pos, 0, id)
    reordenar(hoje, resto)
    setFixo(null)
  }

  const aoSoltar = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const de = fila.indexOf(String(active.id))
    const para = fila.indexOf(String(over.id))
    if (de < 0 || para < 0) return
    reordenar(hoje, [...feitos, ...(atual ? [atual] : []), ...arrayMove(fila, de, para)])
  }

  const nome = (id: string | number) => porId.get(String(id))?.nome ?? 'exercício'
  const posicao = (id: string | number) => fila.indexOf(String(id)) + 1
  const anuncios: Announcements = {
    onDragStart: ({ active }) => `Pegou ${nome(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nome(active.id)} na posição ${posicao(over.id)} de ${fila.length}.` : ''),
    onDragEnd: ({ active, over }) => (over ? `${nome(active.id)} solto na posição ${posicao(over.id)}.` : `${nome(active.id)} solto.`),
    onDragCancel: ({ active }) => `Movimento cancelado. ${nome(active.id)} voltou ao lugar.`,
  }

  const encerrar = () => {
    encerrarTreino(hoje)
    setDialogo(null)
    setFixo(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const eyebrow = ativa.origem === 'reposicao' ? `Reposição · Treino ${treino.letra}` : `Treino ${treino.letra} · hoje`
  const exDemo = demo ? porId.get(demo) : undefined
  const midiaDemo = midiaDoExercicio(exDemo)
  const midiaAtual = midiaDoExercicio(ex)

  const cabecalho = (
    <header className="at-head bb-glass">
      <button type="button" className="bb-icon-btn" aria-label="Voltar ao Painel" onClick={() => navigate('/')}>
        <ChevronLeft size={20} aria-hidden />
      </button>
      <div className="at-head-mid">
        <p className="at-eyebrow">{eyebrow}</p>
        <h1 className="at-title">{treino.nome}</h1>
      </div>
      {!ativa.resultado &&
        (iniciado ? (
          <Button variant="secondary" size="sm" icon={Flag} onClick={() => setDialogo(pendentes.length ? 'partial' : 'complete')}>
            Finalizar treino
          </Button>
        ) : (
          treinos.length > 1 && (
            <Button variant="secondary" size="sm" icon={Repeat} onClick={() => setTrocando(true)}>
              Trocar
            </Button>
          )
        ))}
    </header>
  )

  // Depois de encerrar: card de resultado.
  if (ativa.resultado) {
    const parcial = ativa.resultado === 'parcial'
    return (
      <div className="flex flex-col gap-5">
        {cabecalho}
        <section className="bb-card at-done">
          <StatusBadge status={parcial ? 'partial' : 'complete'}>
            {parcial ? 'Registrado como Parcial' : 'Registrado como Completo'}
          </StatusBadge>
          <h2>{parcial ? 'Treino encerrado' : 'Treino concluído'}</h2>
          <div className="at-done-stats">
            <div>
              <b>
                {seriesFeitas}/{total}
              </b>
              <span>Séries</span>
            </div>
            <div>
              <b>
                {exerciciosFeitos}/{nEx}
              </b>
              <span>Exercícios</span>
            </div>
          </div>
          {parcial && !!ativa.naoCumprido?.length && (
            <div className="flex w-full flex-col gap-2">
              <p className="text-body-sm text-ink-muted">Ficou faltando (vai para o histórico):</p>
              <ul className="bb-dialog-list">
                {ativa.naoCumprido.map((m) => (
                  <li key={m.exercicioId}>
                    <span>{m.nome}</span>
                    <b>{textoSeries(m.feitas, m.series)}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button block glow iconRight={ChevronRight} onClick={() => navigate('/')}>
            Voltar ao Painel
          </Button>
        </section>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {cabecalho}

      <section className="bb-card at-sum" aria-label="Progresso do treino">
        <ProgressRing value={pct} size={56} stroke={6} label="Séries do treino" />
        <div className="at-sum-body">
          <b>
            {seriesFeitas} de {total} séries
          </b>
          <span>
            {exerciciosFeitos} de {nEx} exercícios
          </span>
        </div>
      </section>

      {ex && (
        <TrackExerciseCard
          key={ex.id}
          name={ex.nome}
          sets={ex.series}
          reps={ex.reps}
          load={ex.carga}
          done={feitas(ex.id)}
          position={`Agora · ${feitos.length + 1} de ${nEx}`}
          notStarted={!iniciado}
          firstLabel={`Primeiro · 1 de ${nEx}`}
          onStart={() => comecarTreino(hoje)}
          thumb={midiaAtual.video ? midiaAtual.miniatura : undefined}
          onChange={(n) => registrar(ex.id, n)}
          onDemo={() => setDemo(ex.id)}
          onLater={fila.length ? () => fazerDepois(ex.id) : undefined}
          onNext={pendentes.some((id) => id !== ex.id) ? () => setFixo(null) : undefined}
        />
      )}

      {fila.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeader title="Próximos" subtitle="Arraste pela alça para mudar a ordem" />
          <DndContext
            sensors={sensores}
            collisionDetection={closestCenter}
            onDragEnd={aoSoltar}
            accessibility={{
              announcements: anuncios,
              screenReaderInstructions: {
                draggable:
                  'Para reordenar, pressione espaço ou Enter na alça, use as setas para mover e pressione espaço ou Enter de novo para soltar. Esc cancela.',
              },
            }}
          >
            <SortableContext items={fila} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2">
                {fila.map((id, k) => {
                  const e = porId.get(id)!
                  return (
                    <ItemFila
                      key={id}
                      id={id}
                      index={feitos.length + 2 + k}
                      name={e.nome}
                      sets={e.series}
                      reps={e.reps}
                      load={e.carga}
                      done={feitas(id)}
                      onNow={() => agoraEste(id)}
                    />
                  )
                })}
              </div>
            </SortableContext>
          </DndContext>
        </section>
      )}

      {feitos.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeader title="Feitos" subtitle={feitos.length === 1 ? '1 exercício' : `${feitos.length} exercícios`} />
          <div className="flex flex-col gap-2">
            {feitos.map((id) => {
              const e = porId.get(id)!
              return <QueueRow key={id} name={e.nome} sets={e.series} reps={e.reps} load={e.carga} status="done" />
            })}
          </div>
        </section>
      )}

      <DemoSheet
        open={!!exDemo}
        title={exDemo?.nome ?? ''}
        hasDemo={midiaDemo.doCatalogo}
        video={midiaDemo.video}
        poster={midiaDemo.miniatura}
        onClose={() => setDemo(null)}
      />

      <FinishDialog
        open={!!dialogo}
        variant={dialogo ?? 'complete'}
        missing={dialogo === 'partial' ? faltando() : []}
        onConfirm={encerrar}
        onCancel={() => setDialogo(null)}
      />

      <Sheet open={trocando} eyebrow="Trocar treino do dia" title="Qual treino você vai fazer?" onClose={() => setTrocando(false)}>
        <p className="bb-sheet-note">
          {ativa.origem === 'reposicao'
            ? 'A reposição é desfeita e o treino volta para a lista de pulados.'
            : ativa.origem === 'troca'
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
                  setFixo(null)
                  setTrocando(false)
                }}
              >
                <span className="bb-queue-grip is-static">
                  <b className="font-display">{t.letra}</b>
                </span>
                <span className="bb-queue-body">
                  <span className="bb-queue-name">{t.nome}</span>
                  <span className="bb-queue-meta">
                    Treino {t.letra} · {t.exercicios.length} exercícios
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
