import { useState, useEffect } from 'react';
import { TPL, PMAP, ACCS, T1K } from '../data/templates';
import { genSets, getPrev, getPrevAcc, getPrevRest, fmtDate, fmtSec, todayStr } from '../data/utils';
import { roundInc } from '../data/utils';
import CycleDetail from './CycleDetail';

export default function Workout({ state, setState, timer, onShowPlates, openActive, onLeaveActive }) {
  const [cycleIdx, setCycleIdx] = useState(null);
  const [pending, setPending] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);

  // Open active workout when triggered from floating bar
  useEffect(() => {
    if (openActive && state.activeWorkout) {
      setCycleIdx(state.activeWorkout.cycleIdx);
      const cy = state.cycles[state.activeWorkout.cycleIdx];
      if (cy) {
        const sd = state.activeWorkout.dayIndex;
        setSelectedDay(sd >= 0 ? sd : 0);
      }
    }
  }, [openActive]);

  // Cycle list view
  if (cycleIdx == null && !pending) {
    return <WorkoutList state={state} setState={setState} onOpenCycle={(i) => {
      setCycleIdx(i);
      const cycle = state.cycles[i];
      const sd = cycle.days.findIndex(d => !d.completed);
      setSelectedDay(sd === -1 ? 0 : sd);
    }} onNewCycle={() => { setPending(true); setSelectedDay(0); }} />;
  }

  // Pending or existing cycle detail
  return <CycleDetail
    state={state} setState={setState} timer={timer}
    cycleIdx={cycleIdx} pending={pending}
    selectedDay={selectedDay} setSelectedDay={setSelectedDay}
    onShowPlates={onShowPlates}
    onBack={() => { setCycleIdx(null); setPending(false); if (onLeaveActive) onLeaveActive(); }}
    onCycleCreated={(newIdx) => { setCycleIdx(newIdx); setPending(false); }}
  />;
}

function WorkoutList({ state, setState, onOpenCycle, onNewCycle }) {
  const activeCycleIdx = state.cycles.findIndex(cy => !cy.endDate && cy.days.some(d => d.completed));
  const awIdx = state.activeWorkout ? state.activeWorkout.cycleIdx : activeCycleIdx;

  const routines = [
    { key: '4 Day', label: 'nSuns 4 Day', sub: '4 days/week' },
    { key: '5 Day', label: 'nSuns 5 Day', sub: '5 days/week' },
    { key: '6 Day Squat', label: 'nSuns 6 Day', sub: 'Squat focus' },
    { key: '6 Day Deadlift', label: 'nSuns 6 Day', sub: 'Deadlift focus' },
  ];

  return (
    <div>
      {awIdx >= 0 && awIdx < state.cycles.length && (
        <div className="cycle-card active-cycle" onClick={() => onOpenCycle(awIdx)}>
          <div className="cc-top">
            <span className="cc-title">Continue Cycle {awIdx + 1}</span>
            <span className="cc-badge prog">
              {state.cycles[awIdx].days.filter(d => d.completed).length}/{state.cycles[awIdx].days.length}
            </span>
          </div>
          <div className="cc-dots">
            {state.cycles[awIdx].days.map((d, i) => <div key={i} className={`cc-dot${d.completed ? ' filled' : ''}`} />)}
          </div>
          <div className="cc-tm">
            SQ {state.cycles[awIdx].tm.squat} / BP {state.cycles[awIdx].tm.bench} / DL {state.cycles[awIdx].tm.deadlift} / OHP {state.cycles[awIdx].tm.ohp}
          </div>
        </div>
      )}

      <div style={{ fontSize: '.8em', fontWeight: 600, color: 'var(--dim)', margin: '16px 0 8px' }}>Start New Cycle</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {routines.map(r => (
          <div key={r.key} className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '16px 10px' }}
            onClick={() => {
              setState(prev => ({ ...prev, routine: r.key }));
              onNewCycle();
            }}>
            <div style={{ fontWeight: 700, fontSize: '.85em' }}>{r.label}</div>
            <div style={{ fontSize: '.65em', color: 'var(--dim)', marginTop: 3 }}>{r.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '.8em', fontWeight: 600, color: 'var(--dim)', margin: '16px 0 8px' }}>Custom Workout</div>
      <div className="card" style={{ opacity: .5, cursor: 'not-allowed', textAlign: 'center' }}>
        <div style={{ fontSize: '.85em', fontWeight: 600 }}>+ New Workout</div>
        <div style={{ fontSize: '.65em', color: 'var(--dim)', marginTop: 3 }}>Coming Soon</div>
      </div>
    </div>
  );
}
