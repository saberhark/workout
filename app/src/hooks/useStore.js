import { useState, useCallback } from 'react';

const DEFAULT = {
  unit: 'Lbs', routine: '5 Day', restSec: 120,
  restSecT1: 180, restSecT2: 120, restSecAcc: 90,
  pSmn: 3, pSmx: 5, pBig: 6,
  tm: { bench: 330, ohp: 195, deadlift: 420, squat: 335 },
  cycles: [], activeWorkout: null, tmOverrides: {},
  macro: { bf: 20, wt: 191, am: 1.5, cwl: 1, cfp: .5, cpp: 1, ccd: 5, ccp: 30, ccf: 30, bmg: 2, bfp: 25, bpp: 1, bcd: 5, bcp: 20, bcf: 40 }
};

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem('nsuns_v2'));
    if (s) return { ...DEFAULT, ...s, tm: { ...DEFAULT.tm, ...(s.tm || {}) }, macro: { ...DEFAULT.macro, ...(s.macro || {}) } };
  } catch (e) { /* ignore */ }
  return JSON.parse(JSON.stringify(DEFAULT));
}

export function useStore() {
  const [state, setStateRaw] = useState(loadState);

  const setState = useCallback((updater) => {
    setStateRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      localStorage.setItem('nsuns_v2', JSON.stringify(next));
      return next;
    });
  }, []);

  const update = useCallback((path, value) => {
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  }, [setState]);

  return { state, setState, update };
}
