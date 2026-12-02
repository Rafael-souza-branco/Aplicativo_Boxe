export type AppRole = 'admin' | 'student';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';
