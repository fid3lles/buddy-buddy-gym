import { Camera, Check, TriangleAlert, ChevronLeft, ImageIcon, Lock, ShieldCheck, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, ScrollRestoration, useNavigate } from 'react-router'
import { RecorteFoto } from '../components/RecorteFoto'
import { Avatar, Button, ChoiceList, ConfirmDialog, DateField, SettingsRow, Sheet, TextField, Toast } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { appNativo, escolherDaGaleria, tirarFoto, type ResultadoFoto } from '../lib/fotoNativa'
import { SEXOS, partesDeISO, textoPeso, validarNascimento, type DataPartes } from '../lib/perfil'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Sexo } from '../types'

type Rascunho = { nome: string; sobrenome: string; sexo: Sexo; nascimento: DataPartes; foto?: string }

/**
 * Editar perfil: nome, sexo, nascimento e foto. Altura e peso aparecem travados (por enquanto não mudam depois do
 * Onboarding). Salvar só fica ativo quando algo mudou e está válido; sair com mudanças pede confirmação.
 */
export default function EditarPerfil() {
  const navigate = useNavigate()
  const perfil = useTreinoStore((s) => s.perfil)
  const atualizarPerfil = useTreinoStore((s) => s.atualizarPerfil)
  const [hoje] = useState(hojeISO)
  const [original] = useState<Rascunho | null>(() =>
    perfil
      ? {
          nome: perfil.nome,
          sobrenome: perfil.sobrenome ?? '',
          sexo: perfil.sexo,
          nascimento: partesDeISO(perfil.nascimento),
          foto: perfil.foto,
        }
      : null,
  )
  const [rascunho, setRascunho] = useState<Rascunho | null>(original)
  const [folhaFoto, setFolhaFoto] = useState(false)
  const [descartar, setDescartar] = useState(false)
  /** Imagem escolhida aguardando o recorte (object URL). */
  const [paraRecortar, setParaRecortar] = useState<string | null>(null)
  const [erroFoto, setErroFoto] = useState(false)
  const galeria = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLInputElement>(null)

  useEffect(() => () => void (paraRecortar?.startsWith('blob:') && URL.revokeObjectURL(paraRecortar)), [paraRecortar])
  useEffect(() => {
    if (!erroFoto) return
    const t = setTimeout(() => setErroFoto(false), 5000)
    return () => clearTimeout(t)
  }, [erroFoto])

  if (!perfil || !rascunho || !original) return <Navigate to="/configuracoes" replace />

  const mudar = (patch: Partial<Rascunho>) => setRascunho({ ...rascunho, ...patch })
  const alterado = JSON.stringify(rascunho) !== JSON.stringify(original)
  const data = validarNascimento(rascunho.nascimento, hoje)
  const valido = rascunho.nome.trim().length >= 2 && rascunho.sobrenome.trim().length >= 2 && !!data.iso
  const erroNome = rascunho.nome.trim().length < 2 ? 'Use pelo menos 2 letras.' : undefined
  const erroSobrenome = rascunho.sobrenome.trim().length < 2 ? 'Use pelo menos 2 letras.' : undefined

  const voltar = () => (alterado ? setDescartar(true) : navigate('/configuracoes'))
  const salvar = () => {
    if (!alterado || !valido) return
    atualizarPerfil({ nome: rascunho.nome, sobrenome: rascunho.sobrenome, sexo: rascunho.sexo, nascimento: data.iso!, foto: rascunho.foto })
    navigate('/configuracoes', { replace: true, state: { aviso: 'Perfil atualizado' } })
  }

  // No app nativo, galeria e câmera vêm do plugin do Capacitor (com as permissões do sistema); no navegador, do seletor de arquivos.
  const usarNativo = async (abrir: () => Promise<ResultadoFoto>) => {
    setFolhaFoto(false)
    const r = await abrir()
    if ('src' in r) setParaRecortar(r.src)
    else if ('erro' in r) setErroFoto(true)
  }
  const abrirGaleria = () => (appNativo() ? usarNativo(escolherDaGaleria) : galeria.current?.click())
  const abrirCamera = () => (appNativo() ? usarNativo(tirarFoto) : camera.current?.click())

  const escolheuArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    setFolhaFoto(false)
    setParaRecortar(URL.createObjectURL(arquivo))
  }

  return (
    <div className="app-bg">
      <main className="pf">
        <header className="pf-head">
          <button type="button" className="bb-icon-btn" aria-label="Voltar" onClick={voltar}>
            <ChevronLeft size={20} aria-hidden />
          </button>
          <h1>Editar perfil</h1>
        </header>

        <div className="pf-avatar-edit">
          <button type="button" className="pf-avatar-btn" aria-label="Alterar foto de perfil" onClick={() => setFolhaFoto(true)}>
            <Avatar name={rascunho.nome} src={rascunho.foto} size={104} editable />
          </button>
          <Button variant="ghost" size="sm" icon={Camera} onClick={() => setFolhaFoto(true)}>
            {rascunho.foto ? 'Alterar foto' : 'Adicionar foto'}
          </Button>
        </div>

        <TextField label="Nome" value={rascunho.nome} maxLength={30} error={erroNome} onChange={(e) => mudar({ nome: e.target.value })} />
        <TextField
          label="Sobrenome"
          value={rascunho.sobrenome}
          maxLength={40}
          error={erroSobrenome}
          onChange={(e) => mudar({ sobrenome: e.target.value })}
        />
        <div className="pf-sec">
          <span className="bb-field-label">Sexo</span>
          <ChoiceList label="Sexo" options={SEXOS} value={rascunho.sexo} onChange={(sexo) => mudar({ sexo })} />
        </div>
        <DateField
          label="Data de nascimento"
          value={rascunho.nascimento}
          error={data.erro}
          hint={data.anos != null ? `${data.anos} anos` : undefined}
          onChange={(nascimento) => mudar({ nascimento })}
        />
        <section className="bb-card pf-locked">
          <div className="pf-locked-row">
            <div>
              <small>Altura</small>
              <b>{perfil.altura} cm</b>
            </div>
            <div>
              <small>Peso</small>
              <b>{textoPeso(perfil.peso)}</b>
            </div>
          </div>
          <p className="pf-lockline">
            <Lock size={14} aria-hidden />
            Altura e peso não podem ser alterados por enquanto.
          </p>
        </section>

        <div className="pf-foot bb-glass">
          <Button block glow={alterado && valido} disabled={!alterado || !valido} icon={Check} onClick={salvar}>
            Salvar alterações
          </Button>
          {!alterado && <p className="pf-note">Nenhuma alteração ainda.</p>}
        </div>
      </main>

      <input ref={galeria} type="file" accept="image/*" hidden onChange={escolheuArquivo} />
      <input ref={camera} type="file" accept="image/*" capture="user" hidden onChange={escolheuArquivo} />

      <Sheet
        open={folhaFoto}
        eyebrow="Foto de perfil"
        title={rascunho.foto ? 'Alterar foto' : 'Adicionar foto'}
        onClose={() => setFolhaFoto(false)}
      >
        <div className="pf-sheet-list">
          <SettingsRow icon={ImageIcon} title="Escolher da galeria" subtitle="Recorte circular em seguida" onClick={abrirGaleria} />
          <SettingsRow icon={Camera} title="Tirar foto" subtitle="Usa a câmera do aparelho" onClick={abrirCamera} />
          {rascunho.foto && (
            <SettingsRow
              icon={Trash2}
              title="Remover foto"
              subtitle="Volta a mostrar a inicial do nome"
              danger
              chevron={false}
              onClick={() => {
                mudar({ foto: undefined })
                setFolhaFoto(false)
              }}
            />
          )}
        </div>
        <p className="pf-lockline" style={{ marginTop: 'var(--space-3)' }}>
          <ShieldCheck size={14} aria-hidden />A foto fica só neste aparelho.
        </p>
      </Sheet>

      {paraRecortar && (
        <RecorteFoto
          src={paraRecortar}
          onCancel={() => setParaRecortar(null)}
          onConfirm={(foto) => {
            mudar({ foto })
            setParaRecortar(null)
          }}
        />
      )}

      <ConfirmDialog
        open={descartar}
        icon={Undo2}
        title="Descartar alterações do perfil?"
        text="As mudanças feitas no perfil não serão salvas."
        confirmLabel="Descartar alterações"
        cancelLabel="Continuar editando"
        onConfirm={() => navigate('/configuracoes')}
        onCancel={() => setDescartar(false)}
      />
      <Toast open={erroFoto} icon={TriangleAlert}>
        Não foi possível abrir a foto. Confira a permissão de câmera e fotos do app nos ajustes do aparelho.
      </Toast>
      <ScrollRestoration />
    </div>
  )
}
