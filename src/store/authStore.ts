import { create } from 'zustand';
import { isSessionValid, login } from '../services/authService';
import type { Session } from '../types/auth';

const STORAGE_KEY = 'reel-list.session';

function readStoredSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    return isSessionValid(session) ? session : null;
  } catch {
    return null;
  }
}

interface AuthState {
  session: Session | null;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
}

/**
 * Global client state: who is signed in.
 * The token is kept in sessionStorage so a refresh keeps you signed in,
 * but closing the tab clears it. See README for the XSS trade-off.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  session: readStoredSession(),
  signIn: async (username, password) => {
    const session = await login(username, password);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Storage can be unavailable (private mode). The in-memory session still works.
    }
    set({ session });
  },
  signOut: () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    set({ session: null });
  },
}));
