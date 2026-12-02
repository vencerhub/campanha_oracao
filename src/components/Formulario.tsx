import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import { FAIXAS, GENEROS } from '../opcoes'

type Props = { onEnviado?: () => void }

type Dados = {
  nome: string
  genero: string
  faixa: string
  email: string
  celular: string
  pedido: string
  familia: string
}

const VAZIO: Dados = { nome: '', genero: '', faixa: '', email: '', celular: '', pedido: '', familia: '' }

const AREAS = ['Saúde', 'Família', 'Finanças', 'Trabalho', 'Casamento', 'Vida espiritual', 'Estudos']

/** Formata dígitos como (11) 91234-5678. */
function mascaraCelular(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

const emailValido = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.trim())

type Etapa = 'nome' | 'genero' | 'faixa' | 'email' | 'celular' | 'pedido' | 'familia'
const ETAPAS: Etapa[] = ['nome', 'genero', 'faixa', 'email', 'celular', 'pedido', 'familia']

export default function Formulario({ onEnviado }: Props) {
  const [inicio, setInicio] = useState(true)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState<'frente' | 'tras'>('frente')
  const [d, setD] = useState<Dados>(VAZIO)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [ok, setOk] = useState(false)
  const [site, setSite] = useState('') // honeypot anti-spam
  const campo = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const topo = useRef<HTMLElement>(null)

  const etapa = ETAPAS[i]
  const primeiroNome = d.nome.trim().split(/\s+/)[0] ?? ''
  const set = (k: keyof Dados, v: string) => {
    setD((x) => ({ ...x, [k]: v }))
    setErro('')
  }

  useEffect(() => {
    if (!inicio) campo.current?.focus({ preventScroll: true })
  }, [i, inicio])

  function validar(): string {
    switch (etapa) {
      case 'nome':
        return d.nome.trim().split(/\s+/).length < 2 ? 'Digite nome e sobrenome 🙂' : ''
      case 'genero':
        return d.genero ? '' : 'Escolha uma opção'
      case 'faixa':
        return d.faixa ? '' : 'Escolha uma opção'
      case 'email':
        return emailValido(d.email) ? '' : 'Esse e-mail parece incompleto'
      case 'celular':
        return d.celular.replace(/\D/g, '').length >= 10 ? '' : 'Informe o celular com DDD'
      case 'pedido':
        return d.pedido.trim().length >= 3 ? '' : 'Conte um pouquinho do seu pedido'
      default:
        return ''
    }
  }

  function avancar() {
    const msg = validar()
    if (msg) {
      setErro(msg)
      return
    }
    if (i === ETAPAS.length - 1) {
      enviar()
      return
    }
    setDir('frente')
    setI(i + 1)
  }

  function voltar() {
    setErro('')
    if (i === 0) {
      setInicio(true)
      return
    }
    setDir('tras')
    setI(i - 1)
  }

  function escolher(k: 'genero' | 'faixa', v: string) {
    set(k, v)
    setTimeout(() => {
      setDir('frente')
      setI((n) => n + 1)
    }, 280)
  }

  function teclado(e: KeyboardEvent) {
    if (etapa === 'genero' || etapa === 'faixa') {
      const lista = etapa === 'genero' ? GENEROS : FAIXAS
      const n = e.key.toUpperCase().charCodeAt(0) - 65
      if (e.key.length === 1 && n >= 0 && n < lista.length) {
        e.preventDefault()
        escolher(etapa, lista[n].valor)
      }
      return // Enter nos botões já é tratado pelo próprio clique
    }
    if (e.key !== 'Enter') return
    const ta = (e.target as HTMLElement).tagName === 'TEXTAREA'
    if (ta && !(e.ctrlKey || e.metaKey)) return
    e.preventDefault()
    avancar()
  }

  async function enviar() {
    if (site) {
      setOk(true)
      return
    }
    setEnviando(true)
    const { error } = await supabase.from('campanha_inscricoes').insert({
      nome_completo: d.nome.trim().replace(/\s+/g, ' '),
      genero: d.genero,
      faixa_etaria: d.faixa,
      email: d.email.trim().toLowerCase(),
      celular: d.celular.replace(/\D/g, ''),
      pedido_oracao: d.pedido.trim(),
      nome_familia: d.familia.trim() || null,
    })
    setEnviando(false)
    if (error) {
      setErro('Não foi possível enviar agora. Tente novamente em instantes.')
      return
    }
    setOk(true)
    onEnviado?.()
  }

  function recomecar() {
    setD(VAZIO)
    setI(0)
    setOk(false)
    setInicio(true)
  }

  function adicionarArea(a: string) {
    const atual = d.pedido.trim()
    set('pedido', atual ? `${atual}\n${a}: ` : `${a}: `)
    campo.current?.focus()
  }

  // ---------- Telas ----------

  if (ok) {
    return (
      <section className="card quiz" id="inscricao" aria-live="polite">
        <div className="quiz-fim">
          <div className="check" aria-hidden="true">
            <svg viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27 l8 8 l15 -17" />
            </svg>
          </div>
          <h2>Amém, {primeiroNome || 'irmão(ã)'}! 🙏</h2>
          <p>Seu pedido foi recebido. Vamos orar por ele durante todo o mês de dezembro.</p>
          <button type="button" className="btn btn-outline" onClick={recomecar}>
            Enviar outro pedido
          </button>
        </div>
      </section>
    )
  }

  if (inicio) {
    return (
      <section className="card quiz" id="inscricao" ref={topo}>
        <div className="quiz-intro">
          <span className="quiz-emoji" aria-hidden="true">🕊️</span>
          <h2>Quero participar</h2>
          <p>São só {ETAPAS.length} perguntas rápidas. Leva menos de 1 minuto.</p>
          <button type="button" className="btn" onClick={() => setInicio(false)}>
            Começar →
          </button>
        </div>
      </section>
    )
  }

  const progresso = ((i + 1) / ETAPAS.length) * 100

  return (
    <section className="card quiz" id="inscricao" ref={topo} aria-labelledby="quiz-pergunta">
      <div className="quiz-topo">
        <button type="button" className="quiz-voltar" onClick={voltar} aria-label="Voltar">
          ←
        </button>
        <div className="quiz-barra" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={ETAPAS.length}>
          <div style={{ width: `${progresso}%` }} />
        </div>
        <span className="quiz-passo">
          {i + 1}/{ETAPAS.length}
        </span>
      </div>

      <form
        key={etapa}
        className={`quiz-etapa ${dir}`}
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          avancar()
        }}
        onKeyDown={teclado}
        noValidate
      >
        {etapa === 'nome' && (
          <>
            <h3 id="quiz-pergunta">Que alegria ter você aqui! Qual é o seu nome completo?</h3>
            <input
              ref={campo}
              className="quiz-input"
              autoComplete="name"
              maxLength={200}
              placeholder="Digite seu nome e sobrenome"
              value={d.nome}
              onChange={(e) => set('nome', e.target.value)}
            />
          </>
        )}

        {etapa === 'genero' && (
          <>
            <h3 id="quiz-pergunta">Prazer, {primeiroNome}! Como você se identifica?</h3>
            <div className="quiz-opcoes">
              {GENEROS.map((g, n) => (
                <button
                  type="button"
                  key={g.valor}
                  ref={n === 0 ? (campo as never) : undefined}
                  className={`quiz-opcao ${d.genero === g.valor ? 'sel' : ''}`}
                  onClick={() => escolher('genero', g.valor)}
                >
                  <span className="quiz-letra">{String.fromCharCode(65 + n)}</span>
                  <span aria-hidden="true">{g.emoji}</span> {g.rotulo}
                </button>
              ))}
            </div>
          </>
        )}

        {etapa === 'faixa' && (
          <>
            <h3 id="quiz-pergunta">E qual é a sua idade?</h3>
            <div className="quiz-opcoes grade">
              {FAIXAS.map((f, n) => (
                <button
                  type="button"
                  key={f.valor}
                  ref={n === 0 ? (campo as never) : undefined}
                  className={`quiz-opcao ${d.faixa === f.valor ? 'sel' : ''}`}
                  onClick={() => escolher('faixa', f.valor)}
                >
                  <span className="quiz-letra">{String.fromCharCode(65 + n)}</span>
                  <span aria-hidden="true">{f.emoji}</span> {f.rotulo}
                </button>
              ))}
            </div>
          </>
        )}

        {etapa === 'email' && (
          <>
            <h3 id="quiz-pergunta">Qual é o seu melhor e-mail?</h3>
            <p className="quiz-dica">Para enviarmos novidades e palavras da campanha.</p>
            <input
              ref={campo}
              className="quiz-input"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              placeholder="nome@exemplo.com"
              value={d.email}
              onChange={(e) => set('email', e.target.value)}
            />
          </>
        )}

        {etapa === 'celular' && (
          <>
            <h3 id="quiz-pergunta">E o seu celular (WhatsApp)?</h3>
            <input
              ref={campo}
              className="quiz-input"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="(00) 00000-0000"
              value={d.celular}
              onChange={(e) => set('celular', mascaraCelular(e.target.value))}
            />
          </>
        )}

        {etapa === 'pedido' && (
          <>
            <h3 id="quiz-pergunta">{primeiroNome}, por qual área da sua vida você quer que a gente ore?</h3>
            <div className="quiz-chips">
              {AREAS.map((a) => (
                <button type="button" key={a} className="chip" onClick={() => adicionarArea(a)}>
                  + {a}
                </button>
              ))}
            </div>
            <textarea
              ref={campo}
              className="quiz-input"
              rows={4}
              maxLength={2000}
              placeholder="Ex.: quero uma cura no meu tornozelo, que tenho há mais de 20 anos"
              value={d.pedido}
              onChange={(e) => set('pedido', e.target.value)}
            />
          </>
        )}

        {etapa === 'familia' && (
          <>
            <h3 id="quiz-pergunta">Para fechar: qual é o nome da sua família?</h3>
            <p className="quiz-dica">Opcional. Ex.: Família Souza. Vamos orar pela sua casa também.</p>
            <input
              ref={campo}
              className="quiz-input"
              maxLength={150}
              placeholder="Família…"
              value={d.familia}
              onChange={(e) => set('familia', e.target.value)}
            />
          </>
        )}

        <input
          className="hp"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          name="site"
          value={site}
          onChange={(e) => setSite(e.target.value)}
        />

        {erro && (
          <p className="erro quiz-erro" role="alert">
            {erro}
          </p>
        )}

        {etapa !== 'genero' && etapa !== 'faixa' && (
          <div className="quiz-acoes">
            <button type="submit" className="btn" disabled={enviando}>
              {etapa === 'familia' ? (enviando ? 'Enviando…' : d.familia.trim() ? 'Enviar 🙏' : 'Pular e enviar 🙏') : 'OK ✓'}
            </button>
            <span className="quiz-enter">
              {etapa === 'pedido' ? (
                <>
                  ou <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
                </>
              ) : (
                <>
                  ou pressione <kbd>Enter ↵</kbd>
                </>
              )}
            </span>
          </div>
        )}
      </form>
    </section>
  )
}
