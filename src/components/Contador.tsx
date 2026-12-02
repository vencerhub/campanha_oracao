import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function Contador({ refresh = 0 }: { refresh?: number }) {
  const [total, setTotal] = useState<number | null>(null)

  useEffect(() => {
    supabase.rpc('campanha_total').then(({ data }) => {
      if (typeof data === 'number') setTotal(data)
    })
  }, [refresh])

  const n = total ?? 0
  return (
    <div className="box box-wide">
      <span className="num">{total === null ? '—' : n}</span>
      <span className="label">
        {n === 1 ? 'pessoa já está participando' : 'pessoas já estão participando'} desta campanha
      </span>
    </div>
  )
}
