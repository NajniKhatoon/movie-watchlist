import { useEffect } from 'react';
import { addSeconds, addVisit } from '../services/screenTime';

const TICK_SECONDS = 5;

/** Counts time while this signed-in user has the site open in a visible tab. */
export function useScreenTime(user: string | undefined) {
  useEffect(() => {
    if (!user) return;
    const flag = `reel-list.visit.${user}`;
    if (!sessionStorage.getItem(flag)) {
      sessionStorage.setItem(flag, '1');
      addVisit(user);
    }
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') addSeconds(user, TICK_SECONDS);
    }, TICK_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [user]);
}
