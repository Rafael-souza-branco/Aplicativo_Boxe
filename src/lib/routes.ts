// Fonte única dos caminhos do app. Os padrões usam a sintaxe do React Router (:id).
export const ROUTES = {
  login: '/login',
  signup: '/cadastro',
  forgotPassword: '/recuperar-senha',
  resetPassword: '/redefinir-senha',

  app: {
    home: '/app',
    learn: '/app/aprender',
    category: '/app/categorias/:id',
    lesson: '/app/aula/:id',
    combinations: '/app/combinacoes',
    footwork: '/app/footwork',
    train: '/app/treinar',
    training: '/app/treino/:id',
    run: '/app/executar/:id',
    progress: '/app/progresso',
    favorites: '/app/favoritos',
    profile: '/app/perfil',
  },

  admin: {
    dashboard: '/admin',
    users: '/admin/usuarios',
    categories: '/admin/categorias',
    lessons: '/admin/aulas',
    exercises: '/admin/exercicios',
    combinations: '/admin/combinacoes',
    trainings: '/admin/treinamentos',
    settings: '/admin/configuracoes',
  },
} as const;

export const PUBLIC_ROUTES: string[] = [
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
];
export const STUDENT_ROUTES: string[] = Object.values(ROUTES.app);
export const ADMIN_ROUTES: string[] = Object.values(ROUTES.admin);

/** Substitui os parâmetros ":nome" de um padrão. Lança erro se faltar algum. */
export function buildPath(pattern: string, params: Record<string, string> = {}): string {
  return pattern.replace(/:([A-Za-z_]+)/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined || value === '') {
      throw new Error(`Parâmetro de rota ausente: ${name}`);
    }
    return encodeURIComponent(value);
  });
}
