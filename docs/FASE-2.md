# Fase 2 — Supabase, banco e autenticação

## O que foi implementado (código escrito)

**Banco** (`supabase/migrations/`, 5 arquivos, escritos na preparação da Fase 1 e agora usados): tabelas, RLS, triggers, buckets e dados iniciais. Ver `docs/BANCO.md`.

**Aplicativo**
- `src/lib/supabase.ts`: cliente com a chave pública. Se a chave for `service_role` ou `sb_secret_...`, o app **recusa** e mostra a tela "Configuração pendente" (`src/lib/keyguard.ts`).
- `src/services/authService.ts`: cadastro, login, logout, recuperação e redefinição de senha. O cadastro **nunca envia papel**; o banco cria sempre `student`.
- `src/contexts/AuthContext.tsx` + `src/hooks/useAuth.ts`: sessão persistida, papel e perfil lidos do banco.
- `src/components/auth/RouteGuard.tsx` + `src/lib/access.ts`: proteção das telas (convidado, aluno, admin) e redirecionamento por papel. Aluno que abre `/admin` vai para `/app`. Administrador também pode abrir `/app`.
- Telas: Entrar, Criar conta, Recuperar senha, Nova senha, Perfil (editar nome e sair). Botão "Sair" no painel admin.
- Mensagens de erro em português; a mensagem original do Supabase nunca é exibida. A recuperação de senha não revela se o e-mail existe.

**Testes** (`src/**/*.test.ts` e `supabase/tests/rls_isolation.sql`).

## Configuração necessária no Supabase (você faz no painel)

1. Criar um projeto (de preferência um de **teste** primeiro).
2. SQL Editor: rodar as 5 migrações na ordem.
3. Authentication → URL Configuration: *Site URL* = `http://localhost:5173` (depois a URL do Cloudflare) e incluir em *Redirect URLs* `http://localhost:5173/**`.
4. Authentication → Providers → Email: manter **Confirm email** ligado; senha mínima 8.
5. Copiar `Project URL` e a chave **publishable/anon** para o `.env` (nunca a `service_role`).
6. Criar sua conta pelo app, confirmar o e-mail e rodar no SQL Editor: `select public.grant_admin('seu-email');`
7. Depois de promovido, saia e entre de novo (o papel é lido ao iniciar a sessão).

## Testes

### Executados (ambiente sem rede e sem Supabase)
- `npm test` equivalente (`node --test`): **26 de 26 passaram** — rotas e menus (8), chave `service_role`/secreta recusada e checagem de configuração (5), decisão de acesso por papel e redirecionamento seguro (6), validação de formulários (4), tradução de erros (3).
- `tsc --strict` sem erros nos módulos sem React (rotas, navegação, chave, acesso, validação, erros).
- Análise sintática de 54 arquivos `.ts`/`.tsx` (inclui todo o JSX) com o TypeScript: sem erros de sintaxe.
- Todos os imports relativos resolvem para arquivos existentes.

### NÃO executados
- `npm install`, `npm run build` e checagem de tipos completa (React, Supabase, Router).
- Cadastro, login, logout, recuperação de senha e confirmação de e-mail **de verdade**, contra o Supabase.
- Proteção de rotas no navegador e persistência de sessão.
- **`supabase/tests/rls_isolation.sql` e todas as migrações**: nunca foram executados em um PostgreSQL. É o teste que prova que um aluno não acessa nem altera dados de outro; até rodar, o RLS é uma intenção, não um fato verificado.
- Fluxo do link de recuperação de senha (depende de como o Supabase entrega a sessão na URL).

### Riscos conhecidos
- O papel é lido uma vez por sessão: promoção a admin só vale após novo login.
- Um e-mail já cadastrado recebe a mesma mensagem genérica de sucesso no cadastro.
- O teste SQL insere em `auth.users` com poucas colunas; em alguns projetos pode precisar de ajuste.

## Não faz parte desta fase
Painel administrativo e conteúdos (Fases 3 e 4), PWA e cache (Fase 8).
