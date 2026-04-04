import { useState, useEffect } from 'react';
import { useStore } from './hooks/useStore';
import { useTimer } from './hooks/useTimer';
import { TPL } from './data/templates';
import { fmtSec } from './data/utils';
import Home from './components/Home';
import Workout from './components/Workout';
import History from './components/History';
import WeeklyTM from './components/WeeklyTM';
import Settings from './components/Settings';
import Macro from './components/Macro';
import PlateModal from './components/PlateModal';
import './index.css';

const TABS = [
  { key: 'home', label: 'Home', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg> },
  { key: 'workout', label: 'Workout', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 4v16M18 4v16M6 12h12M2 8h4M18 8h4M2 16h4M18 16h4"/></svg> },
  { key: 'history', label: 'History', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  { key: 'tm', label: 'TM', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> },
  { key: 'settings', label: 'Settings', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg> },
  { key: 'macro', label: 'Macro', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
];

export default function App() {
  const { state, setState } = useStore();
  const timer = useTimer();
  const [tab, setTab] = useState('home');
  const [plateWeight, setPlateWeight] = useState(null);
  const [openActive, setOpenActive] = useState(0);

  const aw = state.activeWorkout;
  const awTpl = aw ? TPL[aw.templateId] : null;
  const showFloating = aw && !(tab === 'workout' && openActive);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!aw) return;
    const iv = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(iv);
  }, [!!aw]);
  const awElapsed = aw ? Math.floor((Date.now() - aw.startedAt) / 1000) : 0;

  const goToActiveWorkout = () => {
    setTab('workout');
    setOpenActive(prev => prev + 1);
  };

  const renderTab = () => {
    switch (tab) {
      case 'home': return <Home />;
      case 'workout': return <Workout state={state} setState={setState} timer={timer} onShowPlates={setPlateWeight} openActive={openActive} onLeaveActive={() => setOpenActive(0)} />;
      case 'history': return <History state={state} />;
      case 'tm': return <WeeklyTM state={state} setState={setState} />;
      case 'settings': return <Settings state={state} setState={setState} />;
      case 'macro': return <Macro state={state} setState={setState} />;
      default: return null;
    }
  };

  return (
    <>
      <div className="hdr">
        <h1>nSuns 5/3/1</h1>
        <div className="sub">Strength Training Tracker</div>
      </div>

      <div className="tc active" style={{ display: 'block', paddingBottom: showFloating ? 56 : 0 }}>
        {renderTab()}
      </div>

      {showFloating && (
        <div className="aw-float" onClick={goToActiveWorkout}>
          <div className="aw-float-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16"><path d="M6 4v16M18 4v16M6 12h12M2 8h4M18 8h4M2 16h4M18 16h4"/></svg>
          </div>
          <div className="aw-float-info">
            <div className="aw-float-title">{awTpl?.label || 'Workout'}</div>
            <div className="aw-float-sub">In progress</div>
          </div>
          <div className="aw-float-time">{fmtSec(awElapsed)}</div>
        </div>
      )}

      <div className="tbar">
        {TABS.map(t => (
          <button key={t.key} className={`tbtn${tab === t.key ? ' active' : ''}`} onClick={() => { setTab(t.key); if (t.key !== 'workout') setOpenActive(0); }}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {plateWeight != null && <PlateModal weight={plateWeight} unit={state.unit} onClose={() => setPlateWeight(null)} />}
    </>
  );
}
