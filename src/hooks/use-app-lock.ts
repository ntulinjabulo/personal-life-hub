import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Locks the app when it starts with the lock enabled and every time it leaves
 * the foreground, so handing the phone to someone else never exposes content.
 * Enabling the lock while the app is already open takes effect the next time
 * the app is opened or resumed.
 */
export function useAppLock(enabled: boolean) {
  const [locked, setLocked] = useState(enabled);

  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') setLocked(true);
    });
    return () => subscription.remove();
  }, [enabled]);

  return {
    locked: enabled && locked,
    unlock: () => setLocked(false),
    lock: () => setLocked(true),
  };
}
