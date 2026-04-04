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

export const ACC_LIB = [
  // Back
  { n: 'Barbell row', r: 8, s: 4, g: 'Back' },
  { n: 'T bar row', r: 8, s: 4, g: 'Back' },
  { n: 'Cable low row', r: 12, s: 4, g: 'Back' },
  { n: 'Low cable row', r: 12, s: 4, g: 'Back' },
  { n: 'Dumbbell row', r: 10, s: 4, g: 'Back' },
  { n: 'Cable pulldown', r: 12, s: 4, g: 'Back' },
  { n: 'Close grip pulldown', r: 12, s: 4, g: 'Back' },
  { n: 'Weighted pullups', r: 5, s: 5, g: 'Back' },
  { n: 'Pullups', r: 8, s: 4, g: 'Back' },
  { n: 'Chin ups', r: 8, s: 4, g: 'Back' },
  { n: 'Lat pulldown', r: 12, s: 3, g: 'Back' },
  // Chest
  { n: 'Dumbbell bench press', r: 10, s: 4, g: 'Chest' },
  { n: 'Incline dumbbell press', r: 10, s: 4, g: 'Chest' },
  { n: 'Cable fly', r: 12, s: 3, g: 'Chest' },
  { n: 'Weighted dips', r: 8, s: 4, g: 'Chest' },
  { n: 'Dips', r: 10, s: 3, g: 'Chest' },
  { n: 'Push ups', r: 15, s: 3, g: 'Chest' },
  // Shoulders
  { n: 'Lateral raise', r: 15, s: 4, g: 'Shoulders' },
  { n: 'Face pulls', r: 15, s: 3, g: 'Shoulders' },
  { n: 'Cable rear delt fly', r: 15, s: 3, g: 'Shoulders' },
  { n: 'Dumbbell OHP', r: 10, s: 3, g: 'Shoulders' },
  { n: 'Arnold press', r: 10, s: 3, g: 'Shoulders' },
  { n: 'Upright row', r: 12, s: 3, g: 'Shoulders' },
  { n: 'Reverse pec deck', r: 15, s: 3, g: 'Shoulders' },
  // Arms
  { n: 'Barbell curl', r: 10, s: 3, g: 'Arms' },
  { n: 'Hammer curls', r: 12, s: 3, g: 'Arms' },
  { n: 'Incline dumbbell curl', r: 10, s: 3, g: 'Arms' },
  { n: 'Cable curl', r: 12, s: 3, g: 'Arms' },
  { n: 'Tricep pushdown', r: 12, s: 3, g: 'Arms' },
  { n: 'Overhead tricep extension', r: 12, s: 3, g: 'Arms' },
  { n: 'Skull crushers', r: 10, s: 3, g: 'Arms' },
  // Legs
  { n: 'Leg press', r: 10, s: 4, g: 'Legs' },
  { n: 'Bulgarian split squat', r: 10, s: 3, g: 'Legs' },
  { n: 'Leg extension', r: 12, s: 3, g: 'Legs' },
  { n: 'Laying leg curl', r: 12, s: 3, g: 'Legs' },
  { n: 'Romanian deadlift', r: 10, s: 3, g: 'Legs' },
  { n: 'KB swings', r: 15, s: 3, g: 'Legs' },
  { n: 'Hip thrust', r: 10, s: 3, g: 'Legs' },
  { n: 'Calf raise', r: 15, s: 4, g: 'Legs' },
  { n: 'Goblet squat', r: 12, s: 3, g: 'Legs' },
  // Core
  { n: 'Hanging leg raises', r: 12, s: 3, g: 'Core' },
  { n: 'Cable ab crunch', r: 15, s: 3, g: 'Core' },
  { n: 'Ab wheel rollout', r: 10, s: 3, g: 'Core' },
  { n: 'Plank', r: 60, s: 3, g: 'Core' },
  { n: 'Russian twist', r: 15, s: 3, g: 'Core' },
  { n: 'Pallof press', r: 12, s: 3, g: 'Core' },
];

export const ACC_GROUPS = ['All', 'Back', 'Chest', 'Shoulders', 'Arms', 'Legs', 'Core'];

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
