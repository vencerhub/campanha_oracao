import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Caminhos relativos: funciona na raiz (Cloudflare Pages: campanha-oracao.pages.dev)
// e em subpasta (marcorevilo.com.br/campanha_oracao). O app usa rotas por hash (#/dashboard).
export default defineConfig({
  base: './',
  plugins: [react()],
})
