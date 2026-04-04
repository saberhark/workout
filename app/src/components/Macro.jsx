import { unitLabel } from '../data/utils';

export default function Macro({ state, setState }) {
  const m = state.macro;
  const ul = unitLabel(state.unit);
  const um = (k, v) => setState(p => ({ ...p, macro: { ...p.macro, [k]: parseFloat(v) || 0 } }));

  const lbm = m.wt * (1 - m.bf / 100);
  const bmr = 370 + (21.6 * lbm * (state.unit === 'Lbs' ? .453592 : 1));
  const tdee = Math.round(bmr * m.am);

  const cc = Math.round(tdee - (m.cwl * (state.unit === 'Lbs' ? 500 : 1100)));
  const cp = Math.round(lbm * m.cpp), cf = Math.round(lbm * m.cfp), ccb = Math.round((cc - cp * 4 - cf * 9) / 4);
  const ctc = Math.round(cc * (1 + m.ccp / 100 * (7 - m.ccd) / 7));
  const crc = Math.round((cc * 7 - ctc * m.ccd) / (7 - m.ccd));
  const ctf = Math.round(cf * (1 - m.ccf / 100)), crf = Math.round((cf * 7 - ctf * m.ccd) / (7 - m.ccd));
  const ctcb = Math.round((ctc - cp * 4 - ctf * 9) / 4), crcb = Math.round((crc - cp * 4 - crf * 9) / 4);

  const bc = Math.round(tdee + m.bmg * (state.unit === 'Lbs' ? 500 : 1100) / 30 * 7);
  const bp = Math.round(lbm * m.bpp), bf2 = Math.round(bc * m.bfp / 100 / 9), bcb = Math.round((bc - bp * 4 - bf2 * 9) / 4);
  const btc = Math.round(bc * (1 + m.bcp / 100 * (7 - m.bcd) / 7));
  const brc = Math.round((bc * 7 - btc * m.bcd) / (7 - m.bcd));
  const btf = Math.round(bf2 * (1 - m.bcf / 100)), brf = Math.round((bf2 * 7 - btf * m.bcd) / (7 - m.bcd));
  const btcb = Math.round((btc - bp * 4 - btf * 9) / 4), brcb = Math.round((brc - bp * 4 - brf * 9) / 4);

  const MI = ({ label, value, cls }) => (
    <div className="mi"><div className="lb">{label}</div><div className={`vl ${cls || ''}`}>{value}</div></div>
  );

  const MacroRow = ({ label, inputs }) => (
    <div className="fr">
      {inputs.map((inp, i) => (
        <div key={i} className="fg">
          <label className="fl">{inp.label}</label>
          <input type="number" step={inp.step || 1} className="fi" value={inp.value} onChange={e => um(inp.key, e.target.value)} />
        </div>
      ))}
    </div>
  );

  const MacroGrid = ({ items }) => (
    <div className="mr">{items.map((it, i) => <MI key={i} {...it} />)}</div>
  );

  return (
    <div>
      <div className="card">
        <div className="card-title">Calorie Needs</div>
        <MacroRow inputs={[{ label: 'BF%', key: 'bf', value: m.bf }, { label: `Weight (${ul})`, key: 'wt', value: m.wt }]} />
        <div className="fg">
          <label className="fl">Activity (1.1-1.9)</label>
          <input type="number" step=".05" className="fi" value={m.am} onChange={e => um('am', e.target.value)} />
          <div style={{ fontSize: '.6em', color: 'var(--dim)', marginTop: 4 }}>1.2 Sed | 1.375 Light | 1.55 Mod | 1.725 Active | 1.9 Ext</div>
        </div>
        <div className="mr">
          <MI label="LBM" value={lbm.toFixed(1)} />
          <MI label="BMR" value={Math.round(bmr)} />
          <div className="mi" style={{ gridColumn: 'span 2' }}><div className="lb">TDEE</div><div className="vl cal" style={{ fontSize: '1.4em' }}>{tdee} cal</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ color: '#ff3b30' }}>Cutting</div>
        <MacroRow inputs={[{ label: 'Wk Loss', key: 'cwl', value: m.cwl, step: .1 }, { label: 'Fat g/lb', key: 'cfp', value: m.cfp, step: .1 }, { label: 'Pro g/lb', key: 'cpp', value: m.cpp, step: .1 }]} />
        <div style={{ fontSize: '.8em', fontWeight: 600, margin: '8px 0 4px' }}>Daily</div>
        <MacroGrid items={[{ label: 'Cal', value: cc, cls: 'cal' }, { label: 'Pro', value: cp + 'g', cls: 'pro' }, { label: 'Fat', value: cf + 'g', cls: 'fat' }, { label: 'Carb', value: ccb + 'g', cls: 'carb' }]} />
        <div style={{ fontSize: '.8em', fontWeight: 600, margin: '12px 0 4px' }}>Cycling</div>
        <MacroRow inputs={[{ label: 'Days', key: 'ccd', value: m.ccd }, { label: 'Cal%', key: 'ccp', value: m.ccp }, { label: 'Fat%', key: 'ccf', value: m.ccf }]} />
        <div style={{ fontSize: '.7em', color: 'var(--success)', fontWeight: 600, marginTop: 6 }}>Train</div>
        <MacroGrid items={[{ label: 'Cal', value: ctc, cls: 'cal' }, { label: 'Pro', value: cp + 'g', cls: 'pro' }, { label: 'Fat', value: ctf + 'g', cls: 'fat' }, { label: 'Carb', value: ctcb + 'g', cls: 'carb' }]} />
        <div style={{ fontSize: '.7em', color: 'var(--dim)', fontWeight: 600, marginTop: 6 }}>Rest</div>
        <MacroGrid items={[{ label: 'Cal', value: crc, cls: 'cal' }, { label: 'Pro', value: cp + 'g', cls: 'pro' }, { label: 'Fat', value: crf + 'g', cls: 'fat' }, { label: 'Carb', value: crcb + 'g', cls: 'carb' }]} />
      </div>

      <div className="card">
        <div className="card-title" style={{ color: '#34c759' }}>Bulking</div>
        <MacroRow inputs={[{ label: 'Mo Gain', key: 'bmg', value: m.bmg, step: .5 }, { label: 'Fat%', key: 'bfp', value: m.bfp }, { label: 'Pro g/lb', key: 'bpp', value: m.bpp, step: .1 }]} />
        <div style={{ fontSize: '.8em', fontWeight: 600, margin: '8px 0 4px' }}>Daily</div>
        <MacroGrid items={[{ label: 'Cal', value: bc, cls: 'cal' }, { label: 'Pro', value: bp + 'g', cls: 'pro' }, { label: 'Fat', value: bf2 + 'g', cls: 'fat' }, { label: 'Carb', value: bcb + 'g', cls: 'carb' }]} />
        <div style={{ fontSize: '.8em', fontWeight: 600, margin: '12px 0 4px' }}>Cycling</div>
        <MacroRow inputs={[{ label: 'Days', key: 'bcd', value: m.bcd }, { label: 'Cal%', key: 'bcp', value: m.bcp }, { label: 'Fat%', key: 'bcf', value: m.bcf }]} />
        <div style={{ fontSize: '.7em', color: 'var(--success)', fontWeight: 600, marginTop: 6 }}>Train</div>
        <MacroGrid items={[{ label: 'Cal', value: btc, cls: 'cal' }, { label: 'Pro', value: bp + 'g', cls: 'pro' }, { label: 'Fat', value: btf + 'g', cls: 'fat' }, { label: 'Carb', value: btcb + 'g', cls: 'carb' }]} />
        <div style={{ fontSize: '.7em', color: 'var(--dim)', fontWeight: 600, marginTop: 6 }}>Rest</div>
        <MacroGrid items={[{ label: 'Cal', value: brc, cls: 'cal' }, { label: 'Pro', value: bp + 'g', cls: 'pro' }, { label: 'Fat', value: brf + 'g', cls: 'fat' }, { label: 'Carb', value: brcb + 'g', cls: 'carb' }]} />
      </div>
    </div>
  );
}
