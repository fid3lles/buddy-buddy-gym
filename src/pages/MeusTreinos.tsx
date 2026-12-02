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
import { Check, Plus, TriangleAlert, Undo2 } from 'lucide-react'
import { useEffect, useState, type ComponentProps, type HTMLAttributes } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ActionFab, ConfirmDialog, Toast, WorkoutCard } from '../components/ui'
import { cx } from '../components/ui/cx'
import { hojeISO } from '../lib/datas'
import { MAX_TREINOS, letraDaPosicao } from '../lib/letras'
import { avisoEmAndamento, emAndamentoHoje } from '../lib/rotacao'
import { resumoPendencias, useEdicaoLista } from '../store/useEdicaoLista'
import { useTreinoStore, type Modificacoes } from '../store/useTreinoStore'

/** Aviso encaixado à esquerda do botão principal. `desfazer` mostra a ação "Desfazer". */
export type AvisoMeusTreinos = { titulo: string; detalhe?: string; desfazer?: Modificacoes; alerta?: boolean }
type Aviso = AvisoMeusTreinos & { id: number }

/** Identifica cada aviso, para reiniciar o tempo e a animação a cada novo aviso. */
let proximoAviso = 1
export type EstadoNavegacao = { novoId?: string; aviso?: AvisoMeusTreinos } | null

type CartaoArrastavelProps = Omit<ComponentProps<typeof WorkoutCard>, 'rowRef' | 'style' | 'handleRef' | 'handleProps' | 'dragging'> & {
  id: string
}

/** Cartão de treino arrastável pela alça (só no modo de edição). */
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

/**
 * Meus treinos: lista da rotação. O botão principal abre as ações e o modo de edição (arrastar e excluir); as
 * mudanças ficam pendentes até "Confirmar modificações", com Desfazer depois. Tocar num treino abre a edição dele.
 */
