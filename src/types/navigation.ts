export type IconName = 'home' | 'book' | 'glove' | 'chart' | 'user' | 'menu' | 'close' | 'grid' | 'users' | 'tag' | 'video' | 'dumbbell' | 'combo' | 'list' | 'settings';

export interface NavItem {
  /** Texto exibido. */
  label: string;
  /** Destino do link. */
  to: string;
  icon: IconName;
  /** Prefixos de caminho que mantêm o item ativo (ex.: aula e categoria ativam "Aprender"). */
  match: string[];
  /** Quando true, só fica ativo com o caminho exato (útil para "Início" e "Dashboard"). */
  exact?: boolean;
}
