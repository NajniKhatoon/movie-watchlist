import { isSessionValid } from '../services/authService';
import { useAuthStore } from '../store/authStore';

/** Client-side check only: a real app must also enforce this on a server. */
export function useIsAdmin(): boolean {
  const session = useAuthStore((s) => s.session);
  return isSessionValid(session) && session?.user.username === 'admin';
}
