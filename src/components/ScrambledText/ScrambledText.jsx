import React, { useEffect, useMemo, useRef } from 'react';
import './ScrambledText.css';

function ScrambledText({
  as: Tag = 'div',
  radius = 100,
  duration = 1.2,
  speed = 0.5,
  scrambleChars = '.:',
  className = '',
  style = {},
  children,
}) {
  const rootRef = useRef(null);
  const timersRef = useRef(new Map());
  const text = String(children ?? '');

  const characters = useMemo(() => Array.from(text), [text]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const chars = Array.from(root.querySelectorAll('.scrambled-char'));
    const charsPool = Array.from(scrambleChars || '.:');
    const interval = Math.max(24, speed * 100);

    const clearTimer = (char) => {
      const timer = timersRef.current.get(char);
      if (timer) window.clearTimeout(timer);
      timersRef.current.delete(char);
    };

    const handleMove = (event) => {
      chars.forEach((char) => {
        const original = char.dataset.content || '';
        if (!original.trim()) return;

        const { left, top, width, height } = char.getBoundingClientRect();
        const dx = event.clientX - (left + width / 2);
        const dy = event.clientY - (top + height / 2);
        const distance = Math.hypot(dx, dy);

        if (distance >= radius) return;

        clearTimer(char);
        char.textContent = charsPool[Math.floor(Math.random() * charsPool.length)] || original;
        char.classList.add('is-scrambling');

        const delay = Math.max(45, duration * 1000 * (1 - distance / radius) + interval);
        const timer = window.setTimeout(() => {
          char.textContent = original;
          char.classList.remove('is-scrambling');
          timersRef.current.delete(char);
        }, delay);

        timersRef.current.set(char, timer);
      });
    };

    root.addEventListener('pointermove', handleMove);

    return () => {
      root.removeEventListener('pointermove', handleMove);
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    };
  }, [duration, radius, scrambleChars, speed]);

  return (
    <Tag ref={rootRef} className={`scrambled-text ${className}`} style={style}>
      {characters.map((char, index) => (
        <span
          className="scrambled-char"
          data-content={char}
          key={`${char}-${index}`}
        >
          <span className="scrambled-char-text">{char === ' ' ? '\u00a0' : char}</span>
        </span>
      ))}
    </Tag>
  );
}

export default ScrambledText;
