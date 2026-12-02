-- BOXING TRAINING — Teste de isolamento e permissões (RLS, triggers e constraints).
-- Como rodar: SQL Editor do Supabase (papel postgres) em um projeto de TESTE, após as migrações 1 a 5.
-- Tudo roda dentro de uma transação que termina em ROLLBACK: nada fica gravado.
-- Falha = EXCEPTION com a mensagem "FALHOU: ...". Sucesso = linhas "OK: ..." nos avisos (NOTICE).
-- STATUS: escrito, AINDA NÃO EXECUTADO em nenhum banco.

begin;

-- ===== Preparação (como postgres) =====
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aluno.a@teste.local', '{"full_name":"Aluno A"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'aluno.b@teste.local', '{"full_name":"Aluno B"}'),
  -- tentativa de se cadastrar como admin via metadata: deve ser ignorada
  ('cccccccc-0000-0000-0000-000000000003', 'esperto@teste.local', '{"full_name":"Esperto","role":"admin"}'),
  ('dddddddd-0000-0000-0000-000000000004', 'admin@teste.local', '{"full_name":"Admin"}');

select public.grant_admin('admin@teste.local');

insert into public.categories (id, kind, name, status) values
  ('c1000000-0000-0000-0000-000000000001', 'learning', 'TESTE categoria', 'published');
insert into public.lessons (id, category_id, title, status) values
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Aula publicada', 'published'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'Aula rascunho',  'draft'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'Aula publicada 2', 'published');
insert into public.training_plans (id, title, status) values
  ('b1000000-0000-0000-0000-000000000001', 'Treino publicado', 'published');

do $$ begin
  if (select count(*) from public.profiles where id in
        ('aaaaaaaa-0000-0000-0000-000000000001','bbbbbbbb-0000-0000-0000-000000000002','cccccccc-0000-0000-0000-000000000003')) <> 3
  then raise exception 'FALHOU: perfis não foram criados automaticamente'; end if;
  if exists (select 1 from public.user_roles where user_id = 'cccccccc-0000-0000-0000-000000000003' and role <> 'student')
  then raise exception 'FALHOU: cadastro com role=admin no metadata virou admin'; end if;
  if (select role from public.user_roles where user_id = 'dddddddd-0000-0000-0000-000000000004') <> 'admin'
  then raise exception 'FALHOU: grant_admin não promoveu'; end if;
  raise notice 'OK: perfil e papel student criados; metadata role=admin ignorado; grant_admin funciona';
end $$;

-- ===== Aluno A =====
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-0000-0000-000000000001","role":"authenticated"}', true);
set local role authenticated;

do $$
declare n int; blocked boolean;
begin
  insert into public.user_progress (user_id, lesson_id, completed) values ('aaaaaaaa-0000-0000-0000-000000000001','a1000000-0000-0000-0000-000000000001', true);
  insert into public.user_favorites (user_id, content_type, content_id) values ('aaaaaaaa-0000-0000-0000-000000000001','lesson','a1000000-0000-0000-0000-000000000001');
  insert into public.user_notes (user_id, content_type, content_id, note) values ('aaaaaaaa-0000-0000-0000-000000000001','lesson','a1000000-0000-0000-0000-000000000001','nota privada do A');
  insert into public.workout_history (user_id, training_plan_id, status) values ('aaaaaaaa-0000-0000-0000-000000000001','b1000000-0000-0000-0000-000000000001','completed');
  raise notice 'OK: aluno A grava os próprios dados';

  -- Não pode gravar em nome de outro usuário
  blocked := false;
  begin insert into public.user_progress (user_id, lesson_id) values ('bbbbbbbb-0000-0000-0000-000000000002','a1000000-0000-0000-0000-000000000003');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: A conseguiu gravar progresso para B'; end if;

  -- Não vê rascunho; não favorita rascunho; só vê o próprio perfil
  select count(*) into n from public.lessons where status = 'draft';
  if n <> 0 then raise exception 'FALHOU: aluno vê aula em rascunho'; end if;
  blocked := false;
  begin insert into public.user_favorites (user_id, content_type, content_id) values ('aaaaaaaa-0000-0000-0000-000000000001','lesson','a1000000-0000-0000-0000-000000000002');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno favoritou conteúdo em rascunho'; end if;
  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'FALHOU: A vê % perfis (esperado 1)', n; end if;
  raise notice 'OK: aluno não vê rascunhos nem perfis alheios';

  -- Não altera o próprio papel
  blocked := false;
  begin update public.user_roles set role = 'admin' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno alterou o próprio papel'; end if;
  blocked := false;
  begin insert into public.user_roles (user_id, role) values ('aaaaaaaa-0000-0000-0000-000000000001','admin');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno inseriu papel admin'; end if;

  -- Não chama as funções de promoção
  blocked := false;
  begin perform public.grant_admin('aluno.a@teste.local');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno executou grant_admin'; end if;
  raise notice 'OK: aluno não consegue virar administrador';

  -- Não cria conteúdo administrativo
  blocked := false;
  begin insert into public.categories (kind, name) values ('learning', 'invasão');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno criou categoria'; end if;
  blocked := false;
  begin insert into public.app_settings (key, value) values ('x', 'y');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aluno alterou configurações'; end if;
  update public.lessons set title = 'hackeada' where id = 'a1000000-0000-0000-0000-000000000001';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: aluno editou aula'; end if;
  raise notice 'OK: aluno não altera conteúdo administrativo';
