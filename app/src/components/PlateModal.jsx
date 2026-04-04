import { calcPlates, unitLabel } from '../data/utils';

export default function PlateModal({ weight, unit, onClose }) {
  if (weight == null) return null;
  const { bar, plates } = calcPlates(weight, unit);
  const ul = unitLabel(unit);

  return (
    <div className="pm show" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pmc">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1em' }}>Plate Calculator</h3>
          <button className="btn btn-o btn-s" onClick={onClose}>X</button>
        </div>
        <div style={{ marginTop: 8, fontSize: '.85em', color: 'var(--dim)' }}>
          Target: <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{weight} {ul}</span>
        </div>
        <div style={{ marginTop: 12 }}>
          <div className="pr" style={{ fontWeight: 600 }}><span>Bar</span><span>{bar} {ul}</span></div>
          {plates.length === 0 && <div style={{ padding: 8, color: 'var(--dim)', fontSize: '.85em' }}>No plates</div>}
          {plates.map((r, i) => (
            <div key={i} className="pr"><span>{r.plate} x {r.count}</span><span>each side</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
