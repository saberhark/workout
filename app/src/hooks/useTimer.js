import { useState, useRef, useCallback } from 'react';

let _audioCtx = null;
function beep() {
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();
    osc.connect(gain);
    gain.connect(_audioCtx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.3;
    osc.start();
    osc.stop(_audioCtx.currentTime + 0.15);
    setTimeout(() => {
      const osc2 = _audioCtx.createOscillator();
      const gain2 = _audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(_audioCtx.destination);
      osc2.frequency.value = 1100;
      gain2.gain.value = 0.3;
      osc2.start();
      osc2.stop(_audioCtx.currentTime + 0.2);
    }, 200);
  } catch (e) { /* audio not available */ }
}

export function useTimer() {
  const [activeKey, setActiveKey] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const intervalRef = useRef(null);
  const firedRef = useRef(false);

  const start = useCallback((key, seconds) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setActiveKey(key);
    setRemaining(seconds);
    setTotal(seconds);
    firedRef.current = false;
    if (navigator.vibrate) navigator.vibrate(100);
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev === 1 && !firedRef.current) {
          firedRef.current = true;
          if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
          beep();
        }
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
