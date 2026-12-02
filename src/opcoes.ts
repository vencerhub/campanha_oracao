export const GENEROS = [
  { valor: 'feminino', rotulo: 'Feminino', emoji: '👩' },
  { valor: 'masculino', rotulo: 'Masculino', emoji: '👨' },
  { valor: 'nao_informar', rotulo: 'Prefiro não informar', emoji: '🙂' },
] as const

export const FAIXAS = [
  { valor: 'ate_17', rotulo: 'Até 17 anos', emoji: '🌱' },
  { valor: '18_24', rotulo: '18 a 24', emoji: '🌿' },
  { valor: '25_34', rotulo: '25 a 34', emoji: '🌳' },
  { valor: '35_44', rotulo: '35 a 44', emoji: '🍃' },
  { valor: '45_59', rotulo: '45 a 59', emoji: '🌾' },
  { valor: '60_mais', rotulo: '60 ou mais', emoji: '🌻' },
] as const

export const rotuloGenero = (v: string | null) => GENEROS.find((g) => g.valor === v)?.rotulo ?? '—'
export const rotuloFaixa = (v: string | null) => FAIXAS.find((f) => f.valor === v)?.rotulo ?? '—'
