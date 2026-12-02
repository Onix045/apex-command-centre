import { useEffect, useState } from 'react';
import { NOTIFICATIONS_CHANGED_EVENT } from '../config';
import { listNotifications } from '../utils/serverProvider';

// Number of unread notices. Reloads whenever a notice is read, sent or marked read elsewhere in the app.
export function useUnreadCount(): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      listNotifications()
        .then((items) => {
          if (active) setCount(items.filter((n) => !n.read).length);
        })
        .catch(() => {
          // The badge stays at its last value if notices cannot be loaded.
        });
    };
    load();
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, load);
    };
  }, []);

  return count;
}
