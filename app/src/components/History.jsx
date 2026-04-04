import { useState } from 'react';
import { TPL } from '../data/templates';
import { fmtDate, unitLabel } from '../data/utils';

export default function History({ state }) {
  const [view, setView] = useState('workouts');
  const ul = unitLabel(state.unit);

  return (
    <div>
      <div className="tg" style={{ marginBottom: 12 }}>
        <button className={`tg-b${view === 'workouts' ? ' active' : ''}`} onClick={() => setView('workouts')}>Workouts</button>
        <button className={`tg-b${view === 'cycles' ? ' active' : ''}`} onClick={() => setView('cycles')}>Cycles</button>
      </div>
      {view === 'cycles' ? <CycleHistory cycles={state.cycles} /> : <WorkoutHistory cycles={state.cycles} ul={ul} />}
    </div>
  );
}

function CycleHistory({ cycles }) {
  if (!cycles.length) return <div className="empty">No cycles yet.</div>;
  return cycles.slice().reverse().map((cy, idx) => {
    const i = cycles.length - 1 - idx;
    const done = cy.days.filter(d => d.completed).length;
    const total = cy.days.length;
    const allDone = done === total;
    return (
      <div key={i} className={`cycle-card${allDone ? ' completed' : ''}`} style={{ cursor: 'default' }}>
        <div className="cc-top">
          <span className="cc-title">Cycle {i + 1} ({cy.routine})</span>
          <span className={`cc-badge ${allDone ? 'done' : done > 0 ? 'prog' : 'incomplete'}`}>{allDone ? 'Complete' : `${done}/${total}`}</span>
        </div>
        <div className="cc-dates">{fmtDate(cy.startDate)} {cy.endDate ? `~ ${fmtDate(cy.endDate)}` : '~ ongoing'}</div>
        <div className="cc-dots">{cy.days.map((d, j) => <div key={j} className={`cc-dot${d.completed ? ' filled' : ''}`} />)}</div>
        <div className="cc-tm">SQ {cy.tm.squat} / BP {cy.tm.bench} / DL {cy.tm.deadlift} / OHP {cy.tm.ohp}</div>
      </div>
    );
  });
}

function WorkoutHistory({ cycles, ul }) {
  const [openIdx, setOpenIdx] = useState(null);
  const all = [];
  cycles.forEach((cy, ci) => {
    cy.days.forEach(day => {
      if (day.completed) all.push({ ...day, cycleIdx: ci, cycleTm: cy.tm });
    });
  });
  all.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  if (!all.length) return <div className="empty">No completed workouts yet.</div>;

  return all.map((d, i) => {
    const tpl = TPL[d.templateId];
    const dur = d.duration ? `${Math.floor(d.duration / 60)}min` : '';
    const vol = d.exercises?.reduce((s, e) => s + e.sets.reduce((s2, st) => s2 + (st.done ? st.weight * st.reps : 0), 0), 0) || 0;
    const amI = d.exercises?.filter(e => e.sets.some(s => s.amrap)).map(e => {
      const a = e.sets.find(s => s.amrap);
      return a ? `${e.name}: ${a.weight}x${a.reps}` : '';
    }).filter(Boolean).join(' | ') || '';

    return (
      <div key={i} className="hc" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
        <div className="hc-date">{d.date ? fmtDate(d.date) : ''} &middot; Cycle {d.cycleIdx + 1}</div>
        <div className="hc-title">{tpl?.label || d.templateId}</div>
        <div className="hc-meta"><span>{dur}</span><span>Vol: {vol.toLocaleString()} {ul}</span></div>
        {amI && <div className="hc-amrap">{amI}</div>}
        {openIdx === i && (
          <div className="hc-det open">
            {d.exercises?.map((ex, ei) => (
              <div key={ei}>
                <div style={{ fontWeight: 600, marginTop: 4, color: 'var(--accent)' }}>{ex.name}</div>
                {ex.sets.map((s, j) => (
                  <div key={j} className="hc-dr">
                    <span>#{j + 1}</span>
                    <span>{s.weight}x{s.reps}{s.amrap ? ' (1+)' : ''}</span>
                    <span>{s.rpe ? `RPE ${s.rpe}` : ''}</span>
                    {s.failed && <span style={{ color: 'var(--fail)' }}>F</span>}
                  </div>
                ))}
              </div>
            ))}
            {d.accessories?.length > 0 && (
              <>
                <div style={{ fontSize: '.7em', color: 'var(--dim)', marginTop: 8, textTransform: 'uppercase', fontWeight: 600 }}>Accessories</div>
                {d.accessories.map((acc, ai) => (
                  <div key={ai}>
                    <div style={{ fontWeight: 600, marginTop: 4, color: 'var(--dim)' }}>{acc.name}</div>
                    {acc.sets.map((s, j) => (
                      <div key={j} className="hc-dr">
                        <span>#{j + 1}</span>
                        <span>{s.weight || 0}x{s.reps}</span>
                        <span>{s.rpe ? `RPE ${s.rpe}` : ''}</span>
                        {s.failed && <span style={{ color: 'var(--fail)' }}>F</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    );
  });
}
