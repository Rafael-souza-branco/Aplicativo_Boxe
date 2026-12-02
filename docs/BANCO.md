# Banco de dados e decisões de arquitetura

Todas as tabelas usam UUID. Senhas existem apenas em `auth.users` (Supabase Auth).

## Decisões incorporadas (2026-12-02)

| # | Decisão | Onde está |
|---|---|---|
| 1 | **Footwork** é uma categoria própria de treinamento: `categories.kind = 'footwork'`; exercícios de footwork são linhas de `exercises` ligadas a ela. Aulas só aceitam categorias `learning`; exercícios e treinos aceitam `training` ou `footwork` (trigger `check_category_kind`). | migrações 1, 2, 5 |
| 2 | **`combination_moves`**: tabela filha com `display_order`, `title`, `description`, `video_url`, `objective`, `difficulty`. A coluna `movement_sequence` deixou de existir. | migração 1 |
| 3 | **Trilha**: `lesson_prerequisites` (com bloqueio de ciclos), `lesson_related` (aula/combinação/exercício/treino), `lesson_steps` (passo a passo ordenável). **Intervalo entre séries**: `exercises.default_round_rest` e `training_steps.round_rest_seconds`. Também foi adicionado `training_plans.guidance` (orientações do treino). | migrações 1, 2 |
| 4 | **Favoritos e notas** usam `content_type` + `content_id`. Como não há chave estrangeira possível, triggers validam a referência (só conteúdo visível ao usuário) e removem favoritos/notas/relacionados quando o conteúdo é excluído. `user_notes` ganhou `content_type` e é única por (usuário, tipo, conteúdo). | migração 2 |
| 5 | **Publicação**: `status` (`draft`, `published`, `archived`) substitui o booleano `published` em categorias, aulas, exercícios, combinações e treinos. Alunos só leem `published`. | migrações 1, 3 |
| 6 | **Storage**: buckets `content-images` (escrita só admin) e `avatars` (escrita só na pasta do próprio usuário), JPEG/PNG/WebP, limites de 5 MB e 2 MB. | migração 4 |

## Segurança

- RLS ativado em todas as tabelas; `anon` não lê nada, exceto `app_settings` (nome do app, usado na tela de login).
- `user_roles` não tem política nem privilégio de escrita para o app. O papel só muda por `grant_admin` / `revoke_admin`, restritas ao `postgres`.
- `handle_new_user` cria perfil e papel `student` e ignora qualquer papel enviado no cadastro.
- `is_admin()` é `security definer` para evitar recursão de RLS.
- Links de vídeo: constraint `is_allowed_video_url` aceita apenas `https` do YouTube (`youtube.com`, `youtube-nocookie.com`, `youtu.be`).
- O administrador lê `workout_history` (atividades recentes); não lê notas nem favoritos dos alunos.

## Pontos de atenção

- Os buckets são públicos para leitura por URL: não envie nada sensível.
- Treino publicado com exercício em rascunho: o aluno vê o treino, mas o RLS oculta o exercício. A tela de publicação (Fase 6) deve avisar o administrador.
- Vídeo "não listado" do YouTube não é conteúdo protegido.

## Migrações

1. `..._schema.sql` — tipos, tabelas, índices, restrições
2. `..._functions_triggers.sql` — integridade, `is_admin`, `handle_new_user`, `grant_admin`
3. `..._rls.sql` — políticas
4. `..._storage.sql` — buckets e políticas
5. `..._seed.sql` — 18 categorias de aprendizado, categoria de footwork, nome do app
