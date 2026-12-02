-- BOXING TRAINING — Migração 3: RLS em todas as tabelas.
-- Regra geral: aluno lê somente conteúdo 'published'; administrador gerencia tudo;
-- dados individuais (progresso, favoritos, notas, histórico) pertencem a quem os criou.

-- Remove acessos padrão do papel anônimo; reabre só o necessário.
revoke all on all tables in schema public from anon;

do $$
declare t text;
begin
  foreach t in array array['profiles','user_roles','app_settings','categories','lessons',
    'lesson_steps','lesson_prerequisites','lesson_related','exercises','combinations',
    'combination_moves','training_plans','training_steps','workout_history',
    'user_progress','user_favorites','user_notes'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------- Conteúdo com status ----------
do $$
declare t text;
begin
  foreach t in array array['categories','lessons','exercises','combinations','training_plans'] loop
    execute format($p$create policy "%1$s_select" on public.%1$I for select to authenticated
      using (status = 'published' or (select public.is_admin()))$p$, t);
    execute format($p$create policy "%1$s_admin_write" on public.%1$I for all to authenticated
      using ((select public.is_admin())) with check ((select public.is_admin()))$p$, t);
  end loop;
end $$;

-- ---------- Tabelas filhas: visíveis se o conteúdo pai for visível ----------
-- O subselect já passa pelo RLS do pai (rascunho/arquivado fica oculto para alunos).
do $$
declare spec text; p text[];
begin
  foreach spec in array array[
    'lesson_steps:lessons:lesson_id',
    'lesson_prerequisites:lessons:lesson_id',
    'lesson_related:lessons:lesson_id',
    'combination_moves:combinations:combination_id',
    'training_steps:training_plans:training_plan_id'
  ] loop
    p := string_to_array(spec, ':');
    execute format($p$create policy "%1$s_select" on public.%1$I for select to authenticated
      using (exists (select 1 from public.%2$I parent where parent.id = %1$I.%3$I))$p$, p[1], p[2], p[3]);
    execute format($p$create policy "%1$s_admin_write" on public.%1$I for all to authenticated
      using ((select public.is_admin())) with check ((select public.is_admin()))$p$, p[1]);
  end loop;
end $$;

-- ---------- Dados individuais ----------
do $$
declare t text;
begin
  foreach t in array array['workout_history','user_progress','user_favorites','user_notes'] loop
    execute format($p$create policy "%1$s_own" on public.%1$I for all to authenticated
      using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))$p$, t);
  end loop;
end $$;

-- Administrador lê o histórico de treinos (atividades recentes do dashboard). Não lê notas nem favoritos.
create policy "workout_history_admin_select" on public.workout_history for select to authenticated
  using ((select public.is_admin()));

-- ---------- Perfis ----------
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Sem política de INSERT/DELETE: o perfil nasce no trigger handle_new_user e some com o usuário.

-- ---------- Papéis ----------
create policy "user_roles_select" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
-- Sem políticas de escrita; além disso, os privilégios são removidos. Só grant_admin/revoke_admin alteram papéis.
revoke insert, update, delete, truncate on public.user_roles from anon, authenticated;

-- ---------- Configurações ----------
-- Nome do app é público (aparece na tela de login). Só administrador altera.
create policy "app_settings_select" on public.app_settings for select to anon, authenticated using (true);
create policy "app_settings_admin_write" on public.app_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.app_settings to anon;
