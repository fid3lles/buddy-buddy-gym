import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, ScrollRestoration, useNavigate } from 'react-router'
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
import { CATALOGO, GRUPOS_MUSCULARES, exercicioDoCatalogo, urlMidia } from '../data/catalogo'
import { normalizar } from '../lib/busca'
import { MAX_TREINOS, letraDaPosicao } from '../lib/letras'
import { useTreinoStore } from '../store/useTreinoStore'
import type { IconeTreino } from '../types'

type Unidade = 'kg' | 'lbs'

/** Exercício no rascunho do treino. `ref` identifica a origem: "c<id>" (catálogo), "x<id>" (customizado) ou "n<n>" (customizado a criar). */
type ItemRascunho = {
  ref: string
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

/** Novo treino em duas etapas: (1) nome e ícone; (2) exercícios do banco ou customizados. */
export default function NovoTreino() {
  const navigate = useNavigate()
  const treinos = useTreinoStore((s) => s.treinos)
  const customizados = useTreinoStore((s) => s.exerciciosCustomizados)
  const adicionarTreino = useTreinoStore((s) => s.adicionarTreino)
  const criarExercicioCustomizado = useTreinoStore((s) => s.criarExercicioCustomizado)

  const [etapa, setEtapa] = useState<1 | 2>(1)
  const [nome, setNome] = useState('')
  const [icone, setIcone] = useState<IconeTreino | null>(null)
  const [itens, setItens] = useState<ItemRascunho[]>([])
  const [busca, setBusca] = useState('')
  const [painel, setPainel] = useState<Painel>(null)
  const [descartando, setDescartando] = useState(false)
  const [seq, setSeq] = useState(1)

  const letra = letraDaPosicao(treinos.length)
  const temRascunho = !!nome.trim() || !!icone || itens.length > 0
  const sair = () => navigate('/meus-treinos')

  const moldura = (conteudo: React.ReactNode) => (
    <div className="app-bg">
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-5 px-4 pt-5">{conteudo}</main>
      <ScrollRestoration />
    </div>
  )

  if (treinos.length >= MAX_TREINOS) {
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
  const refsNoTreino = new Set(itens.map((i) => i.ref))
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

  const abrirConfig = (r: Resultado) =>
    setPainel({
      tipo: 'config',
      editando: false,
      item: { ref: r.ref, nome: r.nome, catalogoId: r.catalogoId, customizadoId: r.customizadoId, series: 3, reps: 12, carga: '', unidade: 'kg' },
    })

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
    if (!icone) return
    const id = adicionarTreino({
      nome,
      icone,
      exercicios: itens.map((e) => ({
        nome: e.nome,
        series: e.series,
        reps: String(e.reps),
        carga: e.carga ? `${e.carga.replace('.', ',')} ${e.unidade}` : '',
        catalogoId: e.catalogoId,
        customizadoId: e.customizadoId,
      })),
    })
    if (id) navigate('/meus-treinos', { state: { novoId: id, aviso: `Treino ${letra} criado: ${nome.trim()}` } })
  }

  const config = painel?.tipo === 'config' ? painel : null
  const videoConfig = urlMidia(exercicioDoCatalogo(config?.item.catalogoId)?.video)
  const custom = painel?.tipo === 'custom' ? painel : null
  const mudarConfig = (patch: Partial<ItemRascunho>) => config && setPainel({ ...config, item: { ...config.item, ...patch } })

  const dialogoDescartar = (
    <ConfirmDialog
      open={descartando}
      title="Descartar novo treino?"
      text="O nome, o ícone e os exercícios escolhidos serão perdidos."
      icon={Trash2}
      confirmLabel="Descartar"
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
        <header className="mt-head">
          <button type="button" className="bb-icon-btn" aria-label="Cancelar novo treino" onClick={() => (temRascunho ? setDescartando(true) : sair())}>
            <X size={20} aria-hidden />
          </button>
          <h1>Novo treino</h1>
        </header>
        <StepIndicator steps={ETAPAS} current={0} />
        <section className="bb-card mt-preview">
          <span className="bb-wcard-letter" aria-hidden>
            {letra}
          </span>
          <div className="mt-preview-body">
            <b>{nome.trim() || `Treino ${letra}`}</b>
            <span>A letra é automática: entra no fim da rotação como treino {letra}.</span>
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
          <Button block glow={ok} disabled={!ok} iconRight={ChevronRight} onClick={() => setEtapa(2)}>
            Continuar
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
      <header className="mt-head">
        <button type="button" className="bb-icon-btn" aria-label="Voltar para os dados do treino" onClick={() => setEtapa(1)}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <h1>
          Treino {letra} · {nome.trim()}
        </h1>
      </header>
      <StepIndicator steps={ETAPAS} current={1} />

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="No treino"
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
                <button type="button" className="bb-icon-btn" aria-label={`Editar ${e.nome}`} onClick={() => setPainel({ tipo: 'config', item: e, editando: true })}>
                  <Pencil size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  className="bb-icon-btn bb-icon-btn-danger"
                  aria-label={`Remover ${e.nome}`}
                  onClick={() => setItens((lista) => lista.filter((x) => x.ref !== e.ref))}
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
            <CatalogRow key={r.ref} name={r.nome} meta={r.meta} custom={r.custom} thumb={r.thumb} added={refsNoTreino.has(r.ref)} onAdd={() => abrirConfig(r)} />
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
        <Button block glow={itens.length > 0} disabled={!itens.length} icon={Check} onClick={concluir}>
          Concluir treino {letra}
        </Button>
        {!itens.length && <p className="mt-note">Adicione pelo menos um exercício.</p>}
      </div>

      <Sheet
        open={!!config}
        eyebrow={config?.editando ? 'Editar exercício' : `Adicionar ao treino ${letra}`}
        title={config?.item.nome ?? ''}
        onClose={() => setPainel(null)}
        footer={
          config && (
            <Button block glow icon={Check} onClick={() => salvarItem(config.item)}>
              {config.editando ? 'Salvar alterações' : 'Adicionar ao treino'}
            </Button>
          )
        }
      >
        {videoConfig && config && (
          <DemoVideo compact src={videoConfig} poster={urlMidia(exercicioDoCatalogo(config.item.catalogoId)?.miniatura)} title={config.item.nome} />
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
              <Segmented label="Unidade da carga" options={['kg', 'lbs'] as Unidade[]} value={config.item.unidade} onChange={(u) => mudarConfig({ unidade: u })} />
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
                  item: { ref: `n${seq}`, nome: custom.nome.trim(), grupoNovo: custom.grupo, series: 3, reps: 12, carga: '', unidade: 'kg' },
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
    </>,
  )
}
