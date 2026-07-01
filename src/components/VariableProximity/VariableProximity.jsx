import React, { forwardRef, useEffect, useMemo, useRef } from 'react';
import './VariableProximity.css';

function useAnimationFrame(callback) {
  useEffect(() => {
    let frameId;

    const loop = () => {
      callback();
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [callback]);
}

function useMousePositionRef(containerRef) {
  const positionRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const updatePosition = (x, y) => {
      if (!containerRef?.current) {
        positionRef.current = { x, y };
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      positionRef.current = { x: x - rect.left, y: y - rect.top };
    };

    const handleMouseMove = (event) => updatePosition(event.clientX, event.clientY);
    const handleTouchMove = (event) => {
      const touch = event.touches[0];
      if (touch) updatePosition(touch.clientX, touch.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [containerRef]);

  return positionRef;
}

const VariableProximity = forwardRef(
  (
    {
      label,
      fromFontVariationSettings,
      toFontVariationSettings,
      containerRef,
      radius = 80,
      falloff = 'linear',
      className = '',
      style,
      ...restProps
    },
    ref
  ) => {
    const letterRefs = useRef([]);
    const mousePositionRef = useMousePositionRef(containerRef);
    const lastPositionRef = useRef({ x: null, y: null });

    const parsedSettings = useMemo(() => {
      const parseSettings = (settingsString) =>
        new Map(
          settingsString
            .split(',')
            .map((setting) => setting.trim())
            .map((setting) => {
              const [name, value] = setting.split(' ');
              return [name.replace(/['"]/g, ''), Number.parseFloat(value)];
            })
        );

      const fromSettings = parseSettings(fromFontVariationSettings);
      const toSettings = parseSettings(toFontVariationSettings);

      return Array.from(fromSettings.entries()).map(([axis, fromValue]) => ({
        axis,
        fromValue,
        toValue: toSettings.get(axis) ?? fromValue,
      }));
    }, [fromFontVariationSettings, toFontVariationSettings]);

    useAnimationFrame(() => {
      if (!containerRef?.current) return;

      const { x, y } = mousePositionRef.current;
      if (lastPositionRef.current.x === x && lastPositionRef.current.y === y) return;
      lastPositionRef.current = { x, y };

      const containerRect = containerRef.current.getBoundingClientRect();

      letterRefs.current.forEach((letterRef) => {
        if (!letterRef) return;

        const rect = letterRef.getBoundingClientRect();
        const letterCenterX = rect.left + rect.width / 2 - containerRect.left;
        const letterCenterY = rect.top + rect.height / 2 - containerRect.top;
        const distance = Math.hypot(x - letterCenterX, y - letterCenterY);

        if (distance >= radius) {
          letterRef.style.fontVariationSettings = fromFontVariationSettings;
          return;
        }

        const normalizedDistance = Math.min(Math.max(1 - distance / radius, 0), 1);
        const falloffValue =
          falloff === 'exponential'
            ? normalizedDistance ** 2
            : falloff === 'gaussian'
              ? Math.exp(-((distance / (radius / 2)) ** 2) / 2)
              : normalizedDistance;

        letterRef.style.fontVariationSettings = parsedSettings
          .map(({ axis, fromValue, toValue }) => {
            const value = fromValue + (toValue - fromValue) * falloffValue;
            return `'${axis}' ${value}`;
          })
          .join(', ');
      });
    });

    let letterIndex = 0;
    const words = label.split(' ');

    return (
      <span
        ref={ref}
        className={`${className} variable-proximity`}
        style={{ display: 'inline', ...style }}
        {...restProps}
      >
        {words.map((word, wordIndex) => (
          <span className="variable-word" key={`${word}-${wordIndex}`}>
            {word.split('').map((letter) => {
              const currentLetterIndex = letterIndex;
              letterIndex += 1;

              return (
                <span
                  aria-hidden="true"
                  className="variable-letter"
                  key={`${letter}-${currentLetterIndex}`}
                  ref={(element) => {
                    letterRefs.current[currentLetterIndex] = element;
                  }}
                  style={{ fontVariationSettings: fromFontVariationSettings }}
                >
                  {letter}
                </span>
              );
            })}
            {wordIndex < words.length - 1 && <span className="variable-space">&nbsp;</span>}
          </span>
        ))}
        <span className="sr-only">{label}</span>
      </span>
    );
  }
);

VariableProximity.displayName = 'VariableProximity';

export default VariableProximity;
