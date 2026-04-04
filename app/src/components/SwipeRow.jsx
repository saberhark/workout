import { useRef, useState } from 'react';

export default function SwipeRow({ children, onDelete, enabled = true }) {
  const startX = useRef(0);
  const currentX = useRef(0);
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);

  if (!enabled) return children;

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    currentX.current = startX.current;
    setSwiping(true);
  };

  const onTouchMove = (e) => {
    if (!swiping) return;
    currentX.current = e.touches[0].clientX;
    const diff = startX.current - currentX.current;
    if (diff > 0) setOffset(Math.min(diff, 80));
    else setOffset(0);
  };

  const onTouchEnd = () => {
    setSwiping(false);
    if (offset > 60) setOffset(80);
    else setOffset(0);
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      {offset > 0 && (
        <button onClick={() => { setOffset(0); onDelete(); }}
          style={{
            position: 'absolute', right: 0, top: 0, bottom: 0, width: 80,
            background: 'var(--fail)', color: '#fff', border: 'none',
            fontSize: '.75em', fontWeight: 700, cursor: 'pointer', zIndex: 1
          }}>
          Delete
        </button>
      )}
      <div
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
        style={{ transform: `translateX(-${offset}px)`, transition: swiping ? 'none' : 'transform .2s ease', position: 'relative', zIndex: 2, background: 'var(--bg)' }}>
        {children}
      </div>
    </div>
  );
}
