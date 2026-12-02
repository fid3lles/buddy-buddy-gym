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
import { ArrowUpDown, Check, Plus, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useState, type ComponentProps, type HTMLAttributes } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button, ConfirmDialog, Toast, WorkoutCard } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { MAX_TREINOS, letraDaPosicao } from '../lib/letras'
import { sessaoAtiva, temProgresso } from '../lib/rotacao'
import { useTreinoStore, type ExclusaoTreino } from '../store/useTreinoStore'

type Aviso = { id: number; texto: string; desfazer?: ExclusaoTreino }

/** Identifica cada aviso, para reiniciar o tempo e a animação a cada novo aviso. */
let proximoAviso = 1
type EstadoNavegacao = { novoId?: string; aviso?: string } | null

type CartaoArrastavelProps = Omit<ComponentProps<typeof WorkoutCard>, 'rowRef' | 'style' | 'handleRef' | 'handleProps' | 'dragging'> & {
  id: string
}

/** Cartão de treino arrastável pela alça (só no modo de reordenação). */
function CartaoArrastavel({ id, ...props }: CartaoArrastavelProps) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id })
  return (
    <WorkoutCard
      {...props}
      rowRef={setNodeRef}
      handleRef={setActivatorNodeRef}
      handleProps={{ ...attributes, ...listeners } as HTMLAttributes<HTMLButtonElement>}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      dragging={isDragging}
    />
  )
}

