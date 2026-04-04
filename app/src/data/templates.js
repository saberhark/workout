export const TPL = {
  bench_volume: {
    label: 'Bench + OHP',
    t1: { name: 'Bench', pcts: [.65,.75,.85,.85,.85,.80,.75,.70,.65], reps: [8,6,4,4,4,5,6,7,'8+'] },
    t2: { name: 'OHP', pcts: [.50,.60,.70,.70,.70,.70,.70,.70], reps: [6,5,3,5,7,4,6,8], tk: 'ohp' }
  },
  squat_heavy: {
    label: 'Squat + Sumo DL',
    t1: { name: 'Squat', pcts: [.75,.85,.95,.90,.85,.80,.75,.70,.65], reps: [5,3,'1+',3,3,3,5,5,5] },
    t2: { name: 'Sumo Deadlift', pcts: [.50,.60,.70,.70,.70,.70,.70,.70], reps: [5,5,3,5,7,4,6,8], tk: 'deadlift' }
  },
  ohp_heavy: {
    label: 'OHP + Incline Bench',
    t1: { name: 'OHP', pcts: [.75,.85,.95,.90,.85,.80,.75,.70,.65], reps: [5,3,'1+',3,3,3,5,5,5] },
    t2: { name: 'Incline Bench', pcts: [.40,.50,.60,.60,.60,.60,.60,.60], reps: [6,5,3,5,7,4,6,8], tk: 'bench' }
  },
  deadlift_heavy: {
    label: 'Deadlift + Front Squat',
    t1: { name: 'Deadlift', pcts: [.75,.85,.95,.90,.85,.80,.75,.70,.65], reps: [5,3,'1+',3,3,3,3,3,3] },
    t2: { name: 'Front Squat', pcts: [.35,.45,.55,.55,.55,.55,.55,.55], reps: [5,5,3,5,7,4,6,8], tk: 'squat' }
  },
  bench_heavy: {
    label: 'Bench + CG Bench',
    t1: { name: 'Bench', pcts: [.75,.85,.95,.90,.85,.80,.75,.70,.65], reps: [5,3,'1+',3,5,3,5,3,5] },
    t2: { name: 'CG Bench', pcts: [.40,.50,.60,.60,.60,.60,.60,.60], reps: [6,5,3,5,7,4,6,8], tk: 'bench' }
  },
  squat_volume: {
    label: 'Squat + Sumo DL (Vol)',
    t1: { name: 'Squat', pcts: [.725,.725,.725,.725,.725,.725,.725], reps: [3,3,3,3,3,3,3] },
    t2: { name: 'Sumo Deadlift', pcts: [.5625,.5625,.5625,.5625,.5625,.5625], reps: [3,3,3,3,3,3], tk: 'deadlift' }
  },
  deadlift_volume: {
    label: 'Deadlift + Front Squat (Vol)',
    t1: { name: 'Deadlift', pcts: [.725,.725,.725,.725,.725,.725,.725], reps: [3,3,3,3,3,3,3] },
    t2: { name: 'Front Squat', pcts: [.5625,.5625,.5625,.5625,.5625,.5625], reps: [3,3,3,3,3,3], tk: 'squat' }
  }
};

export const T1K = { Bench: 'bench', Squat: 'squat', OHP: 'ohp', Deadlift: 'deadlift' };

export const PMAP = {
  '4 Day': ['bench_volume', 'squat_heavy', 'bench_heavy', 'deadlift_heavy'],
  '5 Day': ['bench_volume', 'squat_heavy', 'ohp_heavy', 'deadlift_heavy', 'bench_heavy'],
  '6 Day Squat': ['bench_volume', 'squat_heavy', 'ohp_heavy', 'deadlift_heavy', 'bench_heavy', 'squat_volume'],
  '6 Day Deadlift': ['bench_volume', 'deadlift_heavy', 'ohp_heavy', 'squat_heavy', 'bench_heavy', 'deadlift_volume']
};

export const ACCS = {
  bench_volume: [
    { n: 'Low cable row', s: 4, r: 12, pp: 'Pull' },
    { n: 'Cable pulldown', s: 4, r: 12, pp: 'Pull' },
    { n: 'Face pulls', s: 3, r: 15, pp: 'Pull' },
    { n: 'Hammer curls', s: 2, r: 12, pp: 'Pull' },
  ],
  squat_heavy: [
    { n: 'Bulgarian split squat', s: 3, r: 12, pp: 'Push' },
    { n: 'KB swings', s: 3, r: 12, pp: 'Pull' },
    { n: 'Hanging leg raises', s: 3, r: 12, pp: '' },
  ],
  ohp_heavy: [
    { n: 'Weighted pullups', s: 5, r: 5, pp: 'Pull' },
    { n: 'Cable rear delt fly', s: 3, r: 15, pp: 'Pull' },
    { n: 'Close grip pulldown', s: 4, r: 12, pp: 'Pull' },
    { n: 'Hammer curls', s: 2, r: 12, pp: 'Pull' },
  ],
  deadlift_heavy: [
    { n: 'Laying leg curl', s: 3, r: 12, pp: 'Pull' },
    { n: 'Cable ab crunch', s: 3, r: 15, pp: '' },
  ],
  bench_heavy: [
    { n: 'T bar row', s: 5, r: 5, pp: 'Pull' },
    { n: 'Cable low row', s: 3, r: 12, pp: 'Pull' },
    { n: 'Weighted dips', s: 3, r: 12, pp: 'Push' },
    { n: 'Hammer curls', s: 2, r: 12, pp: 'Pull' },
  ],
  squat_volume: [],
  deadlift_volume: []
};
