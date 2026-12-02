import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
)

export type Inscricao = {
  id: string
  nome: string
  sobrenome: string
  pedido_oracao: string
  nome_familia: string | null
  created_at: string
}
