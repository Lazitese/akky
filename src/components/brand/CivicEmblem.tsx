import React from 'react';

interface CivicEmblemProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
} as const;

/**
 * Custom geometric architectural emblem for Akaki-Kality Civic OS.
 * Depicts an Aksumite chamfered crest housing three ascending governance pillars
 * (Subcity, Woreda, Grassroots) crowned by a solar star over a cerulean civic horizon.
 */
export const CivicEmblem: React.FC<CivicEmblemProps> = ({
  size = 'md',
  tone = 'light',
  className = '',
}) => {
  const outerRing = tone === 'dark' ? '#F59E0B' : '#D97706';
  const shieldFill = tone === 'dark' ? '#131C3A' : '#1E3A8A';
  const pillarPrimary = '#F8FAFC';
  const goldAccent = '#FBBF24';
  const horizonSky = '#38BDF8';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Akaki-Kality Civic Emblem"
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
    >
      {/* Chamfered Sovereign Octagonal Frame */}
      <path
        d="M12.5 3.5H27.5L36.5 12.5V27.5L27.5 36.5H12.5L3.5 27.5V12.5L12.5 3.5Z"
        fill={shieldFill}
        stroke={outerRing}
        strokeWidth="1.75"
      />
      {/* Subtle Inner Architectural Hairline */}
      <path
        d="M13.7 6.5H26.3L33.5 13.7V26.3L26.3 33.5H13.7L6.5 26.3V13.7L13.7 6.5Z"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="0.9"
      />
      {/* Cerulean Civic Horizon Curve */}
      <path
        d="M10.5 27.5C15.5 24.8 24.5 24.8 29.5 27.5"
        stroke={horizonSky}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Three Ascending Governance Pillars */}
      <rect x="13" y="19" width="3" height="7" rx="1" fill={pillarPrimary} fillOpacity="0.82" />
      <rect x="18.5" y="14.5" width="3" height="11.5" rx="1" fill={pillarPrimary} />
      <rect x="24" y="19" width="3" height="7" rx="1" fill={pillarPrimary} fillOpacity="0.82" />
      {/* Crown Star Diamond */}
      <path
        d="M20 8.5L22.1 11.2L20 13.9L17.9 11.2L20 8.5Z"
        fill={goldAccent}
      />
    </svg>
  );
};
