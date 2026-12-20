import { logActivity, readActivity } from './activityLog';
import { addSeconds, addVisit, formatDuration, readTime } from './screenTime';

describe('activity log and screen time', () => {
  beforeEach(() => localStorage.clear());

  it('records admin actions newest first', () => {
    logActivity('admin', 'added film', 'Dune (2021)');
    logActivity('admin', 'deleted comment', 'by sam');
    expect(readActivity().map((a) => a.action)).toEqual(['deleted comment', 'added film']);
  });

  it('adds up time and visits per user', () => {
    addVisit('sam');
    addSeconds('sam', 5);
    addSeconds('sam', 5);
    expect(readTime('sam')).toMatchObject({ totalSeconds: 10, visits: 1 });
    expect(readTime('kim').totalSeconds).toBe(0);
  });

  it('formats durations', () => {
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(200)).toBe('3m 20s');
    expect(formatDuration(3900)).toBe('1h 05m');
  });
});
