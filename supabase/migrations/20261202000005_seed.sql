-- BOXING TRAINING — Migração 5: dados iniciais (categorias e nome do app).
insert into public.app_settings (key, value) values ('app_name', 'BOXING TRAINING')
on conflict (key) do nothing;

insert into public.categories (kind, name, display_order, status)
select 'learning', n, ord, 'published'
from unnest(array[
  'Fundamentos','Base e postura','Guarda','Jab','Direto','Cruzado','Uppercut','Esquivas',
  'Bloqueios','Defesas','Peekaboo','Movimentação de cabeça','Footwork','Entradas',
  'Saídas laterais','Contra-ataques','Combinações','Estratégia'
]) with ordinality as t(n, ord)
on conflict (kind, name) do nothing;

-- Categoria própria de treinamento para exercícios de footwork.
insert into public.categories (kind, name, display_order, status)
values ('footwork', 'Footwork', 1, 'published')
on conflict (kind, name) do nothing;
