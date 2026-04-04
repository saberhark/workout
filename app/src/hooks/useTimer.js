import { useState, useRef, useCallback } from 'react';

export function useTimer() {
  const [activeKey, setActiveKey] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const intervalRef = useRef(null);

  const start = useCallback((key, seconds) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setActiveKey(key);
    setRemaining(seconds);
    setTotal(seconds);
    if (navigator.vibrate) navigator.vibrate(100);
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev === 1 && navigator.vibrate) navigator.vibrate([200, 100, 200]);
        return prev - 1;
      });
    }, 1000);
  }, []);

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setActiveKey(null);
  }, []);

  const adjust = useCallback((delta) => {
    setRemaining(prev => Math.max(0, prev + delta));
    setTotal(prev => Math.max(prev, prev + delta));
  }, []);

  return { activeKey, remaining, total, start, stop, adjust };
}
