import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import './RotatingText.css';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const RotatingText = forwardRef(
  (
    {
      texts,
      rotationInterval = 2000,
      staggerDuration = 0.025,
      staggerFrom = 'first',
      loop = true,
      auto = true,
      splitBy = 'characters',
      mainClassName,
      splitLevelClassName,
      elementLevelClassName,
      onNext,
      ...rest
    },
    ref
  ) => {
    const [currentTextIndex, setCurrentTextIndex] = useState(0);

    const currentText = texts[currentTextIndex] || '';

    const parts = useMemo(() => {
      if (splitBy === 'words') return currentText.split(' ');
      if (splitBy === 'lines') return currentText.split('\n');
      return Array.from(currentText);
    }, [currentText, splitBy]);

    const next = () => {
      setCurrentTextIndex((currentIndex) => {
        const nextIndex = currentIndex === texts.length - 1 ? (loop ? 0 : currentIndex) : currentIndex + 1;
        if (nextIndex !== currentIndex && onNext) onNext(nextIndex);
        return nextIndex;
      });
    };

    const previous = () => {
      setCurrentTextIndex((currentIndex) => {
        const previousIndex = currentIndex === 0 ? (loop ? texts.length - 1 : currentIndex) : currentIndex - 1;
        if (previousIndex !== currentIndex && onNext) onNext(previousIndex);
        return previousIndex;
      });
    };

    const jumpTo = (index) => {
      const validIndex = Math.max(0, Math.min(index, texts.length - 1));
      setCurrentTextIndex(validIndex);
      if (onNext) onNext(validIndex);
    };

    const reset = () => jumpTo(0);

    useImperativeHandle(ref, () => ({ next, previous, jumpTo, reset }));

    useEffect(() => {
      if (!auto) return undefined;
      const intervalId = window.setInterval(next, rotationInterval);
      return () => window.clearInterval(intervalId);
    });

    const getDelay = (index) => {
      if (staggerFrom === 'last') return (parts.length - 1 - index) * staggerDuration;
      if (staggerFrom === 'center') return Math.abs(Math.floor(parts.length / 2) - index) * staggerDuration;
      return index * staggerDuration;
    };

    return (
      <span className={cn('text-rotate', mainClassName)} {...rest}>
        <span className="text-rotate-sr-only">{currentText}</span>
        <span className={cn(splitBy === 'lines' ? 'text-rotate-lines' : 'text-rotate-word', splitLevelClassName)} aria-hidden="true">
          {parts.map((part, index) => (
            <span
              className={cn('text-rotate-element', elementLevelClassName)}
              key={`${currentTextIndex}-${part}-${index}`}
              style={{ animationDelay: `${getDelay(index)}s` }}
            >
              {part === ' ' ? <span className="text-rotate-space"> </span> : part}
            </span>
          ))}
        </span>
      </span>
    );
  }
);

RotatingText.displayName = 'RotatingText';

export default RotatingText;
