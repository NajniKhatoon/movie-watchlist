export interface User {
  username: string;
  name: string;
}

export interface Session {
  token: string;
  user: User;
  expiresAt: number; // epoch milliseconds
}
