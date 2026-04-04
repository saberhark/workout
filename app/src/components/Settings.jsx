import { PMAP } from '../data/templates';
import { roundInc, unitLabel } from '../data/utils';

export default function Settings({ state, setState }) {
  const tm = state.tm;
  const ul = unitLabel(state.unit);
  const inc = roundInc(state.unit);

  return (
    <div>
      <div className="card">
        <div className="card-title">Unit</div>
        <div className="tg">
          <button className={`tg-b${state.unit === 'Lbs' ? ' active' : ''}`} onClick={() => setState(p => ({ ...p, unit: 'Lbs' }))}>Lbs</button>
          <button className={`tg-b${state.unit === 'Kgs' ? ' active' : ''}`} onClick={() => setState(p => ({ ...p, unit: 'Kgs' }))}>Kgs</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Default Routine (new cycles)</div>
        <select className="fs" value={state.routine} onChange={e => setState(p => ({ ...p, routine: e.target.value }))}>
          {Object.keys(PMAP).map(r => <option key={r}>{r}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="card-title">Current Training Max <span className="ub">({ul})</span></div>
        <div style={{ fontSize: '.7em', color: 'var(--dim)', marginBottom: 8 }}>Used when creating new cycles</div>
        <div className="fr">
          <div className="fg"><label className="fl">Squat</label><input type="number" className="fi" value={tm.squat} onChange={e => setState(p => ({ ...p, tm: { ...p.tm, squat: +e.target.value } }))} /></div>
          <div className="fg"><label className="fl">Bench</label><input type="number" className="fi" value={tm.bench} onChange={e => setState(p => ({ ...p, tm: { ...p.tm, bench: +e.target.value } }))} /></div>
        </div>
        <div className="fr">
          <div className="fg"><label className="fl">Deadlift</label><input type="number" className="fi" value={tm.deadlift} onChange={e => setState(p => ({ ...p, tm: { ...p.tm, deadlift: +e.target.value } }))} /></div>
          <div className="fg"><label className="fl">OHP</label><input type="number" className="fi" value={tm.ohp} onChange={e => setState(p => ({ ...p, tm: { ...p.tm, ohp: +e.target.value } }))} /></div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <span style={{ fontSize: '.7em', color: 'var(--dim)' }}>SBD Total: </span>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{tm.squat + tm.bench + tm.deadlift} {ul}</span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Rest Timer (seconds)</div>
        <div className="fg">
          <label className="fl">T1 (main lift)</label>
          <input type="number" className="fi" value={state.restSecT1 || 180} onChange={e => setState(p => ({ ...p, restSecT1: +e.target.value }))} />
        </div>
        <div className="fg">
          <label className="fl">T2 (secondary)</label>
          <input type="number" className="fi" value={state.restSecT2 || 120} onChange={e => setState(p => ({ ...p, restSecT2: +e.target.value }))} />
        </div>
        <div className="fg">
          <label className="fl">Accessory</label>
          <input type="number" className="fi" value={state.restSecAcc || 90} onChange={e => setState(p => ({ ...p, restSecAcc: +e.target.value }))} />
        </div>
      </div>

      <div className="card">
        <div className="card-title">Progression Rules</div>
        <div className="fg">
          <label className="fl">+{inc} {ul} when AMRAP {state.pSmn}-{state.pSmx} reps</label>
          <div className="fr">
            <input type="number" className="fi" value={state.pSmn} onChange={e => setState(p => ({ ...p, pSmn: +e.target.value }))} />
            <input type="number" className="fi" value={state.pSmx} onChange={e => setState(p => ({ ...p, pSmx: +e.target.value }))} />
          </div>
        </div>
        <div className="fg">
          <label className="fl">+{inc * 2} {ul} when AMRAP &ge; {state.pBig} reps</label>
          <input type="number" className="fi" value={state.pBig} onChange={e => setState(p => ({ ...p, pBig: +e.target.value }))} />
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ color: 'var(--warning)' }}>Danger Zone</div>
        <button className="btn btn-o btn-s" onClick={() => { if (confirm('Reset ALL data?')) { localStorage.removeItem('nsuns_v2'); location.reload(); } }}>Reset All Data</button>
      </div>
    </div>
  );
}