end $$;

-- ===== Aluno B (não pode ver nem mexer nos dados de A) =====
reset role;
select set_config('request.jwt.claims', '{"sub":"bbbbbbbb-0000-0000-0000-000000000002","role":"authenticated"}', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from public.user_progress;    if n <> 0 then raise exception 'FALHOU: B vê progresso de A'; end if;
  select count(*) into n from public.user_favorites;   if n <> 0 then raise exception 'FALHOU: B vê favoritos de A'; end if;
  select count(*) into n from public.user_notes;       if n <> 0 then raise exception 'FALHOU: B vê notas de A'; end if;
  select count(*) into n from public.workout_history;  if n <> 0 then raise exception 'FALHOU: B vê histórico de A'; end if;

  update public.user_notes set note = 'adulterada' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
  get diagnostics n = row_count; if n <> 0 then raise exception 'FALHOU: B alterou nota de A'; end if;
  delete from public.user_progress where user_id = 'aaaaaaaa-0000-0000-0000-000000000001';
  get diagnostics n = row_count; if n <> 0 then raise exception 'FALHOU: B apagou progresso de A'; end if;
  update public.profiles set full_name = 'invadido' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
  get diagnostics n = row_count; if n <> 0 then raise exception 'FALHOU: B alterou perfil de A'; end if;
  raise notice 'OK: aluno B não lê, altera nem apaga dados do aluno A';
end $$;

-- ===== Administrador =====
reset role;
select set_config('request.jwt.claims', '{"sub":"dddddddd-0000-0000-0000-000000000004","role":"authenticated"}', true);
set local role authenticated;

do $$
declare n int; blocked boolean;
begin
  insert into public.categories (kind, name, status) values ('footwork', 'TESTE footwork', 'draft');
  select count(*) into n from public.lessons where status = 'draft';
  if n < 1 then raise exception 'FALHOU: admin não vê rascunhos'; end if;
  select count(*) into n from public.user_notes;
  if n <> 0 then raise exception 'FALHOU: admin lê notas privadas de alunos'; end if;
  select count(*) into n from public.workout_history;
  if n < 1 then raise exception 'FALHOU: admin não lê o histórico (dashboard)'; end if;
  blocked := false;
  begin perform public.grant_admin('aluno.b@teste.local');
  exception when others then blocked := true; end;
  if not blocked then raise exception 'FALHOU: admin do app executou grant_admin (só o proprietário pode)'; end if;
  raise notice 'OK: admin gerencia conteúdo, não lê notas, não promove pelo app';
end $$;

-- ===== Constraints e triggers de integridade (como admin) =====
do $$
declare blocked boolean;
begin
  -- vídeo: só YouTube
  blocked := false;
  begin update public.lessons set video_url = 'https://youtube.com.evil.com/x' where id = 'a1000000-0000-0000-0000-000000000001';
  exception when check_violation then blocked := true; end;
  if not blocked then raise exception 'FALHOU: domínio falso aceito como vídeo'; end if;
  blocked := false;
  begin update public.lessons set video_url = 'http://www.youtube.com/watch?v=abc' where id = 'a1000000-0000-0000-0000-000000000001';
  exception when check_violation then blocked := true; end;
  if not blocked then raise exception 'FALHOU: vídeo sem https aceito'; end if;
  update public.lessons set video_url = 'https://youtu.be/abc123' where id = 'a1000000-0000-0000-0000-000000000001';
  update public.lessons set video_url = 'https://www.youtube.com/watch?v=abc123' where id = 'a1000000-0000-0000-0000-000000000003';
  raise notice 'OK: apenas links https do YouTube são aceitos';

  -- pré-requisito circular
  insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id) values
    ('a1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001');
  blocked := false;
  begin insert into public.lesson_prerequisites (lesson_id, prerequisite_lesson_id) values
    ('a1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003');
  exception when check_violation then blocked := true; end;
  if not blocked then raise exception 'FALHOU: pré-requisito circular aceito'; end if;
  raise notice 'OK: ciclo de pré-requisitos bloqueado';

  -- categoria de tipo errado: aula em categoria de footwork
  blocked := false;
  begin insert into public.lessons (category_id, title)
        select id, 'inválida' from public.categories where kind = 'footwork' and name = 'TESTE footwork';
  exception when check_violation then blocked := true; end;
  if not blocked then raise exception 'FALHOU: aula aceita em categoria de footwork'; end if;
  raise notice 'OK: tipo de categoria validado';
end $$;

reset role;

-- Excluir conteúdo limpa favoritos/notas que apontavam para ele
do $$
begin
  delete from public.lessons where id = 'a1000000-0000-0000-0000-000000000001';
  if exists (select 1 from public.user_favorites where content_id = 'a1000000-0000-0000-0000-000000000001')
     or exists (select 1 from public.user_notes where content_id = 'a1000000-0000-0000-0000-000000000001')
  then raise exception 'FALHOU: favoritos/notas órfãos após excluir a aula'; end if;
  raise notice 'OK: favoritos e notas removidos junto com o conteúdo';
end $$;

rollback;
