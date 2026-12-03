import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, Undo2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, ScrollRestoration, useNavigate, useParams } from 'react-router'
import {
  DemoVideo,
  Button,
  CatalogRow,
  Chip,
  ConfirmDialog,
  IconPicker,
  NumberField,
  SearchField,
  SectionHeader,
  Segmented,
  Sheet,
  StepIndicator,
  TextField,
} from '../components/ui'
import { CATALOGO, GRUPOS_MUSCULARES, catalogoDoExercicio, midiaDoExercicio, urlMidia } from '../data/catalogo'
import { normalizar } from '../lib/busca'
import { desenharIconeTreino } from '../lib/iconesTreino'
import { hojeISO } from '../lib/datas'
import { MAX_TREINOS, letraDaPosicao } from '../lib/letras'
import { feitasDe, sessaoEmAndamento } from '../lib/rotacao'
import { resumoPendencias, useEdicaoLista } from '../store/useEdicaoLista'
import { useTreinoStore } from '../store/useTreinoStore'
import type { ExercicioNoTreino, IconeTreino, Treino } from '../types'
import type { AvisoMeusTreinos, EstadoNavegacao } from './MeusTreinos'

type Unidade = 'kg' | 'lbs'

/**
 * Exercício no rascunho do treino. `ref` identifica o item: "c<id>" (catálogo), "x<id>" (customizado), "n<n>"
 * (customizado a criar) ou "e<id>" (exercício que já estava no treino editado).
 */
type ItemRascunho = {
  ref: string
  /** Id do exercício no treino (só na edição): mantém as séries já registradas. */
  id?: string
  /** Reps e carga como estavam salvas (ex.: "10–12", "22,5 kg"), usadas de volta se o item não mudar. */
  repsTexto?: string
  cargaTexto?: string
  nome: string
  catalogoId?: number
  customizadoId?: string
  /** Customizado novo: é criado no banco do usuário ao salvar a configuração. */
  grupoNovo?: string
  series: number
  reps: number
  carga: string
  unidade: Unidade
}

type Painel = { tipo: 'config'; item: ItemRascunho; editando: boolean } | { tipo: 'custom'; nome: string; grupo: string | null } | null

type Resultado = { ref: string; nome: string; meta: string; custom: boolean; catalogoId?: number; customizadoId?: string; thumb?: string }

const ETAPAS = ['Dados do treino', 'Exercícios']
const LIMITE_RESULTADOS = 30
const resumo = (e: ItemRascunho) => `${e.series} séries × ${e.reps} reps · ${e.carga ? `${e.carga} ${e.unidade}` : 'sem carga'}`

/** Exercício salvo → item do rascunho (edição). */
function paraRascunho(e: ExercicioNoTreino): ItemRascunho {
  const carga = e.carga.trim().match(/^([\d.,]+)\s*(kg|lbs)$/i)
  const reps = parseInt(e.reps, 10)
  return {
    ref: `e${e.id}`,
    id: e.id,
    nome: e.nome,
    catalogoId: e.catalogoId,
    customizadoId: e.customizadoId,
    series: e.series,
    reps: reps > 0 ? reps : 12,
    repsTexto: e.reps,
    carga: carga ? carga[1] : '',
    unidade: carga && carga[2].toLowerCase() === 'lbs' ? 'lbs' : 'kg',
    cargaTexto: e.carga,
  }
}

/** Item do rascunho → exercício salvo. Reps e carga que não mudaram voltam como estavam escritas. */
function paraExercicio(e: ItemRascunho, original?: ItemRascunho): Omit<ExercicioNoTreino, 'id'> & { id?: string } {
  const cargaIgual = original && original.carga === e.carga && original.unidade === e.unidade
  return {
    id: e.id,
    nome: e.nome,
    series: e.series,
    reps: original && original.reps === e.reps && e.repsTexto ? e.repsTexto : String(e.reps),
    carga: cargaIgual && e.cargaTexto != null ? e.cargaTexto : e.carga ? `${e.carga.replace('.', ',')} ${e.unidade}` : '',
    catalogoId: e.catalogoId,
    customizadoId: e.customizadoId,
  }
}

