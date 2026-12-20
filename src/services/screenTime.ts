export interface TimeStats { totalSeconds: number; visits: number; byDay: Record<string, number>; lastSeen: number }

const PREFIX = 'reel-list.time.';
export const today = () => new Date().toISOString().slice(0, 10);

export function readTime(user: string): TimeStats {
  try {
    return { totalSeconds: 0, visits: 0, byDay: {}, lastSeen: 0, ...JSON.parse(localStorage.getItem(PREFIX + user) ?? '{}') };
  } catch {
    return { totalSeconds: 0, visits: 0, byDay: {}, lastSeen: 0 };
  }
}

function write(user: string, stats: TimeStats) {
  try {
    localStorage.setItem(PREFIX + user, JSON.stringify(stats));
  } catch {
    // Storage unavailable: time is not kept.
  }
}

export function addSeconds(user: string, seconds: number) {
  const s = readTime(user);
  write(user, { ...s, totalSeconds: s.totalSeconds + seconds, byDay: { ...s.byDay, [today()]: (s.byDay[today()] ?? 0) + seconds }, lastSeen: Date.now() });
}

export function addVisit(user: string) {
  const s = readTime(user);
  write(user, { ...s, visits: s.visits + 1, lastSeen: Date.now() });
}

export function allTime(): Record<string, TimeStats> {
  const out: Record<string, TimeStats> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) out[key.slice(PREFIX.length)] = readTime(key.slice(PREFIX.length));
  }
  return out;
}

export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return m > 0 ? `${m}m ${String(totalSeconds % 60).padStart(2, '0')}s` : `${totalSeconds}s`;
}
