# Fase 1 — Estrutura, identidade visual e navegação

## Implementado
- Projeto Vite + React + TypeScript + Tailwind, com as pastas do projeto.
- Paleta e fontes (Barlow Condensed nos títulos, Source Sans 3 no texto) em `tailwind.config.ts`.
- `PublicLayout`, `StudentLayout` (menu inferior com 5 itens, "Treinar" em destaque) e `AdminLayout` (barra lateral no desktop, menu recolhível no celular).
- As 24 rotas do projeto, com telas "ainda não disponível" (sem dados simulados) e página 404.
- `_redirects` para fallback SPA no Cloudflare Pages.

## Não implementado nesta fase
Autenticação, proteção de rotas (qualquer pessoa abre `/app` e `/admin` nesta versão), dados reais e PWA.

## Testes

Executados (ambiente sem acesso à rede, sem `npm install`):
- `node --test src/lib/navigation.test.ts`: 8 de 8 passaram (rotas idênticas às do projeto, sem duplicatas, menu com 5 itens na ordem, menu admin cobre todas as rotas, item ativo correto, `buildPath`).
- `tsc --strict` em `routes.ts`, `navigation.ts` e `types/navigation.ts`: sem erros.
- Conferência de que todos os imports de páginas em `App.tsx` apontam para arquivos existentes.

NÃO executados (precisam de `npm install`, que não foi possível aqui):
- `npm run build` e `tsc --noEmit` do projeto inteiro (componentes React, JSX, Tailwind).
- Renderização no navegador, aparência, responsividade, uso com uma mão, navegação real entre telas.
- Todas as migrações SQL: nunca foram aplicadas em um PostgreSQL/Supabase.

Pode haver erros de compilação ou de SQL ainda não detectados.
