import { useRef, useState } from 'react';

export default function SwipeRow({ children, onDelete, enabled = true }) {
  const startX = useRef(0);
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);

  if (!enabled) return children;

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    setSwiping(true);
  };

  const onTouchMove = (e) => {
    if (!swiping) return;
    const diff = startX.current - e.touches[0].clientX;
    if (diff > 0) setOffset(Math.min(diff, 100));
    else setOffset(0);
  };

  const onTouchEnd = () => {
    setSwiping(false);
    if (offset > 50) {
      if (confirm('Delete this set?')) {
        setOffset(0);
        onDelete();
      } else {
        setOffset(0);
      }
    } else {
      setOffset(0);
    }
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      {offset > 0 && (
        <div style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: 80,
          background: 'var(--fail)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '.75em', fontWeight: 700, zIndex: 1
        }}>
          Delete
        </div>
      )}
      <div
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
        style={{ transform: `translateX(-${offset}px)`, transition: swiping ? 'none' : 'transform .2s ease', position: 'relative', zIndex: 2, background: 'var(--bg)' }}>
        {children}
      </div>
    </div>
  );
}
