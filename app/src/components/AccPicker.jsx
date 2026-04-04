import { useState } from 'react';
import { ACC_LIB, ACC_GROUPS } from '../data/templates';

export default function AccPicker({ onAdd, onClose }) {
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = ACC_LIB.filter(e => {
    if (group !== 'All' && e.g !== group) return false;
    if (search && !e.n.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="pm show" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pmc" style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontWeight: 700, fontSize: '.95em' }}>Add Accessory</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2em', cursor: 'pointer', color: 'var(--dim)' }}>&times;</button>
        </div>
        <input
          type="text" placeholder="Search exercises..." value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, fontSize: '.85em', marginBottom: 8, outline: 'none' }}
          autoFocus
        />
        <div style={{ display: 'flex', gap: 4, marginBottom: 10, overflowX: 'auto', flexShrink: 0 }}>
          {ACC_GROUPS.map(g => (
            <button key={g} onClick={() => setGroup(g)}
              style={{
                padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: '.7em', fontWeight: 600,
                background: group === g ? 'var(--accent)' : 'transparent', color: group === g ? '#fff' : 'var(--dim)',
                cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0
              }}>
              {g}
            </button>
          ))}
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {filtered.map((ex, i) => (
            <div key={i} onClick={() => { onAdd({ n: ex.n, s: ex.s, r: ex.r, pp: ex.g }); onClose(); }}
              style={{
                padding: '10px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
              <div>
                <div style={{ fontSize: '.85em', fontWeight: 600 }}>{ex.n}</div>
                <div style={{ fontSize: '.65em', color: 'var(--dim)' }}>{ex.s} sets x {ex.r} reps</div>
              </div>
              <span style={{ fontSize: '.6em', padding: '2px 6px', borderRadius: 4, background: '#e8f0fe', color: 'var(--accent)' }}>{ex.g}</span>
            </div>
          ))}
          {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--dim)', fontSize: '.85em' }}>No exercises found</div>}
        </div>
      </div>
    </div>
  );
}
