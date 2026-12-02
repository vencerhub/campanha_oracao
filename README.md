# Campanha de Oração 2027

Página única (React + TypeScript + Vite), sem backend.

## Rodar localmente

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # build de produção em dist/
```

## Atualizar o contador

Edite `src/config.ts`:

- `PESSOAS` — número de participantes (ex.: `42`)
- `ATUALIZADO` — data da última atualização (ex.: `"15/12/2026"`)

Faça commit e push na branch `main`: o site é republicado automaticamente.

## Publicar no GitHub Pages (marcorevilo.com.br/campanha_oracao)

O site usa `base: '/campanha_oracao/'` (veja `vite.config.ts`). Por isso o repositório deve se chamar **`campanha_oracao`**, e o domínio `marcorevilo.com.br` deve estar configurado como domínio personalizado da sua conta/organização no GitHub Pages (ou do repositório principal do domínio). Assim, todo repositório de projeto vira um subcaminho.

1. Crie o repositório `campanha_oracao` e envie o código para a branch `main`.
2. O workflow `.github/workflows/deploy.yml` faz o build e publica na branch `gh-pages`.
3. Em **Settings → Pages**, escolha *Deploy from a branch* → `gh-pages` / `(root)`. Não defina domínio personalizado neste repositório e não adicione arquivo `CNAME` aqui.
4. Acesse `https://marcorevilo.com.br/campanha_oracao/`.

Para rodar localmente, abra `http://localhost:5173/campanha_oracao/`.
