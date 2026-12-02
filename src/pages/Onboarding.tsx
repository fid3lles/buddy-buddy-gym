import { CalendarDays, Check, ChevronLeft, ChevronRight, Dumbbell, Lock, Play, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Navigate, ScrollRestoration, useNavigate } from 'react-router'
import { Button, ChoiceList, DateField, StepIndicator, TextField } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { SEXOS, nomeCompleto, partesVazias, primeiroNome, textoPeso, textoSexo, validarNascimento, type DataPartes } from '../lib/perfil'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Sexo } from '../types'

const ETAPAS = ['Nome', 'Sexo', 'Nascimento', 'Altura e peso']

/** Peso digitado com vírgula ("76,5") → número. */
const pesoNumero = (s: string) => Number(s.replace(',', '.'))

/**
 * Onboarding: guia de primeiro acesso, em tela cheia e sem o menu. Boas-vindas, uma pergunta por tela (nome, sexo,
 * nascimento, altura e peso, todos obrigatórios) e conclusão. Não dá para pular; o perfil é salvo ao concluir.
 */
export default function Onboarding() {
  const navigate = useNavigate()
  const concluirOnboarding = useTreinoStore((s) => s.concluirOnboarding)
  // Quem já tem perfil não volta ao guia (a checagem vale só ao abrir: ao concluir, a tela de conclusão continua).
  const [jaTinhaPerfil] = useState(() => !!useTreinoStore.getState().perfil)
  const [hoje] = useState(hojeISO)

  /** -1 = boas-vindas, 0–3 = etapas, 4 = conclusão. */
  const [etapa, setEtapa] = useState(-1)
  const [nome, setNome] = useState('')
  const [sobrenome, setSobrenome] = useState('')
  const [sexo, setSexo] = useState<Sexo | null>(null)
  const [nascimento, setNascimento] = useState<DataPartes>(partesVazias)
  const [altura, setAltura] = useState('')
  const [peso, setPeso] = useState('')

  if (jaTinhaPerfil) return <Navigate to="/" replace />

  const moldura = (conteudo: React.ReactNode) => (
    <div className="app-bg">
      <main className="pf">{conteudo}</main>
      <ScrollRestoration />
    </div>
  )

  if (etapa === -1) {
    return moldura(
      <>
        <section className="pf-hero">
          <h1 className="pf-brand">
            Buddy
            <br />
            Buddy Gym
          </h1>
          <p className="pf-tag">Seu parceiro de treino, série por série.</p>
        </section>
        <div className="pf-feats">
          <div className="pf-feat">
            <span>
              <Dumbbell size={18} aria-hidden />
            </span>
            Monte sua rotina de treinos
          </div>
          <div className="pf-feat">
            <span>
              <Check size={18} strokeWidth={2.5} aria-hidden />
            </span>
            Registre cada série na academia
          </div>
          <div className="pf-feat">
            <span>
              <Play size={18} aria-hidden />
            </span>
            Veja como executar cada exercício
          </div>
        </div>
        <div className="bb-card pf-privacy">
          <ShieldCheck size={20} aria-hidden />
          <div>
            <b>Seus dados ficam só neste aparelho</b>
            <span>Sem conta e sem login. Vamos pedir 5 informações rápidas para personalizar o app.</span>
          </div>
        </div>
        <div className="pf-foot bb-glass">
          <Button block size="lg" glow iconRight={ChevronRight} onClick={() => setEtapa(0)}>
            Começar
          </Button>
          <p className="pf-note">Leva menos de um minuto.</p>
        </div>
      </>,
    )
  }

  const data = validarNascimento(nascimento, hoje)

  if (etapa === 4) {
    return moldura(
      <>
        <section className="pf-done">
          <span className="pf-done-ico" aria-hidden>
            <Check size={44} strokeWidth={2.75} />
          </span>
          <h1 className="pf-q">Tudo pronto, {primeiroNome(nome)}!</h1>
          <p className="pf-help" style={{ margin: 0 }}>
            Agora é montar a rotina e ir para a academia. Nome, sexo, nascimento e foto podem ser editados em Ajustes.
          </p>
        </section>
        <div className="bb-card pf-sum">
          <div>
            Nome<b>{nomeCompleto({ nome: nome.trim(), sobrenome: sobrenome.trim() })}</b>
          </div>
          <div>
            Sexo<b>{sexo && textoSexo(sexo)}</b>
          </div>
          <div>
            Idade<b>{data.anos} anos</b>
          </div>
          <div>
            Altura<b>{altura} cm</b>
          </div>
          <div>
            Peso<b>{textoPeso(pesoNumero(peso))}</b>
          </div>
        </div>
        <div className="pf-foot bb-glass">
          <Button block size="lg" glow iconRight={ChevronRight} onClick={() => navigate('/', { replace: true })}>
            Ir para o Painel
          </Button>
          <p className="pf-note">O menu aparece a partir do Painel.</p>
        </div>
      </>,
    )
  }

  // ---- Etapas ----
  let ok = false
  let pergunta = ''
  let ajuda = ''
  let campo: React.ReactNode = null
  if (etapa === 0) {
    pergunta = 'Qual é o seu nome?'
    ajuda = 'Seu primeiro nome aparece na saudação do Painel.'
    ok = nome.trim().length >= 2 && sobrenome.trim().length >= 2
    campo = (
      <div className="pf-sec">
        <TextField
          label="Nome"
          placeholder="Seu nome"
          value={nome}
          maxLength={30}
          autoComplete="given-name"
          onChange={(e) => setNome(e.target.value)}
        />
        <TextField
          label="Sobrenome"
          placeholder="Seu sobrenome"
          value={sobrenome}
          maxLength={40}
          autoComplete="family-name"
          onChange={(e) => setSobrenome(e.target.value)}
        />
      </div>
    )
  } else if (etapa === 1) {
    pergunta = 'Qual é o seu sexo?'
    ajuda = 'Fica guardado só no seu perfil.'
    ok = !!sexo
    campo = <ChoiceList label="Sexo" options={SEXOS} value={sexo} onChange={setSexo} />
  } else if (etapa === 2) {
    pergunta = 'Quando você nasceu?'
    ajuda = 'Usamos a data para calcular a sua idade.'
    ok = !!data.iso
    campo = (
      <div className="pf-sec">
        <DateField label="Data de nascimento" value={nascimento} error={data.erro} onChange={setNascimento} />
        {data.anos != null && (
          <span className="pf-age">
            <CalendarDays size={16} aria-hidden />
            {data.anos} anos
          </span>
        )}
      </div>
    )
  } else {
    pergunta = 'Qual é a sua altura e o seu peso?'
    ajuda = 'Ajudam a acompanhar a sua evolução.'
    const a = Number(altura)
    const p = pesoNumero(peso)
    const erroAltura = altura && (a < 100 || a > 250) ? 'Entre 100 e 250 cm' : undefined
    const erroPeso = peso && (!p || p < 30 || p > 300) ? 'Entre 30 e 300 kg' : undefined
    ok = !!altura && !!peso && !erroAltura && !erroPeso
    campo = (
      <div className="pf-sec">
        <div className="pf-grid2">
          <TextField
            label="Altura"
            placeholder="170"
            inputMode="numeric"
            value={altura}
            error={erroAltura}
            suffix={<span className="pf-suffix">cm</span>}
            onChange={(e) => setAltura(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
          />
          <TextField
            label="Peso"
            placeholder="70"
            inputMode="decimal"
            value={peso}
            error={erroPeso}
            suffix={<span className="pf-suffix">kg</span>}
            onChange={(e) =>
              setPeso(
                e.target.value
                  .replace('.', ',')
                  .replace(/[^0-9,]/g, '')
                  .slice(0, 5),
              )
            }
          />
        </div>
        <p className="pf-lockline">
          <Lock size={14} aria-hidden />
          Por enquanto, altura e peso não podem ser alterados depois. Confira antes de concluir.
        </p>
      </div>
    )
  }

  const avancar = () => {
    if (!ok) return
    if (etapa < 3) {
      setEtapa(etapa + 1)
      window.scrollTo({ top: 0 })
      return
    }
    // Concluir: salva o perfil. A partir daqui o menu aparece (a tela de conclusão continua aberta).
    concluirOnboarding({ nome, sobrenome, sexo: sexo!, nascimento: data.iso!, altura: Number(altura), peso: pesoNumero(peso) })
    setEtapa(4)
    window.scrollTo({ top: 0 })
  }

  return moldura(
    <>
      <header className="pf-head">
        <button type="button" className="bb-icon-btn" aria-label="Voltar" onClick={() => setEtapa(etapa - 1)}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <StepIndicator steps={ETAPAS} current={etapa} />
        </div>
      </header>
      <div>
        <h1 className="pf-q">{pergunta}</h1>
        <p className="pf-help">{ajuda}</p>
      </div>
      <form
        className="contents"
        onSubmit={(e) => {
          e.preventDefault()
          avancar()
        }}
      >
        {campo}
        <div className="pf-foot bb-glass">
          <Button
            type="submit"
            block
            size="lg"
            glow={ok}
            disabled={!ok}
            icon={etapa === 3 ? Check : undefined}
            iconRight={etapa === 3 ? undefined : ChevronRight}
          >
            {etapa === 3 ? 'Concluir' : 'Continuar'}
          </Button>
          {!ok && <p className="pf-note">Todos os campos são obrigatórios.</p>}
        </div>
      </form>
    </>,
  )
}