/** Origem do item, para marcar no banco o que já está no treino ("c<id>" ou "x<id>"). */
function origemDo(e: ItemRascunho) {
  if (e.customizadoId) return `x${e.customizadoId}`
  const c = catalogoDoExercicio(e)
  return c ? `c${c.id}` : e.ref
}

const retrato = (nome: string, icone: IconeTreino | null, itens: ItemRascunho[]) => JSON.stringify({ nome: nome.trim(), icone, itens })

/** Rota do formulário: cria um treino (/meus-treinos/novo) ou edita um existente (/meus-treinos/:treinoId). */
export default function FormularioTreino() {
  const { treinoId } = useParams()
  const treinos = useTreinoStore((s) => s.treinos)
  if (!treinoId) return <NovoTreino />
  const original = treinos.find((t) => t.id === treinoId)
  if (!original) return <Navigate to="/meus-treinos" replace />
  return <NovoTreino key={original.id} original={original} />
}

/**
 * Treino em duas etapas: (1) nome e ícone; (2) exercícios do banco ou customizados. Com `original`, edita o treino:
 * abre nos exercícios, "Editar" leva a nome e ícone, e "Salvar alterações" grava. A letra não muda na edição.
 */
function NovoTreino({ original }: { original?: Treino }) {
  const navigate = useNavigate()
  const treinos = useTreinoStore((s) => s.treinos)
  const customizados = useTreinoStore((s) => s.exerciciosCustomizados)
  const adicionarTreino = useTreinoStore((s) => s.adicionarTreino)
  const editarTreino = useTreinoStore((s) => s.editarTreino)
  const aplicarModificacoes = useTreinoStore((s) => s.aplicarModificacoes)
  const criarExercicioCustomizado = useTreinoStore((s) => s.criarExercicioCustomizado)
  const editandoLista = useEdicaoLista((s) => s.aberto)
  const trabalho = useEdicaoLista((s) => s.trabalho)
  const fecharEdicaoLista = useEdicaoLista((s) => s.fechar)
  const edicao = !!original
  // Treino em andamento hoje: remover um exercício com séries registradas pede confirmação (o progresso se perde).
  const [hoje] = useState(hojeISO)
  const sessaoHoje = useTreinoStore((s) => {
    const ativa = sessaoEmAndamento(s.sessoes, hoje)
    return ativa && original && ativa.treinoId === original.id ? ativa : undefined
  })
  const [removendo, setRemovendo] = useState<ItemRascunho | null>(null)

  const [inicial] = useState(() => (original ? original.exercicios.map(paraRascunho) : []))
  const [etapa, setEtapa] = useState<1 | 2>(edicao ? 2 : 1)
  const [nome, setNome] = useState(original?.nome ?? '')
  const [icone, setIcone] = useState<IconeTreino | null>(original?.icone ?? null)
  const [itens, setItens] = useState<ItemRascunho[]>(inicial)
  const [busca, setBusca] = useState('')
  const [painel, setPainel] = useState<Painel>(null)
  const [descartando, setDescartando] = useState(false)
  const [seq, setSeq] = useState(1)
  const [retratoInicial] = useState(() => retrato(original?.nome ?? '', original?.icone ?? null, inicial))

  // Criando com o modo de edição da lista aberto: o treino novo entra depois da lista de trabalho.
  const salvos = treinos.map((t) => t.id)
  const ordemLista = editandoLista ? trabalho.filter((id) => salvos.includes(id)) : salvos
  const pendencias = resumoPendencias(salvos, ordemLista)
  const letra = original ? original.letra : letraDaPosicao(ordemLista.length)
  const mudou = edicao ? retrato(nome, icone, itens) !== retratoInicial : !!nome.trim() || !!icone || itens.length > 0
  const sair = () => navigate('/meus-treinos')

  const moldura = (conteudo: React.ReactNode) => (
    <div className="app-bg">
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-5 px-4 pt-[calc(20px+env(safe-area-inset-top))]">{conteudo}</main>
      <ScrollRestoration />
    </div>
  )

  if (!edicao && ordemLista.length >= MAX_TREINOS) {
    return moldura(
      <section className="bb-card mt-2 flex flex-col items-center gap-3 px-5 py-10 text-center">
        <h1 className="text-title">Limite de {MAX_TREINOS} treinos</h1>
        <p className="text-body-sm text-ink-muted">Exclua um treino em Meus treinos para adicionar outro.</p>
        <Link to="/meus-treinos" className="bb-btn bb-btn-primary bb-btn-md bb-btn-glow">
          Voltar para Meus treinos
        </Link>
      </section>,
    )
  }

  // ---- Etapa 2: busca ----
  const refsNoTreino = new Set(itens.map(origemDo))
  const termo = normalizar(busca)
  const todos: Resultado[] = [
    ...customizados.map((c) => ({
      ref: `x${c.id}`,
      nome: c.nome,
      meta: ['Customizado · sem demonstração', c.grupoMuscular].filter(Boolean).join(' · '),
      custom: true,
      customizadoId: c.id,
    })),
    ...CATALOGO.map((c) => ({
      ref: `c${c.id}`,
      nome: c.nome,
      meta: [c.video ? 'Com demonstração' : 'Demonstração em breve', c.grupoMuscular].filter(Boolean).join(' · '),
      custom: false,
      catalogoId: c.id,
      thumb: urlMidia(c.miniatura),
    })),
  ]
  const encontrados = termo ? todos.filter((r) => normalizar(r.nome).includes(termo)) : todos.slice(0, 6)
  const visiveis = encontrados.slice(0, LIMITE_RESULTADOS)

  const abrirConfig = (r: Resultado) => {
    // Já está no treino: abre o que existe para editar, em vez de duplicar.
    const existente = itens.find((e) => origemDo(e) === r.ref)
    if (existente) {
      setPainel({ tipo: 'config', item: existente, editando: true })
      return
    }
    setPainel({
      tipo: 'config',
      editando: false,
      item: {
        ref: r.ref,
        nome: r.nome,
        catalogoId: r.catalogoId,
        customizadoId: r.customizadoId,
        series: 3,
        reps: 12,
        carga: '',
        unidade: 'kg',
      },
    })
  }

  const salvarItem = (item: ItemRascunho) => {
    let final = item
    if (item.grupoNovo) {
      const criado = criarExercicioCustomizado(item.nome, item.grupoNovo)
      final = { ...item, ref: `x${criado.id}`, customizadoId: criado.id, grupoNovo: undefined }
    }
    setItens((lista) => {
      const i = lista.findIndex((e) => e.ref === item.ref)
      if (i < 0) return [...lista, final]
      const copia = [...lista]
      copia[i] = final
      return copia
    })
    setPainel(null)
  }

  const concluir = () => {
    if (!icone || !itens.length) return
    const voltarComAviso = (novoId: string, aviso: AvisoMeusTreinos) => {
      const estado: EstadoNavegacao = { novoId, aviso }
      navigate('/meus-treinos', { state: estado })
    }

    if (original) {
      const antes = new Map(inicial.map((e) => [e.ref, e]))
      editarTreino(original.id, { nome, icone, exercicios: itens.map((e) => paraExercicio(e, antes.get(e.ref))) })
      voltarComAviso(original.id, { titulo: `Treino ${letra} atualizado` })
      return
    }

    // Concluir a criação aplica as alterações pendentes da lista (com Desfazer) e fecha o modo de edição.
    const antes = editandoLista && pendencias.total ? aplicarModificacoes(ordemLista) : undefined
    if (editandoLista) fecharEdicaoLista()
    const id = adicionarTreino({ nome, icone, exercicios: itens.map((e) => paraExercicio(e)) })
    if (!id) return sair()
    voltarComAviso(id, {
      titulo: `Treino ${letra} criado`,
      detalhe: antes ? `Alterações salvas: ${pendencias.texto}` : undefined,
      // Desfazer volta a lista de antes e mantém o treino novo; só cabe se não passar do limite.
      desfazer: antes && antes.treinos.length < MAX_TREINOS ? antes : undefined,
    })
  }

  const config = painel?.tipo === 'config' ? painel : null
  const midiaConfig = midiaDoExercicio(config?.item)
  const custom = painel?.tipo === 'custom' ? painel : null
  const mudarConfig = (patch: Partial<ItemRascunho>) => config && setPainel({ ...config, item: { ...config.item, ...patch } })

  const remover = (e: ItemRascunho) => setItens((lista) => lista.filter((x) => x.ref !== e.ref))
  const feitasRemovendo = removendo?.id ? feitasDe(sessaoHoje, removendo.id) : 0
  const dialogoRemover = (
    <ConfirmDialog
      open={!!removendo}
      title={`Remover ${removendo?.nome ?? 'exercício'}?`}
      text={`Este treino está em andamento e você já registrou ${feitasRemovendo} de ${removendo?.series ?? 0} séries deste exercício hoje. Ao remover, você perderá esse progresso.`}
      confirmLabel="Remover e perder progresso"
      cancelLabel="Manter exercício"
      onConfirm={() => {
        if (removendo) remover(removendo)
        setRemovendo(null)
      }}
      onCancel={() => setRemovendo(null)}
    />
  )

  const tentarSair = () => (mudou ? setDescartando(true) : sair())
  const dialogoDescartar = (
    <ConfirmDialog
      open={descartando}
      title={edicao ? `Descartar alterações do treino ${letra}?` : 'Descartar novo treino?'}
      text={
        edicao
          ? 'As mudanças feitas neste treino não serão salvas.'
          : 'O que você preencheu será perdido. Você volta para a lista como estava.'
      }
      icon={edicao ? Undo2 : Trash2}
      confirmLabel={edicao ? 'Descartar alterações' : 'Descartar novo treino'}
      cancelLabel="Continuar editando"
      onConfirm={sair}
      onCancel={() => setDescartando(false)}
    />
  )

  // ---- Etapa 1: dados do treino ----
  if (etapa === 1) {
    const ok = !!nome.trim() && !!icone
    return moldura(
      <>
        {edicao ? (
          <header className="mt-head mt-head-fixo bb-glass">
            <button type="button" className="bb-icon-btn" aria-label="Voltar para os exercícios" onClick={() => setEtapa(2)} disabled={!ok}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <h1>Nome e ícone · Treino {letra}</h1>
          </header>
        ) : (
          <>
            <header className="mt-head">
              <button type="button" className="bb-icon-btn" aria-label="Cancelar novo treino" onClick={tentarSair}>
                <X size={20} aria-hidden />
              </button>
              <h1>Novo treino</h1>
            </header>
            <StepIndicator steps={ETAPAS} current={0} />
          </>
        )}
        <section className="bb-card mt-preview">
          <span className="bb-wcard-letter" aria-hidden>
            {letra}
          </span>
          <div className="mt-preview-body">
            <b>{nome.trim() || `Treino ${letra}`}</b>
            <span>
              {edicao
                ? 'A letra não muda na edição: ela só muda quando você reordena a lista.'
                : `A letra é automática: entra no fim da rotação como treino ${letra}.`}
            </span>
          </div>
        </section>
        <TextField
          label="Nome do treino"
          placeholder="Ex.: Costas e bíceps"
          value={nome}
          maxLength={40}
          autoComplete="off"
          onChange={(e) => setNome(e.target.value)}
          hint="Até 40 caracteres."
        />
        <div className="flex flex-col gap-3">
          <p className="mt-label">Ícone do treino</p>
          <IconPicker value={icone} onChange={setIcone} />
        </div>
        <div className="mt-foot bb-glass">
          <Button
            block
            glow={ok}
            disabled={!ok}
            icon={edicao ? Check : undefined}
            iconRight={edicao ? undefined : ChevronRight}
            onClick={() => setEtapa(2)}
          >
            {edicao ? 'Pronto' : 'Continuar'}
          </Button>
          {!ok && <p className="mt-note">Dê um nome e escolha um ícone para continuar.</p>}
        </div>
        {dialogoDescartar}
      </>,
    )
  }

  // ---- Etapa 2: exercícios ----
  return moldura(
    <>
      {edicao ? (
        <>
          <header className="mt-head mt-head-fixo bb-glass">
            <button type="button" className="bb-icon-btn" aria-label="Voltar para Meus treinos" onClick={tentarSair}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <h1>Editando treino {letra}</h1>
          </header>
          <section className="bb-card mt-ident">
            <span className="bb-wcard-letter" aria-label={`Treino ${letra}`}>
              {letra}
            </span>
            <span className="bb-wcard-ico" aria-hidden>
              {desenharIconeTreino(icone ?? undefined, 22)}
            </span>
            <span className="mt-ident-body">
              <b>{nome.trim()}</b>
              <span>Nome e ícone</span>
            </span>
            <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEtapa(1)}>
              Editar
            </Button>
          </section>
        </>
      ) : (
        <>
          <header className="mt-head">
            <button type="button" className="bb-icon-btn" aria-label="Voltar para os dados do treino" onClick={() => setEtapa(1)}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <h1>
              Treino {letra} · {nome.trim()}
            </h1>
          </header>
          <StepIndicator steps={ETAPAS} current={1} />
        </>
      )}

      <section className="flex flex-col gap-3">
        <SectionHeader
          title={edicao ? 'Exercícios' : 'No treino'}
          subtitle={itens.length ? `${itens.length} ${itens.length === 1 ? 'exercício' : 'exercícios'}` : 'Nenhum exercício ainda'}
        />
        {itens.length ? (
          <div className="flex flex-col gap-2">
            {itens.map((e, i) => (
              <div key={e.ref} className="mt-added">
                <em>{i + 1}</em>
                <span className="mt-added-body">
                  <b>{e.nome}</b>
                  <span>
                    {resumo(e)}
                    {e.customizadoId ? ' · customizado' : ''}
                  </span>
                </span>
                <button
                  type="button"
                  className="bb-icon-btn"
                  aria-label={`Editar ${e.nome}`}
                  onClick={() => setPainel({ tipo: 'config', item: e, editando: true })}
                >
                  <Pencil size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  className="bb-icon-btn bb-icon-btn-danger"
                  aria-label={`Remover ${e.nome}`}
                  onClick={() => (e.id && feitasDe(sessaoHoje, e.id) > 0 ? setRemovendo(e) : remover(e))}
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-empty">Busque abaixo e toque em Adicionar para montar o treino.</div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeader title="Adicionar exercícios" subtitle="Banco de exercícios do app" />
        <SearchField value={busca} onChange={setBusca} placeholder="Buscar no banco de exercícios" />
        <p className="mt-sub !m-0" aria-live="polite">
          {termo
            ? encontrados.length
              ? `${encontrados.length} ${encontrados.length === 1 ? 'resultado' : 'resultados'} para “${busca.trim()}”` +
                (encontrados.length > visiveis.length ? ` · mostrando ${visiveis.length}` : '')
              : `Nenhum resultado para “${busca.trim()}”`
            : 'Sugestões'}
        </p>
        <div className="flex flex-col gap-2">
          {visiveis.map((r) => (
            <CatalogRow
              key={r.ref}
              name={r.nome}
              meta={r.meta}
              custom={r.custom}
              thumb={r.thumb}
              added={refsNoTreino.has(r.ref)}
              onAdd={() => abrirConfig(r)}
            />
          ))}
        </div>
        <div className="bb-card mt-custom">
          <span className="bb-wcard-ico" aria-hidden>
            <Pencil size={18} />
          </span>
          <div className="mt-custom-body">
            <b>Não encontrou o exercício?</b>
            <span>Crie um customizado, sem demonstração.</span>
          </div>
          <Button variant="secondary" size="sm" icon={Plus} onClick={() => setPainel({ tipo: 'custom', nome: busca.trim(), grupo: null })}>
            Criar
          </Button>
        </div>
      </section>

      <div className="mt-foot bb-glass">
        {edicao ? (
          <Button block glow={mudou && itens.length > 0} disabled={!mudou || !itens.length} icon={Check} onClick={concluir}>
            Salvar alterações
          </Button>
        ) : (
          <Button block glow={itens.length > 0} disabled={!itens.length} icon={Check} onClick={concluir}>
            Concluir treino {letra}
          </Button>
        )}
        {!itens.length ? (
          <p className="mt-note">O treino precisa de pelo menos um exercício.</p>
        ) : (
          edicao && !mudou && <p className="mt-note">Nenhuma alteração ainda.</p>
        )}
      </div>

      <Sheet
        open={!!config}
        eyebrow={config?.editando ? 'Editar exercício' : `Adicionar ao treino ${letra}`}
        title={config?.item.nome ?? ''}
        onClose={() => setPainel(null)}
        footer={
          config && (
            <Button block glow icon={Check} onClick={() => salvarItem(config.item)}>
              {config.editando ? 'Salvar exercício' : 'Adicionar ao treino'}
            </Button>
          )
        }
      >
        {midiaConfig.video && config && (
          <DemoVideo compact src={midiaConfig.video} poster={midiaConfig.miniatura} title={config.item.nome} />
        )}
        {config && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Séries" value={config.item.series} min={1} max={10} onChange={(v) => mudarConfig({ series: v })} />
              <NumberField label="Repetições" value={config.item.reps} min={1} max={100} onChange={(v) => mudarConfig({ reps: v })} />
            </div>
            <div className="mt-load">
              <TextField
                label="Carga"
                placeholder="Opcional"
                inputMode="decimal"
                autoComplete="off"
                value={config.item.carga}
                onChange={(e) => mudarConfig({ carga: e.target.value.replace(/[^0-9.,]/g, '') })}
                hint="Deixe vazio se não usar carga."
              />
              <Segmented
                label="Unidade da carga"
                options={['kg', 'lbs'] as Unidade[]}
                value={config.item.unidade}
                onChange={(u) => mudarConfig({ unidade: u })}
              />
            </div>
          </div>
        )}
      </Sheet>

      <Sheet
        open={!!custom}
        eyebrow="Exercício customizado"
        title="Criar exercício"
        onClose={() => setPainel(null)}
        footer={
          custom && (
            <Button
              block
              glow={!!(custom.nome.trim() && custom.grupo)}
              disabled={!(custom.nome.trim() && custom.grupo)}
              iconRight={ChevronRight}
              onClick={() => {
                if (!custom.grupo) return
                setPainel({
                  tipo: 'config',
                  editando: false,
                  item: {
                    ref: `n${seq}`,
                    nome: custom.nome.trim(),
                    grupoNovo: custom.grupo,
                    series: 3,
                    reps: 12,
                    carga: '',
                    unidade: 'kg',
                  },
                })
                setSeq((n) => n + 1)
              }}
            >
              Continuar
            </Button>
          )
        }
      >
        {custom && (
          <div className="flex flex-col gap-3">
            <TextField
              label="Nome do exercício"
              placeholder="Ex.: Abdominal na roda"
              value={custom.nome}
              maxLength={60}
              autoComplete="off"
              onChange={(e) => setPainel({ ...custom, nome: e.target.value })}
              hint="Exercícios customizados não têm demonstração."
            />
            <p className="mt-label" id="grupo-muscular">
              Grupo muscular
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="grupo-muscular">
              {GRUPOS_MUSCULARES.map((g) => (
                <Chip key={g} selected={custom.grupo === g} onClick={() => setPainel({ ...custom, grupo: g })}>
                  {g}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </Sheet>

      {dialogoDescartar}
      {dialogoRemover}
    </>,
  )
}