export default function MeusTreinos() {
  const navigate = useNavigate()
  const location = useLocation()
  const treinos = useTreinoStore((s) => s.treinos)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const aplicarModificacoes = useTreinoStore((s) => s.aplicarModificacoes)
  const desfazerModificacoes = useTreinoStore((s) => s.desfazerModificacoes)
  const editando = useEdicaoLista((s) => s.aberto)
  const trabalho = useEdicaoLista((s) => s.trabalho)
  const abrirEdicao = useEdicaoLista((s) => s.abrir)
  const definirTrabalho = useEdicaoLista((s) => s.definir)
  const fecharEdicao = useEdicaoLista((s) => s.fechar)

  // Vindo da criação ou da edição de um treino: destaca o treino e mostra o aviso.
  const [chegada] = useState(() => location.state as EstadoNavegacao)
  const [novoId, setNovoId] = useState<string | null>(chegada?.novoId ?? null)
  const [aviso, setAviso] = useState<Aviso | null>(chegada?.aviso ? { ...chegada.aviso, id: 0 } : null)
  const [descartando, setDescartando] = useState(false)
  // Só anima a troca entre cartões normais e de edição quando o usuário entra ou sai do modo (não ao abrir a tela).
  const [animar, setAnimar] = useState(false)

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

  const avisar = (a: AvisoMeusTreinos) => setAviso({ ...a, id: proximoAviso++ })
  const porId = new Map(treinos.map((t) => [t.id, t]))
  const salvos = treinos.map((t) => t.id)
  const ordemTrabalho = trabalho.filter((id) => porId.has(id))
  const lista = editando ? ordemTrabalho.map((id) => porId.get(id)!) : treinos
  const ids = lista.map((t) => t.id)
  const pendencias = resumoPendencias(salvos, ordemTrabalho)
  const pendente = editando && pendencias.total > 0
  const cheio = lista.length >= MAX_TREINOS
  const hoje = hojeISO()

  const alternarMenu = () => {
    setAnimar(true)
    if (!editando) {
      abrirEdicao(salvos)
      setNovoId(null)
      setAviso(null)
    } else if (pendente) {
      setDescartando(true)
    } else {
      fecharEdicao()
    }
  }

  const confirmar = () => {
    const antes = aplicarModificacoes(ordemTrabalho)
    setAnimar(true)
    fecharEdicao()
    if (antes) avisar({ titulo: 'Alterações salvas', detalhe: pendencias.texto, desfazer: antes })
  }

  const excluir = (id: string) => {
    if (emAndamentoHoje(sessoes, id, hoje)) {
      avisar({ titulo: 'Treino em andamento', detalhe: avisoEmAndamento('excluir'), alerta: true })
      return
    }
    definirTrabalho(ordemTrabalho.filter((x) => x !== id))
  }

  const abrirTreino = (id: string) => {
    if (emAndamentoHoje(sessoes, id, hoje)) {
      avisar({ titulo: 'Treino em andamento', detalhe: avisoEmAndamento('editar'), alerta: true })
      return
    }
    navigate(`/meus-treinos/${id}`)
  }

  const aoSoltar = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    definirTrabalho(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
  }

  const nome = (id: string | number) => porId.get(String(id))?.nome ?? 'treino'
  const posicao = (id: string | number) => ids.indexOf(String(id))
  const anuncios: Announcements = {
    onDragStart: ({ active }) => `Pegou ${nome(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nome(active.id)} vira o treino ${letraDaPosicao(posicao(over.id))}.` : ''),
    onDragEnd: ({ active, over }) =>
      over ? `${nome(active.id)} agora é o treino ${letraDaPosicao(posicao(over.id))}.` : `${nome(active.id)} solto.`,
    onDragCancel: ({ active }) => `Movimento cancelado. ${nome(active.id)} voltou ao lugar.`,
  }

  const rotacao = lista.length ? [...lista.map((_, i) => letraDaPosicao(i)), letraDaPosicao(0)].join(' → ') : ''

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="mt-title">Meus treinos</h1>
        <p className="mt-sub">{lista.length ? `A rotação segue a ordem da lista: ${rotacao}` : 'Nenhum treino na rotação'}</p>
      </header>

      <div className="mt-bar">
        <span className="mt-count">
          <b>{lista.length}</b> de {MAX_TREINOS} treinos
        </span>
        {pendente && <span className="mt-pending">Alterações não salvas</span>}
      </div>

      {lista.length === 0 ? (
        <div className="mt-empty">Nenhum treino. Toque no + para adicionar o primeiro: ele será o treino A.</div>
      ) : editando ? (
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
            <div className={cx('flex flex-col gap-2', animar && 'mt-anim')}>
              {lista.map((t, i) => (
                <CartaoArrastavel
                  key={t.id}
                  id={t.id}
                  letter={letraDaPosicao(i)}
                  icon={t.icone}
                  name={t.nome}
                  count={t.exercicios.length}
                  reordering
                  onDelete={() => excluir(t.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className={cx('flex flex-col gap-2', animar && 'mt-anim')}>
          {lista.map((t) => (
            <WorkoutCard
              key={t.id}
              letter={t.letra}
              icon={t.icone}
              name={t.nome}
              count={t.exercicios.length}
              isNew={t.id === novoId}
              onOpen={() => abrirTreino(t.id)}
            />
          ))}
        </div>
      )}

      <div className="mt-pad-fab" aria-hidden />

      <ActionFab
        open={editando}
        onToggle={alternarMenu}
        actions={[
          // Confirmar entra mais perto do botão principal e empurra Adicionar para fora, na mesma diagonal.
          {
            id: 'confirmar',
            label: 'Confirmar modificações',
            icon: Check,
            primary: true,
            hidden: !pendente,
            badge: pendencias.total,
            onClick: confirmar,
          },
          {
            id: 'adicionar',
            label: 'Adicionar treino',
            icon: Plus,
            disabled: cheio,
            disabledHint: `limite de ${MAX_TREINOS} treinos`,
            onClick: () => navigate('/meus-treinos/novo'),
          },
        ]}
      />

      <ConfirmDialog
        open={descartando}
        title="Descartar alterações?"
        text={`Você fez mudanças que ainda não foram confirmadas (${pendencias.texto}). Se sair agora, a lista volta a ser como era.`}
        icon={Undo2}
        confirmLabel="Descartar alterações"
        cancelLabel="Continuar editando"
        onConfirm={() => {
          setDescartando(false)
          setAnimar(true)
          fecharEdicao()
        }}
        onCancel={() => setDescartando(false)}
      />

      <Toast
        key={aviso?.id}
        open={!!aviso}
        className={aviso?.alerta ? 'bb-toast-dock is-warning' : 'bb-toast-dock'}
        icon={aviso?.alerta ? TriangleAlert : Check}
        actionLabel={aviso?.desfazer ? 'Desfazer' : undefined}
        actionIcon={Undo2}
        onAction={() => {
          if (!aviso?.desfazer) return
          desfazerModificacoes(aviso.desfazer)
          avisar({ titulo: 'Modificações desfeitas' })
        }}
      >
        <span className="mt-toast-title">{aviso?.titulo}</span>
        {aviso?.detalhe && <span className="mt-toast-detail">{aviso.detalhe}</span>}
      </Toast>
    </div>
  )
}
