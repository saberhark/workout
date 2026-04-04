export default function Home() {
  const programs = [
    { name: 'nSuns 5/3/1', desc: 'Linear progression with AMRAP sets', active: true },
    { name: 'StrongLifts 5x5', desc: 'Simple 5x5 for beginners', active: false },
    { name: 'Candito 6 Week', desc: 'Periodized strength program', active: false },
    { name: 'GZCL Method', desc: 'Tiered volume and intensity', active: false },
    { name: 'Custom Program', desc: 'Build your own routine', active: false },
  ];

  return (
    <div>
      <div style={{ fontSize: '.85em', fontWeight: 600, marginBottom: 12 }}>Select Program</div>
      {programs.map((p, i) => (
        <div key={i} className="card" style={p.active ? { border: '2px solid var(--accent)', cursor: 'pointer' } : { opacity: .5, cursor: 'not-allowed' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '.9em' }}>{p.name}</div>
              <div style={{ fontSize: '.7em', color: 'var(--dim)', marginTop: 2 }}>{p.desc}</div>
            </div>
            {p.active
              ? <span style={{ fontSize: '.7em', background: 'var(--accent)', color: '#fff', padding: '3px 8px', borderRadius: 8, fontWeight: 600 }}>Active</span>
              : <span style={{ fontSize: '.65em', color: 'var(--dim)' }}>Coming Soon</span>
            }
          </div>
        </div>
      ))}
    </div>
  );
}
