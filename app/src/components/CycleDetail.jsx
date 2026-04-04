import { useState, useEffect, useRef } from 'react';
import { TPL, PMAP, ACCS, T1K } from '../data/templates';
import { genSets, getPrev, getPrevAcc, getPrevRest, fmtDate, fmtSec, todayStr, roundInc, est1RM, getAmrapBest } from '../data/utils';
import SetRow from './SetRow';
import RestTimer from './RestTimer';
import AccPicker from './AccPicker';
import SwipeRow from './SwipeRow';

export default function CycleDetail({ state, setState, timer, cycleIdx, pending, selectedDay, setSelectedDay, onShowPlates, onBack, onCycleCreated }) {
  const [showSettings, setShowSettings] = useState(false);
  const [showAccPicker, setShowAccPicker] = useState(false);
  const woTimerRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);

  const cycle = pending ? null : state.cycles[cycleIdx];
  const tm = pending ? state.tm : cycle?.tm;
  const templates = PMAP[pending ? state.routine : cycle?.routine] || PMAP['5 Day'];
  const isAW = !pending && state.activeWorkout?.cycleIdx === cycleIdx;
  const awDI = isAW ? state.activeWorkout.dayIndex : -1;
  const isThisActive = isAW && awDI === selectedDay;

  // Workout elapsed timer
  useEffect(() => {
    if (isAW && state.activeWorkout) {
      woTimerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - state.activeWorkout.startedAt) / 1000));
      }, 1000);
    }
    return () => { if (woTimerRef.current) clearInterval(woTimerRef.current); };
  }, [isAW, state.activeWorkout?.startedAt]);

  const getRestByType = (type) => {
    if (type === 'T1') return cycle?.restSecT1 || state.restSecT1 || 180;
    if (type === 'T2') return cycle?.restSecT2 || state.restSecT2 || 120;
    return cycle?.restSecAcc || state.restSecAcc || 90;
  };
  const getCycleRest = (type) => type ? getRestByType(type) : (cycle?.restSec || state.restSec || 120);

  const defaultSetData = (key, type) => {
    const tid = pending ? templates[selectedDay] : cycle?.days[selectedDay]?.templateId;
    const defRest = getPrevRest(state.cycles, tid || '', key, getCycleRest(type));
    return { done: false, failed: false, rpe: '', aw: null, ar: null, amr: null, rest: defRest };
  };

  const getAW = (ei, si, type) => {
    if (!state.activeWorkout) return null;
    const k = `${ei}_${si}`;
    return state.activeWorkout.sets[k] || defaultSetData(k, type);
  };

  const getAWA = (ai, si) => {
    if (!state.activeWorkout) return null;
    const k = `a${ai}_${si}`;
    return state.activeWorkout.sets[k] || defaultSetData(k, 'Acc');
  };

  const updateAW = (key, field, value, type) => {
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.activeWorkout?.sets) return prev;
      if (!next.activeWorkout.sets[key]) {
        const tid = pending ? templates[selectedDay] : next.cycles[cycleIdx]?.days[selectedDay]?.templateId;
        const cy = next.cycles[cycleIdx];
        const restByType = type === 'T1' ? (cy?.restSecT1 || next.restSecT1 || 180)
          : type === 'T2' ? (cy?.restSecT2 || next.restSecT2 || 120)
          : type === 'Acc' ? (cy?.restSecAcc || next.restSecAcc || 90)
          : (cy?.restSec || next.restSec || 120);
        const defRest = getPrevRest(next.cycles, tid || '', key, restByType);
        next.activeWorkout.sets[key] = { done: false, failed: false, rpe: '', aw: null, ar: null, amr: null, rest: defRest };
      }
      next.activeWorkout.sets[key][field] = value;
      return next;
    });
  };

  const toggleDone = (key, ei, si, type) => {
    const sd = getAW(ei, si, type);
    const newDone = !sd.done;
    updateAW(key, 'done', newDone, type);
    if (newDone) {
      const rest = sd.rest || getCycleRest(type);
      timer.start(key, rest);
    }
  };

  const toggleAccDone = (key, ai, si) => {
    const sd = getAWA(ai, si);
    const newDone = !sd.done;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.activeWorkout.sets[key]) next.activeWorkout.sets[key] = {};
      next.activeWorkout.sets[key].done = newDone;
      return next;
    });
    if (newDone) {
      const rest = sd.rest || getCycleRest('Acc');
      timer.start(key, rest);
    }
  };

  const changeSetRest = (key, val) => {
    updateAW(key, 'rest', val);
  };

  const addAcc = (acc) => {
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.activeWorkout?.customAccs) next.activeWorkout.customAccs = [];
      next.activeWorkout.customAccs.push(acc);
      return next;
    });
  };

  const removeAcc = (ai) => {
    if (!confirm(`Remove ${state.activeWorkout?.customAccs?.[ai]?.n || 'this exercise'}?`)) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.activeWorkout?.customAccs) return prev;
      next.activeWorkout.customAccs.splice(ai, 1);
      const sets = next.activeWorkout.sets;
      const newSets = {};
      for (const [k, v] of Object.entries(sets)) {
        if (!k.startsWith('a')) { newSets[k] = v; continue; }
        const m = k.match(/^a(\d+)_(\d+)$/);
        if (!m) { newSets[k] = v; continue; }
        const idx = +m[1], si = +m[2];
        if (idx === ai) continue;
        const newIdx = idx > ai ? idx - 1 : idx;
        newSets[`a${newIdx}_${si}`] = v;
      }
      next.activeWorkout.sets = newSets;
      return next;
    });
  };

  const removeAccSet = (ai, si) => {
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.activeWorkout?.customAccs) return prev;
      const acc = next.activeWorkout.customAccs[ai];
      if (!acc || acc.s <= 1) return prev;
      acc.s -= 1;
      // Remove set data for deleted index, shift higher ones down
      const sets = next.activeWorkout.sets;
      delete sets[`a${ai}_${si}`];
      for (let s = si + 1; s <= acc.s; s++) {
        const old = `a${ai}_${s}`;
        if (sets[old]) { sets[`a${ai}_${s - 1}`] = sets[old]; delete sets[old]; }
      }
      return next;
    });
  };

  const closeExistingCycle = (prev) => {
    const next = JSON.parse(JSON.stringify(prev));
    const idx = next.cycles.findIndex(cy => !cy.endDate && cy.days.some(d => d.completed));
    if (idx >= 0) next.cycles[idx].endDate = todayStr();
    next.activeWorkout = null;
    return next;
  };

  const startWorkout = (di) => {
    if (pending) {
      // Create cycle and start
      const hasActive = state.cycles.some(cy => !cy.endDate && cy.days.some(d => d.completed)) || state.activeWorkout;
      if (hasActive && !confirm('Starting a new cycle will close the current one. Continue?')) return;

      let createdIdx = null;
      setState(prev => {
        let next = hasActive ? closeExistingCycle(prev) : JSON.parse(JSON.stringify(prev));
        const tpls = PMAP[next.routine] || PMAP['5 Day'];
        next.cycles.push({
          routine: next.routine, startDate: todayStr(), endDate: null,
          tm: { ...next.tm }, restSec: next.restSec,
          days: tpls.map(tid => ({ templateId: tid, completed: false, date: null, exercises: null, accessories: null }))
        });
        createdIdx = next.cycles.length - 1;
        const tid = tpls[di];
        next.activeWorkout = { cycleIdx: createdIdx, dayIndex: di, templateId: tid, startedAt: Date.now(), sets: {}, customAccs: ACCS[tid] ? [...ACCS[tid]] : [] };
        return next;
      });
      setTimeout(() => { if (createdIdx != null) onCycleCreated(createdIdx); }, 0);
    } else {
      setState(prev => {
        const next = JSON.parse(JSON.stringify(prev));
        const tid = next.cycles[cycleIdx].days[di].templateId;
        next.activeWorkout = { cycleIdx, dayIndex: di, templateId: tid, startedAt: Date.now(), sets: {}, customAccs: ACCS[tid] ? [...ACCS[tid]] : [] };
        return next;
      });
    }
  };

  const finishWorkout = () => {
    if (!confirm('Finish this workout?')) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const aw = next.activeWorkout;
      const cy = next.cycles[aw.cycleIdx];
      const day = cy.days[aw.dayIndex];
      const tpl = TPL[day.templateId];
      const exs = genSets(tpl, cy.tm, next.unit);
      const awAccs = aw.customAccs || ACCS[day.templateId] || [];

      day.completed = true;
      day.date = todayStr();
      day.duration = Math.floor((Date.now() - aw.startedAt) / 1000);
      day.exercises = exs.map((ex, ei) => ({
        name: ex.name, type: ex.type,
        sets: ex.sets.map((s, si) => {
          const sd = aw.sets[`${ei}_${si}`] || {};
          return {
            weight: sd.aw != null ? sd.aw : s.w,
            reps: sd.amr != null ? sd.amr : (sd.ar != null ? sd.ar : (typeof s.r === 'string' ? parseInt(s.r) : s.r)),
            targetReps: s.r, rpe: sd.rpe || '', failed: !!sd.failed, done: !!sd.done, amrap: s.amrap
          };
        })
      }));
      day.accessories = awAccs.map((acc, ai) => ({
        name: acc.n,
        sets: Array.from({ length: acc.s }, (_, si) => {
          const sd = aw.sets[`a${ai}_${si}`] || {};
          return { weight: sd.aw != null ? sd.aw : 0, reps: sd.ar != null ? sd.ar : acc.r, rpe: sd.rpe || '', failed: !!sd.failed, done: !!sd.done };
        })
      }));

      // Save rest times
      day.restTimes = {};
      Object.entries(aw.sets).forEach(([k, v]) => { if (v.rest != null) day.restTimes[k] = v.rest; });

      // Cycle complete?
      if (cy.days.every(d => d.completed)) {
        cy.endDate = todayStr();
        const inc = roundInc(next.unit);
        for (const d of cy.days) {
          const t = TPL[d.templateId];
          const tk = T1K[t.t1.name];
          const hasAmrap = t.t1.reps.some(r => typeof r === 'string' && r.includes('+'));
          if (!hasAmrap || !d.exercises) continue;
          const amSet = d.exercises[0].sets.find(s => s.amrap);
          if (!amSet) continue;
          if (amSet.reps >= next.pBig) next.tm[tk] += inc * 2;
          else if (amSet.reps >= next.pSmn && amSet.reps <= next.pSmx) next.tm[tk] += inc;
        }
      }

      next.activeWorkout = null;
      return next;
    });
    timer.stop();
  };

  const cancelWorkout = () => {
    if (!confirm('Cancel workout? Progress will be lost.')) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const aw = next.activeWorkout;
      let shouldGoBack = false;
      if (aw) {
        const cy = next.cycles[aw.cycleIdx];
        if (cy && !cy.days.some(d => d.completed)) {
          next.cycles.splice(aw.cycleIdx, 1);
          shouldGoBack = true;
        }
      }
      next.activeWorkout = null;
      if (shouldGoBack) setTimeout(onBack, 0);
      return next;
    });
    timer.stop();
  };

  const changeCycleRoutine = (newRoutine) => {
    if (isAW && !confirm('Changing routine will cancel the current workout. Continue?')) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (next.activeWorkout?.cycleIdx === cycleIdx) next.activeWorkout = null;
      const cy = next.cycles[cycleIdx];
      const newTemplates = PMAP[newRoutine] || PMAP['5 Day'];
      const completedDays = cy.days.filter(d => d.completed);
      const completedIds = new Set(completedDays.map(d => d.templateId));
      const newIncomplete = newTemplates.filter(tid => !completedIds.has(tid))
        .map(tid => ({ templateId: tid, completed: false, date: null, exercises: null, accessories: null }));
      cy.routine = newRoutine;
      cy.days = [...completedDays, ...newIncomplete];
      // Compute selectedDay from new state
      const sd = cy.days.findIndex(d => !d.completed);
      setTimeout(() => setSelectedDay(sd === -1 ? 0 : sd), 0);
      return next;
    });
  };

  // ---- RENDER ----
  const dayList = pending
    ? templates.map(tid => ({ templateId: tid, completed: false }))
    : cycle.days;

  const currentDay = dayList[selectedDay];
  if (!currentDay) return <div className="empty">No days available</div>;

  const tplId = currentDay.templateId;
  const tpl = TPL[tplId];
  const exs = genSets(tpl, tm, state.unit);
  const accs = isThisActive && state.activeWorkout?.customAccs ? state.activeWorkout.customAccs : (ACCS[tplId] || []);

  return (
    <div>
      <button className="btn btn-o btn-s" onClick={onBack} style={{ marginBottom: 10 }}>&lt; Back</button>

      {!pending && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '.85em', fontWeight: 600 }}>Cycle {cycleIdx + 1} ({cycle.routine})</span>
          <button className="btn btn-o btn-s" onClick={() => setShowSettings(!showSettings)}>
            {showSettings ? 'Close' : 'Settings'}
          </button>
        </div>
      )}

      {!pending && showSettings && (
        <div className="card">
          <div className="card-title">Cycle Settings</div>
          <div className="fg">
            <label className="fl">Routine</label>
            <select className="fs" value={cycle.routine} onChange={e => changeCycleRoutine(e.target.value)}>
              {Object.keys(PMAP).map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="fr">
            <div className="fg"><label className="fl">SQ TM</label><input type="number" className="fi" value={tm.squat} onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].tm.squat = +e.target.value; return n; }); }} /></div>
            <div className="fg"><label className="fl">BP TM</label><input type="number" className="fi" value={tm.bench} onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].tm.bench = +e.target.value; return n; }); }} /></div>
          </div>
          <div className="fr">
            <div className="fg"><label className="fl">DL TM</label><input type="number" className="fi" value={tm.deadlift} onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].tm.deadlift = +e.target.value; return n; }); }} /></div>
            <div className="fg"><label className="fl">OHP TM</label><input type="number" className="fi" value={tm.ohp} onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].tm.ohp = +e.target.value; return n; }); }} /></div>
          </div>
          <div style={{ marginTop: 8 }}>
            <label className="fl" style={{ marginBottom: 6, display: 'block' }}>Rest Timer (sec)</label>
            <div className="fr">
              <div className="fg"><label className="fl">T1</label><input type="number" className="fi" value={cycle.restSecT1 || state.restSecT1 || 180}
                onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].restSecT1 = +e.target.value; return n; }); }} /></div>
              <div className="fg"><label className="fl">T2</label><input type="number" className="fi" value={cycle.restSecT2 || state.restSecT2 || 120}
                onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].restSecT2 = +e.target.value; return n; }); }} /></div>
              <div className="fg"><label className="fl">Acc</label><input type="number" className="fi" value={cycle.restSecAcc || state.restSecAcc || 90}
                onChange={e => { setState(p => { const n = JSON.parse(JSON.stringify(p)); n.cycles[cycleIdx].restSecAcc = +e.target.value; return n; }); }} /></div>
            </div>
          </div>
        </div>
      )}

      {pending && <div style={{ fontSize: '.85em', fontWeight: 600, marginBottom: 8 }}>New Cycle ({state.routine})</div>}

      {/* TM bar */}
      <div className="tm-bar">
        {['squat', 'bench', 'deadlift', 'ohp'].map(k => (
          <div key={k} className="tm-item">
            <div className="lb">{k === 'deadlift' ? 'DL' : k.toUpperCase().slice(0, 2)}</div>
            <div className="vl">{tm[k]}</div>
          </div>
        ))}
      </div>

      {/* Day cards */}
      <div className="day-cards">
        {dayList.map((d, i) => (
          <div key={i} className={`dc${i === selectedDay ? ' active' : ''}${d.completed ? ' done' : ''}`}
            onClick={() => setSelectedDay(i)}>
            <div className="dn">D{i + 1}</div>
            <div className="dl">{TPL[d.templateId].label.split('+')[0].trim()}</div>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="wo-hdr">
        <div className="wo-title">{tpl.label}</div>
        {isThisActive && <div className="wo-timer">{fmtSec(elapsed)}</div>}
      </div>

      {/* Completed day - read only */}
      {currentDay.completed && !isThisActive && (
        <>
          <div className="card" style={{ textAlign: 'center', color: 'var(--success)', fontWeight: 600 }}>
            Completed{currentDay.date ? ` on ${fmtDate(currentDay.date)}` : ''}
          </div>
          {currentDay.exercises?.map((ex, i) => {
            const amSet = ex.sets.find(s => s.amrap);
            const e1rm = amSet && amSet.reps > 0 ? est1RM(amSet.weight, amSet.reps) : 0;
            return (
              <div key={i} className="ex-block">
                <div className="ex-name">{ex.name} ({ex.type})</div>
                {ex.sets.map((s, j) => (
                  <div key={j} className={`sr${s.amrap ? ' amrap' : ''}${s.done ? ' done' : ''}`}>
                    <span className="sn">{j + 1}</span>
                    <span style={{ fontSize: '.8em', fontWeight: 600, width: 52, textAlign: 'center' }}>{s.weight}</span>
                    <span style={{ fontSize: '.8em', width: 40, textAlign: 'center' }}>x{s.reps}{s.amrap ? ' (1+)' : ''}</span>
                    <span className="sp">{s.rpe ? `RPE ${s.rpe}` : ''}</span>
                    {s.failed && <span style={{ color: 'var(--fail)', fontSize: '.7em', fontWeight: 700 }}>F</span>}
                  </div>
                ))}
                {e1rm > 0 && (
                  <div className="e1rm-row">Est. 1RM: <strong>{e1rm} {state.unit === 'Lbs' ? 'lbs' : 'kg'}</strong></div>
                )}
              </div>
            );
          })}
          {currentDay.accessories?.length > 0 && (
            <div className="acc-blk">
              <div style={{ fontSize: '.7em', color: 'var(--dim)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>Accessories</div>
              {currentDay.accessories.map((acc, i) => (
                <div key={i} className="ex-block">
                  <div className="acc-hd">
                    <span className="nm">{acc.name}</span>
                  </div>
                  {acc.sets.map((s, j) => (
                    <div key={j} className={`sr${s.done ? ' done' : ''}${s.failed ? ' failed' : ''}`}>
                      <span className="sn">{j + 1}</span>
                      <span style={{ fontSize: '.8em', fontWeight: 600, width: 52, textAlign: 'center' }}>{s.weight || '-'}</span>
                      <span style={{ fontSize: '.8em', width: 40, textAlign: 'center' }}>x{s.reps}</span>
                      <span className="sp">{s.rpe ? `RPE ${s.rpe}` : ''}</span>
                      {s.failed && <span style={{ color: 'var(--fail)', fontSize: '.7em', fontWeight: 700 }}>F</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Start / active warning */}
      {!currentDay.completed && !isThisActive && !isAW && (
        <button className="fin-btn start-btn" onClick={() => startWorkout(selectedDay)}>Start Workout</button>
      )}
      {!currentDay.completed && isAW && !isThisActive && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--warning)', fontSize: '.85em' }}>
          Day {awDI + 1} is in progress
        </div>
      )}

      {/* Active sets */}
      {!currentDay.completed && exs.map((ex, ei) => (
        <div key={ei} className="ex-block">
          <div className="ex-name">{ex.name} ({ex.type})</div>
          <div className="sh">
            <span className="sh-n">#</span><span className="sh-w">Wt</span><span className="sh-r">Reps</span>
            <span className="sh-p">Prev</span><span className="sh-rpe">RPE</span><span className="sh-f"></span><span className="sh-c"></span>
          </div>
          {ex.sets.map((s, si) => {
            const key = `${ei}_${si}`;
            const sd = isThisActive ? getAW(ei, si, ex.type) : null;
            const prev = getPrev(state.cycles, tplId, ei, si);
            const amrapReps = s.amrap && sd?.done ? (sd.amr ?? sd.ar ?? 0) : 0;
            const amrapWeight = s.amrap && sd?.done ? (sd.aw ?? s.w) : 0;
            const prevBest = s.amrap ? getAmrapBest(state.cycles, ex.name) : 0;
            const isPR = s.amrap && sd?.done && amrapReps > 0 && amrapReps > prevBest;
            const e1rm = s.amrap && amrapReps > 0 ? est1RM(amrapWeight, amrapReps) : 0;
            return (
              <div key={si}>
                <SetRow idx={si} weight={s.w} reps={s.r} prev={prev} isAmrap={s.amrap}
                  sd={sd} isActive={isThisActive}
                  onField={(f, v) => updateAW(key, f, v, ex.type)}
                  onToggleDone={() => toggleDone(key, ei, si, ex.type)}
                  onToggleFail={() => updateAW(key, 'failed', !(sd?.failed), ex.type)}
                  onShowPlates={onShowPlates} />
                {isPR && (
                  <div className="pr-badge">
                    PR! {ex.name} x{amrapReps} (prev best: {prevBest || '-'})
                  </div>
                )}
                {s.amrap && sd?.done && e1rm > 0 && (
                  <div className="e1rm-row">
                    Est. 1RM: <strong>{e1rm} {state.unit === 'Lbs' ? 'lbs' : 'kg'}</strong>
                  </div>
                )}
                {si < ex.sets.length - 1 && (
                  <RestTimer timerKey={key} restSec={sd?.rest || getCycleRest(ex.type)}
                    activeKey={timer.activeKey} remaining={timer.remaining} total={timer.total}
                    onStart={timer.start} onStop={timer.stop} onAdjust={timer.adjust}
                    onChangeRest={changeSetRest} isActive={isThisActive} />
                )}
              </div>
            );
          })}
        </div>
      ))}

      {/* Accessories */}
      {!currentDay.completed && (
        <div className="acc-blk">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: '.7em', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: 600 }}>Accessories</div>
            {isThisActive && (
              <button onClick={() => setShowAccPicker(true)}
                style={{ padding: '3px 10px', borderRadius: 6, border: '1px dashed var(--accent)', background: 'none', color: 'var(--accent)', fontSize: '.7em', fontWeight: 600, cursor: 'pointer' }}>
                + Add
              </button>
            )}
          </div>
          {accs.map((acc, ai) => (
            <div key={`${acc.n}_${ai}`} className="ex-block">
              <div className="acc-hd">
                <span className="nm">{acc.n}</span>
                {acc.pp && <span className="acc-tag">{acc.pp}</span>}
                {isThisActive && (
                  <button onClick={() => removeAcc(ai)}
                    style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--dim)', fontSize: '1.1em', cursor: 'pointer', padding: '0 4px', lineHeight: 1 }}>
                    &middot;&middot;&middot;
                  </button>
                )}
              </div>
              <div className="sh">
                <span className="sh-n">#</span><span className="sh-w">Wt</span><span className="sh-r">Reps</span>
                <span className="sh-p">Prev</span><span className="sh-rpe">RPE</span><span className="sh-f"></span><span className="sh-c"></span>
              </div>
              {Array.from({ length: acc.s }, (_, si) => {
                const key = `a${ai}_${si}`;
                const sd = isThisActive ? getAWA(ai, si) : null;
                const prev = getPrevAcc(state.cycles, tplId, ai, si, acc.n);
                return (
                  <SwipeRow key={si} onDelete={() => removeAccSet(ai, si)} enabled={isThisActive}>
                    <div>
                      <SetRow idx={si} weight={sd?.aw || 0} reps={sd?.ar || acc.r} prev={prev} isAmrap={false}
                        sd={sd} isActive={isThisActive}
                        onField={(f, v) => { setState(p => { const n = JSON.parse(JSON.stringify(p)); if (!n.activeWorkout.sets[key]) n.activeWorkout.sets[key] = {}; n.activeWorkout.sets[key][f] = v; return n; }); }}
                        onToggleDone={() => toggleAccDone(key, ai, si)}
                        onToggleFail={() => { setState(p => { const n = JSON.parse(JSON.stringify(p)); if (!n.activeWorkout.sets[key]) n.activeWorkout.sets[key] = {}; n.activeWorkout.sets[key].failed = !(sd?.failed); return n; }); }}
                        onShowPlates={onShowPlates} />
                      {si < acc.s - 1 && (
                        <RestTimer timerKey={key} restSec={sd?.rest || getCycleRest('Acc')}
                          activeKey={timer.activeKey} remaining={timer.remaining} total={timer.total}
                          onStart={timer.start} onStop={timer.stop} onAdjust={timer.adjust}
                          onChangeRest={changeSetRest} isActive={isThisActive} />
                      )}
                    </div>
                  </SwipeRow>
                );
              })}
            </div>
          ))}
          {accs.length === 0 && isThisActive && (
            <div style={{ textAlign: 'center', padding: 16, color: 'var(--dim)', fontSize: '.8em' }}>No accessories. Tap + Add to add exercises.</div>
          )}
        </div>
      )}

      {isThisActive && (
        <>
          <button className="fin-btn" onClick={finishWorkout}>Finish Workout</button>
          <button className="btn btn-o btn-s" style={{ width: '100%', marginTop: 8 }} onClick={cancelWorkout}>Cancel</button>
        </>
      )}

      {showAccPicker && <AccPicker onAdd={addAcc} onClose={() => setShowAccPicker(false)} />}
    </div>
  );
}
