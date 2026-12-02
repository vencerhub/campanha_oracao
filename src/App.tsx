import { useEffect, useState } from 'react'
import Hero from './components/Hero'
import Contador from './components/Contador'
import Countdown from './components/Countdown'
import ComoParticipar from './components/ComoParticipar'
import Formulario from './components/Formulario'
import Dashboard from './components/Dashboard'
import Rodape from './components/Rodape'

export default function App() {
  const [rota, setRota] = useState(window.location.hash)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const f = () => setRota(window.location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  if (rota === '#/dashboard') return <Dashboard />

  return (
    <>
      <Hero />
      <main className="container">
        <section className="grid" aria-label="Participantes e contagem regressiva">
          <Contador refresh={refresh} />
          <Countdown />
        </section>
        <ComoParticipar />
        <Formulario onEnviado={() => setRefresh((n) => n + 1)} />
      </main>
      <Rodape />
    </>
  )
}
