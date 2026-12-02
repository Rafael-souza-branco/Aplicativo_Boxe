-- BOXING TRAINING — Migração 1: tipos, tabelas, índices e restrições.
-- Identificadores UUID. Senhas ficam exclusivamente no Supabase Auth (auth.users).

-- ---------- Tipos ----------
create type public.app_role         as enum ('admin', 'student');
create type public.content_status   as enum ('draft', 'published', 'archived');
create type public.difficulty_level as enum ('beginner', 'intermediate', 'advanced');
create type public.category_kind    as enum ('learning', 'training', 'footwork');
create type public.content_type     as enum ('lesson', 'combination', 'exercise', 'training_plan');
create type public.workout_status   as enum ('in_progress', 'completed', 'abandoned');

-- ---------- Funções utilitárias ----------
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Somente YouTube é aceito na primeira versão (https obrigatório).
-- O domínio precisa ser seguido de "/", o que bloqueia variações como youtube.com.evil.com.
create function public.is_allowed_video_url(url text) returns boolean
language sql immutable set search_path = '' as $$
  select url is null
      or url ~* '^https://(www\.|m\.)?(youtube\.com|youtube-nocookie\.com)/[^\s]+$'
      or url ~* '^https://youtu\.be/[^\s]+$';
$$;

-- ---------- Usuários ----------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '' check (char_length(full_name) <= 120),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  role       public.app_role not null default 'student',
  created_at timestamptz not null default now()
);

