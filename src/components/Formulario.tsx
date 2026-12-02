import { FormEvent, useState } from 'react'
import { supabase } from '../supabase'

type Props = { onEnviado?: () => void }

export default function Formulario({ onEnviado }: Props) {
  const [nome, setNome] = useState('')
  const [sobrenome, setSobrenome] = useState('')
  const [pedido, setPedido] = useState('')
  const [familia, setFamilia] = useState('')
  const [site, setSite] = useState('') // honeypot anti-spam
  const [enviando, setEnviando] = useState(false)
  const [ok, setOk] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    if (site) {
      setOk(true) // robô: finge sucesso
      return
    }
    setEnviando(true)
    const { error } = await supabase.from('campanha_inscricoes').insert({
      nome: nome.trim(),
      sobrenome: sobrenome.trim(),
      pedido_oracao: pedido.trim(),
      nome_familia: familia.trim() || null,
    })
    setEnviando(false)
    if (error) {
      setErro('Não foi possível enviar agora. Confira os campos e tente novamente.')
      return
    }
    setOk(true)
    onEnviado?.()
  }

  function novo() {
    setNome('')
    setSobrenome('')
    setPedido('')
    setFamilia('')
    setOk(false)
  }

  if (ok) {
    return (
      <section className="card" id="inscricao" aria-live="polite">
        <h2>Inscrição recebida 🙏</h2>
        <p>Vamos orar por seu pedido durante todo o mês de dezembro.</p>
        <button type="button" className="btn btn-outline" onClick={novo}>
          Enviar outro pedido
        </button>
      </section>
    )
  }

  return (
    <section className="card" id="inscricao" aria-labelledby="form-titulo">
      <h2 id="form-titulo">Quero participar</h2>
      <form onSubmit={enviar} className="form">
        <fieldset>
          <legend>
            Nome completo <span className="req">*</span>
          </legend>
          <input
            required
            maxLength={100}
            placeholder="Nome"
            aria-label="Nome"
            autoComplete="given-name"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <input
            required
            maxLength={150}
            placeholder="Sobrenome"
            aria-label="Sobrenome"
            autoComplete="family-name"
            value={sobrenome}
            onChange={(e) => setSobrenome(e.target.value)}
          />
        </fieldset>

        <label>
          <span className="lbl">
            Oração específica para alguma área da sua vida <span className="req">*</span>
          </span>
          <textarea
            required
            minLength={3}
            maxLength={2000}
            rows={4}
            value={pedido}
            onChange={(e) => setPedido(e.target.value)}
          />
          <small>Ex.: quero uma cura no meu tornozelo, que tenho há mais de 20 anos</small>
        </label>

        <label>
          <span className="lbl">Nome da sua família</span>
          <input maxLength={150} value={familia} onChange={(e) => setFamilia(e.target.value)} />
        </label>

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
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="btn" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </section>
  )
}
