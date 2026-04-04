import { useState, useEffect, useRef } from 'react';
import { TPL, T1K } from '../data/templates';
import { fmtDate, fmtSec, unitLabel, todayStr } from '../data/utils';

export default function WeeklyTM({ state, setState }) {
  const [lift, setLift] = useState('squat');
  const canvasRef = useRef(null);
  const ul = unitLabel(state.unit);
  const ll = { squat: 'Squat', bench: 'Bench', deadlift: 'Deadlift', ohp: 'OHP' };

  const data = [];
  state.cycles.forEach(cy => {
    cy.days.forEach(day => {
      if (!day.completed || !day.exercises) return;
      const tpl = TPL[day.templateId];
      if (T1K[tpl.t1.name] !== lift) return;
      const amSet = day.exercises[0]?.sets.find(s => s.amrap);
      data.push({ date: day.date, tm: cy.tm[lift], reps: amSet?.reps ?? null });
    });
  });

  if (state.tmOverrides?.[lift]) {
    state.tmOverrides[lift].forEach(ov => {
      const ex = data.find(d => d.date === ov.date);
      if (ex) { ex.tm = ov.tm; ex.manual = true; }
      else data.push({ date: ov.date, tm: ov.tm, reps: null, manual: true });
    });
    data.sort((a, b) => a.date.localeCompare(b.date));
  }

  useEffect(() => {
    if (data.length < 2 || !canvasRef.current) return;
    drawChart(canvasRef.current, data);
  }, [lift, state.cycles, state.tmOverrides]);

  const editTM = (date, cur) => {
    const v = prompt(`Edit TM for ${date}:`, cur);
    if (v === null) return;
    const n = parseFloat(v);
    if (isNaN(n)) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.tmOverrides) next.tmOverrides = {};
      if (!next.tmOverrides[lift]) next.tmOverrides[lift] = [];
      const ex = next.tmOverrides[lift].find(o => o.date === date);
      if (ex) ex.tm = n; else next.tmOverrides[lift].push({ date, tm: n });
      return next;
    });
  };

  const addManual = () => {
    const d = prompt('Date (YYYY-MM-DD):', todayStr());
    if (!d) return;
    const v = prompt(`TM (${ul}):`);
    if (!v) return;
    const n = parseFloat(v);
    if (isNaN(n)) return;
    setState(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next.tmOverrides) next.tmOverrides = {};
      if (!next.tmOverrides[lift]) next.tmOverrides[lift] = [];
      next.tmOverrides[lift].push({ date: d, tm: n });
      return next;
    });
  };

  const rev = [...data].reverse();

  return (
    <div>
      <div className="tm-tabs">
        {Object.keys(ll).map(l => (
          <div key={l} className={`tm-tab${l === lift ? ' active' : ''}`} onClick={() => setLift(l)}>{ll[l]}</div>
        ))}
      </div>

      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '.7em', color: 'var(--dim)' }}>Current {ll[lift]} TM</div>
        <div style={{ fontSize: '1.8em', fontWeight: 700, color: 'var(--accent)' }}>{state.tm[lift]} <span className="ub">{ul}</span></div>
      </div>

      {data.length > 1 && (
        <div className="tm-chart"><canvas ref={canvasRef} style={{ width: '100%', height: 200 }} /></div>
      )}

      <div className="card">
        <table className="tmt">
          <thead><tr><th>Date</th><th>TM</th><th>AMRAP</th><th>+/-</th></tr></thead>
          <tbody>
            {rev.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--dim)' }}>No data</td></tr>}
            {rev.map((d, i) => {
              const prev = i < rev.length - 1 ? rev[i + 1] : null;
              const diff = prev && d.tm && prev.tm ? d.tm - prev.tm : null;
              return (
                <tr key={i}>
                  <td>{d.date ? fmtDate(d.date) : ''}</td>
                  <td className={`${d.manual ? 'manual' : ''} tm-ed`} onClick={() => editTM(d.date, d.tm)}>
                    {d.tm || '-'} <span className="ub">{ul}</span>
                  </td>
                  <td>{d.reps != null ? d.reps : '-'}</td>
                  <td style={{ color: diff > 0 ? 'var(--success)' : diff < 0 ? 'var(--fail)' : 'var(--dim)' }}>
                    {diff != null ? (diff > 0 ? `+${diff}` : diff === 0 ? '-' : `${diff}`) : ''}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button className="btn btn-o btn-s" onClick={addManual}>+ Manual TM Entry</button>
    </div>
  );
}

function drawChart(canvas, data) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width * dpr; canvas.height = 200 * dpr;
  canvas.style.width = rect.width + 'px'; canvas.style.height = '200px';
  ctx.scale(dpr, dpr);
  const W = rect.width, H = 200, pad = { t: 20, r: 20, b: 40, l: 50 };
  const pts = data.filter(d => d.tm != null);
  if (pts.length < 2) return;
  const tms = pts.map(d => d.tm), mn = Math.min(...tms) - 10, mx = Math.max(...tms) + 10;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#e5e5e7'; ctx.lineWidth = .5;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (H - pad.t - pad.b) * i / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
    ctx.fillStyle = '#86868b'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(mx - (mx - mn) * i / 4), pad.l - 5, y + 3);
  }
  ctx.strokeStyle = '#0071e3'; ctx.lineWidth = 2; ctx.beginPath();
  pts.forEach((p, i) => {
    const x = pad.l + (W - pad.l - pad.r) * i / (pts.length - 1);
    const y = pad.t + (H - pad.t - pad.b) * (1 - (p.tm - mn) / (mx - mn));
    if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  pts.forEach((p, i) => {
    const x = pad.l + (W - pad.l - pad.r) * i / (pts.length - 1);
    const y = pad.t + (H - pad.t - pad.b) * (1 - (p.tm - mn) / (mx - mn));
    ctx.fillStyle = p.manual ? '#ff9500' : '#0071e3';
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#86868b'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
    const dt = new Date(p.date + 'T00:00:00');
    ctx.fillText(`${dt.getMonth() + 1}/${dt.getDate()}`, x, H - pad.b + 15);
  });
}