-- ---------- Configurações ----------
create table public.app_settings (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

-- ---------- Categorias ----------
-- kind: 'learning' (aulas), 'training' (exercícios/treinos) e 'footwork' (categoria própria de treino).
create table public.categories (
  id            uuid primary key default gen_random_uuid(),
  kind          public.category_kind not null default 'learning',
  name          text not null check (char_length(btrim(name)) between 1 and 80),
  description   text,
  image_url     text,
  display_order integer not null default 0,
  status        public.content_status not null default 'draft',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (kind, name)
);

-- ---------- Aulas e trilha de aprendizado ----------
create table public.lessons (
  id                  uuid primary key default gen_random_uuid(),
  category_id         uuid not null references public.categories (id) on delete restrict,
  title               text not null check (char_length(btrim(title)) between 1 and 160),
  description         text,
  technical_objective text,
  difficulty          public.difficulty_level not null default 'beginner',
  video_url           text check (public.is_allowed_video_url(video_url)),
  thumbnail_url       text,
  common_mistakes     text,
  trainer_tips        text,
  status              public.content_status not null default 'draft',
  display_order       integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index lessons_category_order_idx on public.lessons (category_id, display_order);
create index lessons_status_idx         on public.lessons (status);

-- Instruções passo a passo (ordenáveis).
create table public.lesson_steps (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  display_order integer not null,
  title         text not null check (char_length(btrim(title)) between 1 and 160),
  description   text,
  unique (lesson_id, display_order) deferrable initially deferred
);

-- Pré-requisitos entre aulas (a trilha). Ciclos são barrados por trigger (migração 2).
create table public.lesson_prerequisites (
  lesson_id              uuid not null references public.lessons (id) on delete cascade,
  prerequisite_lesson_id uuid not null references public.lessons (id) on delete cascade,
  created_at             timestamptz not null default now(),
  primary key (lesson_id, prerequisite_lesson_id),
  check (lesson_id <> prerequisite_lesson_id)
);
create index lesson_prerequisites_prereq_idx on public.lesson_prerequisites (prerequisite_lesson_id);

-- Conteúdos relacionados (aula, combinação, exercício ou treino). Referência validada por trigger.
create table public.lesson_related (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  related_type  public.content_type not null,
  related_id    uuid not null,
  display_order integer not null default 0,
  unique (lesson_id, related_type, related_id),
  check (not (related_type = 'lesson' and related_id = lesson_id))
);
create index lesson_related_target_idx on public.lesson_related (related_type, related_id);

-- ---------- Exercícios (inclui footwork via categoria kind = 'footwork') ----------
-- Tempos em segundos. default_round_rest = intervalo entre séries.
create table public.exercises (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null check (char_length(btrim(title)) between 1 and 160),
  description        text,
  category_id        uuid references public.categories (id) on delete restrict,
  video_url          text check (public.is_allowed_video_url(video_url)),
  difficulty         public.difficulty_level not null default 'beginner',
  default_duration   integer check (default_duration   is null or default_duration   >= 0),
  default_rest       integer check (default_rest       is null or default_rest       >= 0),
  default_rounds     integer check (default_rounds     is null or default_rounds     >= 1),
  default_round_rest integer check (default_round_rest is null or default_round_rest >= 0),
  status             public.content_status not null default 'draft',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index exercises_category_idx on public.exercises (category_id);
create index exercises_status_idx   on public.exercises (status);

-- ---------- Combinações ----------
create table public.combinations (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 1 and 160),
  description text,
  video_url   text check (public.is_allowed_video_url(video_url)),
  difficulty  public.difficulty_level not null default 'beginner',
  status      public.content_status not null default 'draft',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index combinations_status_idx on public.combinations (status);

create table public.combination_moves (
  id             uuid primary key default gen_random_uuid(),
  combination_id uuid not null references public.combinations (id) on delete cascade,
  display_order  integer not null,
  title          text not null check (char_length(btrim(title)) between 1 and 160),
  description    text,
  video_url      text check (public.is_allowed_video_url(video_url)),
  objective      text,
  difficulty     public.difficulty_level not null default 'beginner',
  unique (combination_id, display_order) deferrable initially deferred
);

-- ---------- Treinamentos ----------
create table public.training_plans (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 1 and 160),
  description text,
  guidance    text,
  cover_url   text,
  difficulty  public.difficulty_level not null default 'beginner',
  category_id uuid references public.categories (id) on delete restrict,
  status      public.content_status not null default 'draft',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index training_plans_category_idx on public.training_plans (category_id);
create index training_plans_status_idx   on public.training_plans (status);

create table public.training_steps (
  id               uuid primary key default gen_random_uuid(),
  training_plan_id uuid not null references public.training_plans (id) on delete cascade,
  exercise_id      uuid not null references public.exercises (id) on delete restrict,
  display_order    integer not null,
  duration_seconds   integer check (duration_seconds   is null or duration_seconds   >= 0),
  rest_seconds       integer check (rest_seconds       is null or rest_seconds       >= 0),
  repetitions        integer check (repetitions        is null or repetitions        >= 1),
  rounds             integer not null default 1 check (rounds >= 1),
  round_rest_seconds integer check (round_rest_seconds is null or round_rest_seconds >= 0),
  notes              text,
  unique (training_plan_id, display_order) deferrable initially deferred
);
create index training_steps_exercise_idx on public.training_steps (exercise_id);

-- ---------- Dados individuais do aluno ----------
create table public.workout_history (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  training_plan_id uuid references public.training_plans (id) on delete set null,
  started_at       timestamptz not null default now(),
  completed_at     timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  status           public.workout_status not null default 'in_progress',
  check (completed_at is null or completed_at >= started_at)
);
create index workout_history_user_idx on public.workout_history (user_id, started_at desc);
create index workout_history_plan_idx on public.workout_history (training_plan_id);

create table public.user_progress (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  completed    boolean not null default false,
  completed_at timestamptz,
  unique (user_id, lesson_id)
);
create index user_progress_lesson_idx on public.user_progress (lesson_id);

create table public.user_favorites (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  content_type public.content_type not null,
  content_id   uuid not null,
  created_at   timestamptz not null default now(),
  unique (user_id, content_type, content_id)
);
create index user_favorites_content_idx on public.user_favorites (content_type, content_id);

create table public.user_notes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  content_type public.content_type not null,
  content_id   uuid not null,
  note         text not null check (char_length(note) <= 5000),
  updated_at   timestamptz not null default now(),
  unique (user_id, content_type, content_id)
);
create index user_notes_content_idx on public.user_notes (content_type, content_id);

-- ---------- updated_at automático ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','app_settings','categories','lessons','exercises',
                           'combinations','training_plans','user_notes'] loop
    execute format('create trigger %1$s_set_updated_at before update on public.%1$I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
