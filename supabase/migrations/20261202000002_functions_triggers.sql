-- BOXING TRAINING — Migração 2: regras de integridade e autenticação no banco.

-- ---------- Referências polimórficas (favoritos, notas, relacionados) ----------
-- Roda com os direitos de quem consulta: o RLS já esconde rascunhos/arquivados de alunos,
-- então um aluno só consegue favoritar ou anotar conteúdo que ele pode ver.
create function public.content_exists(p_type public.content_type, p_id uuid) returns boolean
language plpgsql stable set search_path = '' as $$
begin
  return case p_type
    when 'lesson'        then exists (select 1 from public.lessons        where id = p_id)
    when 'combination'   then exists (select 1 from public.combinations   where id = p_id)
    when 'exercise'      then exists (select 1 from public.exercises      where id = p_id)
    when 'training_plan' then exists (select 1 from public.training_plans where id = p_id)
    else false
  end;
end $$;

-- Argumentos do trigger: nome da coluna de tipo e nome da coluna de id.
create function public.validate_content_ref() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_type public.content_type := (to_jsonb(new) ->> tg_argv[0])::public.content_type;
  v_id   uuid                := (to_jsonb(new) ->> tg_argv[1])::uuid;
begin
  if not public.content_exists(v_type, v_id) then
    raise exception 'Conteúdo inexistente ou indisponível (% / %)', v_type, v_id
      using errcode = 'foreign_key_violation';
  end if;
  return new;
end $$;

create trigger user_favorites_validate_ref before insert or update of content_type, content_id
  on public.user_favorites for each row execute function public.validate_content_ref('content_type', 'content_id');
create trigger user_notes_validate_ref before insert or update of content_type, content_id
  on public.user_notes for each row execute function public.validate_content_ref('content_type', 'content_id');
create trigger lesson_related_validate_ref before insert or update of related_type, related_id
  on public.lesson_related for each row execute function public.validate_content_ref('related_type', 'related_id');

-- Ao excluir um conteúdo, remove favoritos, notas e relacionamentos que apontavam para ele.
-- security definer: o administrador não enxerga linhas de outros alunos via RLS.
create function public.cleanup_content_refs() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_type public.content_type := tg_argv[0]::public.content_type;
begin
  delete from public.user_favorites where content_type = v_type and content_id = old.id;
  delete from public.user_notes     where content_type = v_type and content_id = old.id;
  delete from public.lesson_related where related_type = v_type and related_id = old.id;
  return old;
end $$;
revoke all on function public.cleanup_content_refs() from public, anon, authenticated;

create trigger lessons_cleanup_refs        after delete on public.lessons        for each row execute function public.cleanup_content_refs('lesson');
create trigger combinations_cleanup_refs   after delete on public.combinations   for each row execute function public.cleanup_content_refs('combination');
create trigger exercises_cleanup_refs      after delete on public.exercises      for each row execute function public.cleanup_content_refs('exercise');
create trigger training_plans_cleanup_refs after delete on public.training_plans for each row execute function public.cleanup_content_refs('training_plan');

-- ---------- Trilha: impede pré-requisitos circulares ----------
create function public.prevent_prerequisite_cycle() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    with recursive chain (id) as (
      select new.prerequisite_lesson_id
      union
      select p.prerequisite_lesson_id
        from public.lesson_prerequisites p
        join chain c on p.lesson_id = c.id
    )
    select 1 from chain where id = new.lesson_id
  ) then
    raise exception 'Pré-requisito circular entre aulas' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger lesson_prerequisites_no_cycle before insert or update
  on public.lesson_prerequisites for each row execute function public.prevent_prerequisite_cycle();

-- ---------- Tipo de categoria compatível com o conteúdo ----------
-- aulas -> learning; exercícios e treinos -> training ou footwork.
create function public.check_category_kind() returns trigger
language plpgsql set search_path = '' as $$
declare v_kind public.category_kind;
begin
  if new.category_id is null then return new; end if;
  select kind into v_kind from public.categories where id = new.category_id;
  if v_kind is null or not (v_kind::text = any (tg_argv)) then
    raise exception 'Categoria do tipo % não é permitida em %', v_kind, tg_table_name
      using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger lessons_category_kind before insert or update of category_id
  on public.lessons for each row execute function public.check_category_kind('learning');
create trigger exercises_category_kind before insert or update of category_id
  on public.exercises for each row execute function public.check_category_kind('training', 'footwork');
create trigger training_plans_category_kind before insert or update of category_id
  on public.training_plans for each row execute function public.check_category_kind('training', 'footwork');

-- ---------- Permissões ----------
-- Usada pelas políticas RLS. security definer evita recursão ao ler user_roles.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- Novo usuário: perfil + papel 'student' ----------
-- O papel é SEMPRE 'student'. Qualquer valor enviado no cadastro (metadata) é ignorado.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 120));

  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Promoção a administrador (somente proprietário do projeto) ----------
-- Executar pelo SQL Editor do Supabase (papel postgres). Nenhum papel do app pode chamar.
create function public.grant_admin(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(btrim(p_email));
  if v_id is null then
    raise exception 'Usuário não encontrado: %', p_email;
  end if;
  update public.user_roles set role = 'admin' where user_id = v_id;
end $$;

create function public.revoke_admin(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(btrim(p_email));
  if v_id is null then
    raise exception 'Usuário não encontrado: %', p_email;
  end if;
  update public.user_roles set role = 'student' where user_id = v_id;
  if not exists (select 1 from public.user_roles where role = 'admin') then
    raise exception 'Operação cancelada: deve existir ao menos um administrador';
  end if;
end $$;

revoke all on function public.grant_admin(text)  from public, anon, authenticated;
revoke all on function public.revoke_admin(text) from public, anon, authenticated;
