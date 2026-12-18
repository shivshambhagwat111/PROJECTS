import { useEffect, useRef, useState } from 'react';

/** Seconds left while `running`; calls onExpire once when it reaches zero. A null limit never expires. */
export default function useCountdown(limit, running, onExpire) {
  const [left, setLeft] = useState(limit);
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    if (!running || !limit) return undefined;
    const end = Date.now() + limit * 1000;
    setLeft(limit);
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(id);
        expire.current();
      }
    }, 500);
    return () => clearInterval(id);
  }, [limit, running]);

  return left;
}
