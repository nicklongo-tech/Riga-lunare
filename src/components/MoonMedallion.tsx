import { useEffect, useState } from 'react';
import { MOON_PHASES } from '../data/moonPhases';
import type { BorderLineStyle, MedallionRingStyle } from '../types/lunar';
import { getCachedMoonSprites, loadMoonSprites } from '../utils/moonSpriteExtractor';

interface MoonMedallionProps {
  phaseIndex: number;
  size?: number;
  ringStyle?: MedallionRingStyle;
  borderLineStyle?: BorderLineStyle;
  className?: string;
  label?: string;
  highlight?: boolean;
}

export function MoonMedallion({
  phaseIndex,
  size = 64,
  ringStyle = 'gold',
  borderLineStyle = 'solid',
  className = '',
  label,
  highlight = false,
}: MoonMedallionProps) {
  const safeIndex = ((phaseIndex % 8) + 8) % 8;
  const phase = MOON_PHASES[safeIndex];
  const [sprites, setSprites] = useState<string[] | null>(() => getCachedMoonSprites());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!sprites) {
      loadMoonSprites()
        .then((loaded) => {
          if (active) setSprites(loaded);
        })
        .catch(() => {
          if (active) setFailed(true);
        });
    }
    return () => {
      active = false;
    };
  }, [sprites]);

  const spriteSrc = sprites?.[safeIndex];

  const getRingStyle = (): React.CSSProperties => {
    const resolvedStyle = borderLineStyle === 'none' ? 'solid' : borderLineStyle;
    if (ringStyle === 'none') {
      return { border: 'none' };
    }
    if (ringStyle === 'gold') {
      return {
        borderColor: '#D4AF37',
        borderStyle: resolvedStyle,
        borderWidth: size >= 96 ? '2px' : '1.5px',
        boxShadow: highlight ? '0 0 0 3px color-mix(in srgb, #D4AF37 22%, transparent)' : undefined,
      };
    }
    if (ringStyle === 'accent') {
      return {
        borderColor: 'var(--accent-primary)',
        borderStyle: resolvedStyle,
        borderWidth: size >= 96 ? '2px' : '1.5px',
        boxShadow: highlight
          ? '0 0 0 3px color-mix(in srgb, var(--accent-primary) 22%, transparent)'
          : undefined,
      };
    }
    if (ringStyle === 'double') {
      return {
        borderColor: highlight ? 'var(--accent-primary)' : 'var(--border-hairline)',
        borderStyle: 'double',
        borderWidth: size >= 72 ? '4px' : '3px',
      };
    }
    // minimal
    return {
      borderColor: highlight ? 'var(--accent-primary)' : 'var(--border-hairline)',
      borderStyle: resolvedStyle,
      borderWidth: '1px',
    };
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: 'var(--bg-elevated)',
        ...getRingStyle(),
      }}
      aria-label={label || phase.defaultName}
    >
      {spriteSrc && !failed ? (
        <img
          src={spriteSrc}
          alt={label || phase.defaultName}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover block"
          draggable={false}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="w-3/4 h-3/4"
          style={{ color: 'var(--accent-primary)' }}
          aria-hidden="true"
        >
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <path
            d="M32 10 A22 22 0 1 1 32 54 A14 22 0 1 0 32 10 Z"
            fill="currentColor"
            fillOpacity="0.35"
          />
        </svg>
      )}
    </div>
  );
}
