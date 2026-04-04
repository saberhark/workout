import { fmtSec } from '../data/utils';

export default function RestTimer({ timerKey, restSec, activeKey, remaining, total, onStart, onStop, onAdjust, onChangeRest, isActive }) {
  const isCounting = activeKey === timerKey;

  if (isCounting) {
    const pct = total > 0 ? Math.max(0, (total - remaining) / total * 100) : 100;
    const over = remaining < 0;
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px',
        background: over ? '#fff5f5' : '#e8f4fd', borderRadius: 8, margin: '3px 0'
      }}>
        <span style={{ fontSize: '1.2em', fontWeight: 700, fontVariantNumeric: 'tabular-nums', minWidth: 55, color: over ? 'var(--fail)' : 'var(--accent)' }}>
          {fmtSec(remaining)}
        </span>
        <div style={{ flex: 1, height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: over ? 'var(--fail)' : 'var(--success)', transition: 'width 1s linear' }} />
        </div>
        <button className="rta" onClick={() => onAdjust(-30)} style={{ width: 24, height: 24, fontSize: '.75em' }}>-</button>
        <button className="rta" onClick={() => onAdjust(30)} style={{ width: 24, height: 24, fontSize: '.75em' }}>+</button>
        <button className="rts" onClick={onStop} style={{ padding: '3px 8px', fontSize: '.7em' }}>Skip</button>
      </div>
    );
  }

  if (!isActive) return null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px',
      background: 'var(--card)', borderRadius: 8, margin: '3px 0'
    }}>
      <span style={{ fontSize: '.9em', fontWeight: 600, color: 'var(--dim)', minWidth: 45 }}>{fmtSec(restSec)}</span>
      <span style={{ fontSize: '.6em', color: 'var(--dim)' }}>rest</span>
      <input
        type="number"
        style={{ width: 45, padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, fontSize: '.7em', textAlign: 'center', background: '#fff', color: 'var(--text)', marginLeft: 'auto' }}
        defaultValue={restSec}
        onBlur={e => onChangeRest(timerKey, +e.target.value)}
      />
      <span style={{ fontSize: '.6em', color: 'var(--dim)' }}>sec</span>
    </div>
  );
}
