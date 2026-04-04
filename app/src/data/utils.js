import { TPL, T1K } from './templates';

export const roundInc = (unit) => unit === 'Lbs' ? 5 : 2.5;
export const mround = (v, inc) => Math.round(v / inc) * inc;
export const unitLabel = (unit) => unit === 'Lbs' ? 'lbs' : 'kg';
export const todayStr = () => new Date().toISOString().split('T')[0];
export const fmtSec = (s) => {
  const a = Math.abs(s);
  return `${s < 0 ? '+' : ''}${Math.floor(a / 60)}:${(a % 60).toString().padStart(2, '0')}`;
};
export const fmtDate = (d) => {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
};

export function genSets(tpl, tm, unit) {
  const i = roundInc(unit);
  const t1k = T1K[tpl.t1.name];
  const t1m = tm[t1k] || 0;
  const t2m = tm[tpl.t2.tk] || 0;
  return [
    {
      name: tpl.t1.name, type: 'T1',
      sets: tpl.t1.pcts.map((p, j) => ({
        w: mround(t1m * p, i), r: tpl.t1.reps[j],
        amrap: typeof tpl.t1.reps[j] === 'string' && tpl.t1.reps[j].includes('+')
      }))
    },
    {
      name: tpl.t2.name, type: 'T2',
      sets: tpl.t2.pcts.map((p, j) => ({
        w: mround(t2m * p, i), r: tpl.t2.reps[j], amrap: false
      }))
    }
  ];
}

export function getPrev(cycles, tid, ei, si) {
  for (let c = cycles.length - 1; c >= 0; c--) {
    for (let d = cycles[c].days.length - 1; d >= 0; d--) {
      const day = cycles[c].days[d];
      if (day.templateId === tid && day.completed && day.exercises?.[ei]?.sets[si])
        return day.exercises[ei].sets[si];
    }
  }
  return null;
}

export function getPrevAcc(cycles, tid, ai, si, accName) {
  for (let c = cycles.length - 1; c >= 0; c--) {
    for (let d = cycles[c].days.length - 1; d >= 0; d--) {
      const day = cycles[c].days[d];
      if (day.templateId !== tid || !day.completed || !day.accessories) continue;
      // Match by name first, fallback to index
      const match = accName
        ? day.accessories.find(a => a.name === accName)
        : day.accessories[ai];
      if (match?.sets[si]) return match.sets[si];
    }
  }
  return null;
}

export function getPrevRest(cycles, tid, key, defaultSec) {
  for (let c = cycles.length - 1; c >= 0; c--) {
    for (let d = cycles[c].days.length - 1; d >= 0; d--) {
      const day = cycles[c].days[d];
      if (day.templateId === tid && day.completed && day.restTimes?.[key] != null)
        return day.restTimes[key];
    }
  }
  return defaultSec;
}

export function calcPlates(weight, unit) {
  const bar = unit === 'Lbs' ? 45 : 20;
  const plates = unit === 'Lbs' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  let rem = (weight - bar) / 2;
  const res = [];
  for (const p of plates) {
    const c = Math.floor(rem / p);
    if (c > 0) { res.push({ plate: p, count: c }); rem -= c * p; }
  }
  return { bar, plates: res };
}
