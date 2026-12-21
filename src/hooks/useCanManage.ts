import { useAuthStore } from '../store/authStore';
import type { Movie } from '../types/movie';
import { useIsAdmin } from './useIsAdmin';

/** The admin can manage every film; everyone else only the films they added. */
export function useCanManage() {
  const user = useAuthStore((s) => s.session?.user.username);
  const isAdmin = useIsAdmin();
  return (movie: Movie) => isAdmin || (Boolean(user) && movie.addedBy === user);
}