/** Meus treinos: lista da rotação e modo "Gerenciar treinos" (reordenar por arrastar e excluir com desfazer). */
export default function MeusTreinos() {
  const navigate = useNavigate()
  const location = useLocation()
  const treinos = useTreinoStore((s) => s.treinos)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const reordenarTreinos = useTreinoStore((s) => s.reordenarTreinos)
  const excluirTreino = useTreinoStore((s) => s.excluirTreino)
  const desfazerExclusao = useTreinoStore((s) => s.desfazerExclusao)

  // Vindo da criação de um treino: destaca o novo e mostra o aviso.
  const [chegada] = useState(() => location.state as EstadoNavegacao)
  const [novoId, setNovoId] = useState<string | null>(chegada?.novoId ?? null)
  const [aviso, setAviso] = useState<Aviso | null>(chegada?.aviso ? { id: 0, texto: chegada.aviso } : null)
  const [reordenando, setReordenando] = useState(false)
  const [excluindo, setExcluindo] = useState<string | null>(null)

  useEffect(() => {
    if (chegada) navigate(location.pathname, { replace: true, state: null })
  }, [chegada, navigate, location.pathname])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 6000)
    return () => clearTimeout(t)
  }, [aviso])

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const avisar = (texto: string, desfazer?: ExclusaoTreino) => setAviso({ id: proximoAviso++, texto, desfazer })
  const ids = treinos.map((t) => t.id)
  const cheio = treinos.length >= MAX_TREINOS
  const modoReordenar = reordenando && treinos.length > 1

  const aoSoltar = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    reordenarTreinos(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }

  const nome = (id: string | number) => treinos.find((t) => t.id === String(id))?.nome ?? 'treino'
  const posicao = (id: string | number) => ids.indexOf(String(id))
  const anuncios: Announcements = {
    onDragStart: ({ active }) => `Pegou ${nome(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nome(active.id)} vira o treino ${letraDaPosicao(posicao(over.id))}.` : ''),
    onDragEnd: ({ active, over }) => (over ? `${nome(active.id)} agora é o treino ${letraDaPosicao(posicao(over.id))}.` : `${nome(active.id)} solto.`),
    onDragCancel: ({ active }) => `Movimento cancelado. ${nome(active.id)} voltou ao lugar.`,
  }

  // Confirmação de exclusão: explica a consequência para as letras.
  const iExcluir = excluindo ? ids.indexOf(excluindo) : -1
  const tExcluir = iExcluir >= 0 ? treinos[iExcluir] : undefined
  const sobem = tExcluir ? treinos.slice(iExcluir + 1).map((_, k) => `${letraDaPosicao(iExcluir + 1 + k)} vira ${letraDaPosicao(iExcluir + k)}`) : []
  const ativaHoje = sessaoAtiva(sessoes, hojeISO())
  const descartaHoje = !!tExcluir && ativaHoje?.treinoId === tExcluir.id && !ativaHoje.resultado && temProgresso(ativaHoje)

  const confirmarExclusao = () => {
    if (!tExcluir) return
    const letra = letraDaPosicao(iExcluir)
    const desfazer = excluirTreino(tExcluir.id)
    setExcluindo(null)
    setNovoId(null)
    if (treinos.length - 1 < 2) setReordenando(false)
    avisar(`Treino ${letra} excluído`, desfazer)
  }

  const rotacao = treinos.length ? [...treinos.map((t) => t.letra), treinos[0].letra].join(' → ') : ''

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="mt-title">Meus treinos</h1>
        <p className="mt-sub">{treinos.length ? `A rotação segue a ordem da lista: ${rotacao}` : 'Monte os treinos da sua rotação.'}</p>
      </header>

      {modoReordenar ? (
        <div className="mt-banner" role="status">
          <ArrowUpDown size={18} aria-hidden className="flex-none" />
          <span>Arraste pela alça para mudar a ordem ou toque na lixeira para excluir. As letras seguem a posição.</span>
          <Button
            size="sm"
            icon={Check}
            onClick={() => {
              setReordenando(false)
              avisar('Ordem da rotação salva')
            }}
          >
            Concluir
          </Button>
        </div>
      ) : (
        <div className="mt-bar">
          <span className="mt-count">
            <b>{treinos.length}</b> de {MAX_TREINOS} treinos
          </span>
          {treinos.length > 1 && (
            <Button
              variant="secondary"
              size="sm"
              icon={ArrowUpDown}
              onClick={() => {
                setReordenando(true)
                setNovoId(null)
              }}
            >
              Gerenciar treinos
            </Button>
          )}
        </div>
      )}

      {treinos.length === 0 ? (
        <div className="mt-empty">Nenhum treino ainda. Adicione o primeiro: ele será o treino A.</div>
      ) : modoReordenar ? (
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
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {treinos.map((t) => (
                <CartaoArrastavel
                  key={t.id}
                  id={t.id}
                  letter={t.letra}
                  icon={t.icone}
                  name={t.nome}
                  count={t.exercicios.length}
                  reordering
                  onDelete={() => setExcluindo(t.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex flex-col gap-2">
          {treinos.map((t) => (
            <WorkoutCard key={t.id} letter={t.letra} icon={t.icone} name={t.nome} count={t.exercicios.length} isNew={t.id === novoId} />
          ))}
        </div>
      )}

      {!modoReordenar && (
        <div className="flex flex-col gap-3">
          <Button block glow={!cheio} icon={Plus} disabled={cheio} onClick={() => navigate('/meus-treinos/novo')}>
            Adicionar treino
          </Button>
          <p className="mt-note">
            {cheio
              ? `Limite de ${MAX_TREINOS} treinos (A a ${letraDaPosicao(MAX_TREINOS - 1)}). Exclua um treino para adicionar outro.`
              : `O novo treino entra no fim da rotação como treino ${letraDaPosicao(treinos.length)}.`}
          </p>
        </div>
      )}

      <ConfirmDialog
        open={!!tExcluir}
        title={tExcluir ? `Excluir o treino ${letraDaPosicao(iExcluir)}?` : ''}
        text={
          tExcluir
            ? `${tExcluir.nome} sai da rotação.` +
              (sobem.length ? ` Os treinos seguintes sobem uma letra: ${sobem.join(', ')}.` : '') +
              (descartaHoje ? ' As séries registradas hoje nesse treino serão descartadas.' : '')
            : undefined
        }
        confirmLabel="Excluir treino"
        onConfirm={confirmarExclusao}
        onCancel={() => setExcluindo(null)}
      />

      <Toast
        key={aviso?.id}
        open={!!aviso}
        icon={aviso?.desfazer ? Trash2 : Check}
        actionLabel={aviso?.desfazer ? 'Desfazer' : undefined}
        actionIcon={Undo2}
        onAction={() => {
          if (!aviso?.desfazer) return
          desfazerExclusao(aviso.desfazer)
          avisar('Exclusão desfeita')
        }}
      >
        {aviso?.texto}
      </Toast>
    </div>
  )
}
