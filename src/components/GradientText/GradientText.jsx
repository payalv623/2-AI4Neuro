import React from 'react';
import './GradientText.css';

function GradientText({
  children,
  className = '',
  colors = ['#064f8f', '#0f8ea7', '#64f579'],
  animationSpeed = 8,
  showBorder = false,
  direction = 'horizontal',
  pauseOnHover = false,
  yoyo = true,
}) {
  const gradientAngle =
    direction === 'horizontal' ? 'to right' : direction === 'vertical' ? 'to bottom' : 'to bottom right';
  const gradientColors = [...colors, colors[0]].join(', ');

  const style = {
    '--gradient-text-colors': `linear-gradient(${gradientAngle}, ${gradientColors})`,
    '--gradient-text-speed': `${animationSpeed}s`,
    '--gradient-text-direction': yoyo ? 'alternate' : 'normal',
  };

  return (
    <span
      className={`animated-gradient-text ${showBorder ? 'with-border' : ''} ${pauseOnHover ? 'pause-on-hover' : ''} ${className}`}
      style={style}
    >
      {showBorder && <span className="gradient-overlay" aria-hidden="true" />}
      <span className="text-content">{children}</span>
    </span>
  );
}

export default GradientText;
