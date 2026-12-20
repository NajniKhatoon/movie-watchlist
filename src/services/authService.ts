import type { Session } from '../types/auth';

const USERS_URL = `${import.meta.env.BASE_URL}data/users.json`;
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;
const SESSION_LENGTH_MS = 30 * 60 * 1000; // 30 minutes

interface UserRecord {
  username: string;
  password: string;
  name: string;
}

const ACCOUNTS_KEY = 'reel-list.accounts';

interface Account { username: string; email: string; salt: string; hash: string; suspended?: boolean; createdAt?: number }

function readAccounts(): Account[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? '[]') as Account[];
  } catch {
    return [];
  }
}

async function hashPassword(password: string, salt: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Saves a new account in this browser. Demo only: a real app does this on a server. */
export async function register(username: string, email: string, password: string): Promise<void> {
  const accounts = readAccounts();
  const name = username.toLowerCase();
  if (name === 'demo' || name === 'admin' || accounts.some((u) => u.username.toLowerCase() === name)) throw new Error('That username is taken.');
  if (accounts.some((u) => u.email === email.toLowerCase())) throw new Error('That email already has an account.');
  const salt = crypto.randomUUID();
  const account = { username, email: email.toLowerCase(), salt, hash: await hashPassword(password, salt), createdAt: Date.now() };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Simulated login. A real app would send credentials to a server over HTTPS
 * and receive a signed token. Here we compare against a public JSON file,
 * which is NOT secure and is only suitable for a coursework demo.
 */
export async function login(username: string, password: string): Promise<Session> {
  await wait(LATENCY_MS);
  const response = await fetch(USERS_URL);
  if (!response.ok) throw new Error('Could not reach the sign-in service. Try again.');
  const users = (await response.json()) as UserRecord[];
  let match: { username: string; name: string } | undefined = users.find((u) => u.username === username && u.password === password);
  const who = username.toLowerCase();
  const local = readAccounts().find((u) => u.username.toLowerCase() === who || u.email === who);
  if (!match && local && local.hash === (await hashPassword(password, local.salt))) {
    if (local.suspended) throw new Error('This account is suspended. Contact the site admin.');
    match = { username: local.username, name: local.username };
  }
  if (!match) throw new Error('Username or password is incorrect.');
  return {
    token: `mock-${crypto.randomUUID()}`,
    user: { username: match.username, name: match.name },
    expiresAt: Date.now() + SESSION_LENGTH_MS,
  };
}

export function isSessionValid(session: Session | null): session is Session {
  return session !== null && session.expiresAt > Date.now();
}

/** Admin tools for accounts made with a username and password in this browser. */
export function listAccounts(): { username: string; email: string; suspended: boolean; createdAt?: number }[] {
  return readAccounts().map((u) => ({ username: u.username, email: u.email, suspended: Boolean(u.suspended), createdAt: u.createdAt }));
}

export function setSuspended(username: string, suspended: boolean) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(readAccounts().map((u) => (u.username === username ? { ...u, suspended } : u))));
}

export function deleteAccount(username: string) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(readAccounts().filter((u) => u.username !== username)));
}
