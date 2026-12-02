import { useEffect, useState } from 'react'
import { FIM } from '../config'

const pad = (n: number) => String(n).padStart(2, '0')

function restante() {
  return Math.max(0, FIM.getTime() - Date.now())
}

export default function Countdown() {
  const [ms, setMs] = useState(restante)

  useEffect(() => {
    const id = window.setInterval(() => setMs(restante()), 1000)
    return () => window.clearInterval(id)
  }, [])

  if (ms <= 0) {
    return (
      <p className="box box-wide ended">
        A campanha foi encerrada. Obrigado a todos que oraram conosco!
      </p>
    )
  }

  const total = Math.floor(ms / 1000)
  const itens = [
    { v: pad(Math.floor(total / 86400)), l: 'dias' },
    { v: pad(Math.floor((total % 86400) / 3600)), l: 'horas' },
    { v: pad(Math.floor((total % 3600) / 60)), l: 'minutos' },
    { v: pad(total % 60), l: 'segundos' },
  ]

  return (
    <>
      {itens.map((i) => (
        <div className="box" key={i.l}>
          <span className="num">{i.v}</span>
          <span className="label">{i.l}</span>
        </div>
      ))}
    </>
  )
}
