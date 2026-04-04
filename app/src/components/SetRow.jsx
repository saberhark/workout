export default function SetRow({ idx, weight, reps, prev, isAmrap, sd, isActive, onField, onToggleDone, onToggleFail, onShowPlates }) {
  const doneClass = sd?.done ? ' done' : '';
  const failClass = sd?.failed ? ' failed' : '';
  const amrapClass = isAmrap ? ' amrap' : '';
  const prevStr = prev ? `${prev.weight}x${prev.reps}` : '-';

  const w = sd?.aw != null ? sd.aw : weight;
  const r = sd?.amr != null ? sd.amr : (sd?.ar != null ? sd.ar : (typeof reps === 'string' ? parseInt(reps) : reps));

  return (
    <div className={`sr${doneClass}${failClass}${amrapClass}`}>
      <span className="sn">{idx + 1}</span>
      <input type="number" className="si" value={w} disabled={!isActive}
        onChange={e => onField('aw', +e.target.value)}
        onClick={() => onShowPlates(w)} />
      <input type="number" className="si si-r" value={r} disabled={!isActive}
        style={isAmrap ? { borderColor: 'var(--accent)' } : {}}
        onChange={e => onField(isAmrap ? 'amr' : 'ar', +e.target.value)} />
      <span className="sp">
        {prevStr}
        {isAmrap && <span className="sat" style={{ marginLeft: 4 }}>1+</span>}
      </span>
      <input type="text" className="srpe" placeholder="RPE" maxLength={4}
        value={sd?.rpe || ''} disabled={!isActive}
        onChange={e => onField('rpe', e.target.value)} />
      <button className="sf" disabled={!isActive} onClick={onToggleFail}>
        {sd?.failed ? 'F' : ''}
      </button>
      <button className="sc" disabled={!isActive} onClick={onToggleDone}>&#10003;</button>
    </div>
  );
}
