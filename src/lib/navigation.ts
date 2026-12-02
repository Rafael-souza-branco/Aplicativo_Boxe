import type { NavItem } from '../types/navigation.ts';
import { ROUTES } from './routes.ts';

// Menu inferior do aluno: exatamente 5 itens, na ordem definida no projeto.
export const STUDENT_NAV: NavItem[] = [
  { label: 'Início', to: ROUTES.app.home, icon: 'home', match: [ROUTES.app.home], exact: true },
  {
    label: 'Aprender',
    to: ROUTES.app.learn,
    icon: 'book',
    match: [ROUTES.app.learn, '/app/categorias', '/app/aula', ROUTES.app.combinations],
  },
  {
    label: 'Treinar',
    to: ROUTES.app.train,
    icon: 'glove',
    match: [ROUTES.app.train, '/app/treino', '/app/executar', ROUTES.app.footwork],
  },
  {
    label: 'Progresso',
    to: ROUTES.app.progress,
    icon: 'chart',
    match: [ROUTES.app.progress, ROUTES.app.favorites],
  },
  { label: 'Perfil', to: ROUTES.app.profile, icon: 'user', match: [ROUTES.app.profile] },
];

export const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard', to: ROUTES.admin.dashboard, icon: 'grid', match: [ROUTES.admin.dashboard], exact: true },
  { label: 'Usuários', to: ROUTES.admin.users, icon: 'users', match: [ROUTES.admin.users] },
  { label: 'Categorias', to: ROUTES.admin.categories, icon: 'tag', match: [ROUTES.admin.categories] },
  { label: 'Aulas', to: ROUTES.admin.lessons, icon: 'video', match: [ROUTES.admin.lessons] },
  { label: 'Exercícios', to: ROUTES.admin.exercises, icon: 'dumbbell', match: [ROUTES.admin.exercises] },
  { label: 'Combinações', to: ROUTES.admin.combinations, icon: 'combo', match: [ROUTES.admin.combinations] },
  { label: 'Treinamentos', to: ROUTES.admin.trainings, icon: 'list', match: [ROUTES.admin.trainings] },
  { label: 'Configurações', to: ROUTES.admin.settings, icon: 'settings', match: [ROUTES.admin.settings] },
];

export function isNavActive(item: NavItem, pathname: string): boolean {
  if (item.exact) return pathname === item.to;
  return item.match.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'));
}
