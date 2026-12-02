import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Publicado em marcorevilo.com.br/campanha_oracao (repositório de projeto: campanha_oracao)
export default defineConfig({
  base: '/campanha_oracao/',
  plugins: [react()],
})
