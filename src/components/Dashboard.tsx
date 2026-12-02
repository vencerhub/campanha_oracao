import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, Inscricao } from '../supabase'

const fmtData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const diaChave = (d: Date) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  async function entrar(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) setErro('E-mail ou senha inválidos.')
  }
  return (
    <main className="container dash">
      <form className="card form" onSubmit={entrar} style={{ maxWidth: 420, margin: '60px auto' }}>
        <h2>Dashboard da campanha</h2>
        <input type="email" required placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" required placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
        {erro && <p className="erro">{erro}</p>}
        <button className="btn" type="submit">Entrar</button>
      </form>
    </main>
  )
}

function Painel({ session }: { session: Session }) {
  const [dados, setDados] = useState<Inscricao[] | null>(null)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')

  const carregar = useCallback(async () => {
    const { data, error } = await supabase
      .from('campanha_inscricoes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10000)
    if (error) setErro(error.message)
    else setDados(data as Inscricao[])
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const stats = useMemo(() => {
    const l = dados ?? []
    const hoje = diaChave(new Date())
    const porDia = new Map<string, number>()
    for (let i = 29; i >= 0; i--) porDia.set(diaChave(new Date(Date.now() - i * 86400000)), 0)
    const familias = new Set<string>()
    let comFamilia = 0
    for (const r of l) {
      const k = diaChave(new Date(r.created_at))
      if (porDia.has(k)) porDia.set(k, porDia.get(k)! + 1)
      if (r.nome_familia?.trim()) {
        comFamilia++
        familias.add(r.nome_familia.trim().toLowerCase())
      }
    }
    const serie = [...porDia.entries()]
    return {
      total: l.length,
      hoje: porDia.get(hoje) ?? 0,
      semana: serie.slice(-7).reduce((s, [, v]) => s + v, 0),
      comFamilia,
      familias: familias.size,
      serie,
      max: Math.max(1, ...serie.map(([, v]) => v)),
    }
  }, [dados])

  const filtrado = useMemo(() => {
    const q = busca.trim().toLowerCase()
    if (!q) return dados ?? []
    return (dados ?? []).filter((r) =>
      `${r.nome} ${r.sobrenome} ${r.pedido_oracao} ${r.nome_familia ?? ''}`.toLowerCase().includes(q),
    )
  }, [dados, busca])

  function exportarCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
    const linhas = [
      ['Data', 'Nome', 'Sobrenome', 'Família', 'Pedido de oração'].map(esc).join(';'),
      ...filtrado.map((r) =>
        [fmtData(r.created_at), r.nome, r.sobrenome, r.nome_familia ?? '', r.pedido_oracao].map(esc).join(';'),
      ),
    ]
    const blob = new Blob(['﻿' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `inscricoes-campanha-${diaChave(new Date())}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function apagar(id: string) {
    if (!confirm('Apagar esta inscrição?')) return
    const { error } = await supabase.from('campanha_inscricoes').delete().eq('id', id)
    if (error) setErro(error.message)
    else setDados((d) => (d ?? []).filter((r) => r.id !== id))
  }

  return (
    <main className="container dash">
      <div className="dash-top">
        <h1 className="dash-h1">Dashboard · Campanha de Oração</h1>
        <div className="dash-actions">
          <button className="btn btn-sm" onClick={carregar}>Atualizar</button>
          <button className="btn btn-sm btn-outline" onClick={() => supabase.auth.signOut()}>Sair</button>
        </div>
      </div>
      <p className="muted">Conectado como {session.user.email}</p>
      {erro && <p className="erro">{erro}</p>}

      <section className="kpis">
        {[
          ['Inscrições', stats.total],
          ['Hoje', stats.hoje],
          ['Últimos 7 dias', stats.semana],
          ['Famílias distintas', stats.familias],
          ['Com nome de família', stats.comFamilia],
        ].map(([l, v]) => (
          <div className="box" key={l as string}>
            <span className="num">{v}</span>
            <span className="label">{l}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Inscrições por dia (30 dias)</h2>
        <div className="bars" role="img" aria-label="Gráfico de inscrições por dia">
          {stats.serie.map(([dia, v]) => (
            <div className="bar-col" key={dia} title={`${dia.split('-').reverse().join('/')}: ${v}`}>
              <div className="bar" style={{ height: `${(v / stats.max) * 100}%` }} />
              <span>{dia.slice(8)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ marginTop: 20 }}>
        <div className="dash-top">
          <h2>Pedidos de oração ({filtrado.length})</h2>
          <div className="dash-actions">
            <input className="busca" placeholder="Buscar…" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <button className="btn btn-sm" onClick={exportarCsv}>Exportar CSV</button>
          </div>
        </div>
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr><th>Data</th><th>Nome</th><th>Família</th><th>Pedido</th><th /></tr>
            </thead>
            <tbody>
              {filtrado.map((r) => (
                <tr key={r.id}>
                  <td className="nw">{fmtData(r.created_at)}</td>
                  <td>{r.nome} {r.sobrenome}</td>
                  <td>{r.nome_familia ?? '—'}</td>
                  <td className="pedido">{r.pedido_oracao}</td>
                  <td><button className="link" onClick={() => apagar(r.id)} aria-label="Apagar">✕</button></td>
                </tr>
              ))}
              {dados && filtrado.length === 0 && (
                <tr><td colSpan={5} className="muted">Nenhuma inscrição encontrada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default function Dashboard() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return null
  return session ? <Painel session={session} /> : <Login />
}
