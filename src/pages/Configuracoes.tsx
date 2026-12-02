import { Palette, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { DevTools } from '../components/DevTools'
import { PageHeader } from '../components/PageHeader'
import { Avatar, SettingsRow, Toast } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { nomeCompleto, resumoPerfil } from '../lib/perfil'
import { useTreinoStore } from '../store/useTreinoStore'

/** Ferramentas de teste: em `npm run dev` e na versão de testes publicada (VITE_DEV_TOOLS=true no build). */
const devToolsAtivo = import.meta.env.DEV || import.meta.env.VITE_DEV_TOOLS === 'true'

const TEXTO_TEMA = { dark: 'Escuro', light: 'Claro', system: 'Seguir o sistema' } as const

/** Ajustes: resumo do perfil e as categorias (Editar perfil, Aparência). */
export default function Configuracoes() {
  const navigate = useNavigate()
  const location = useLocation()
  const perfil = useTreinoStore((s) => s.perfil)
  const tema = useTreinoStore((s) => s.tema)
  const [hoje] = useState(hojeISO)
  // Aviso vindo de outra tela (ex.: "Perfil atualizado" ao salvar o perfil).
  const [aviso, setAviso] = useState<string | null>(() => (location.state as { aviso?: string } | null)?.aviso ?? null)

  useEffect(() => {
    if (location.state) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(t)
  }, [aviso])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Ajustes" />
      {perfil && (
        <section className="bb-card pf-profile">
          <Avatar name={perfil.nome} src={perfil.foto} size={64} />
          <div className="pf-profile-body">
            <b className="truncate">{nomeCompleto(perfil)}</b>
            <span>{resumoPerfil(perfil, hoje)}</span>
          </div>
        </section>
      )}
      <section className="pf-sec">
        <p className="pf-label">Preferências</p>
        <SettingsRow
          icon={UserRound}
          title="Editar perfil"
          subtitle="Nome, sexo, nascimento e foto"
          onClick={() => navigate('/configuracoes/perfil')}
        />
        <SettingsRow
          icon={Palette}
          title="Aparência"
          subtitle="Tema do app"
          value={TEXTO_TEMA[tema]}
          onClick={() => navigate('/configuracoes/aparencia')}
        />
      </section>
      {devToolsAtivo && <DevTools onAviso={setAviso} />}
      <Toast open={!!aviso}>{aviso}</Toast>
    </div>
  )
}
