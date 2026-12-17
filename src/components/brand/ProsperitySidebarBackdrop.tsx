import React from 'react';

/**
 * Pure-white Prosperity Party branded backdrop inspired by official stationery:
 * subtle repeating geometric crown damask + soft silver-gray sweeping ribbons
 * + crisp yellow, amber-orange, and sky-blue rising flame curves along the edges.
 * Excludes the circular center logo per design requirements.
 */
export const ProsperitySidebarBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-white select-none"
    >
      {/* Layer 1: Subtle Repeating Geometric Prosperity Damask Pattern on White */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <pattern
            id="prosperity-damask-tile"
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            {/* Primary centered 3-petal motif */}
            <g fill="#64748B" fillOpacity="0.055" transform="translate(22 22)">
              <path d="M0 -11 C3 -6 3 -1 0 3 C-3 -1 -3 -6 0 -11Z" />
              <path d="M-8 -4 C-3 -4 0 -1 0 4 C-5 3 -8 0 -8 -4Z" />
              <path d="M8 -4 C3 -4 0 -1 0 4 C5 3 8 0 8 -4Z" />
              <path d="M-7 5 C-3 9 3 9 7 5 C4 10 -4 10 -7 5Z" />
            </g>
            {/* Offset staggered motif in corners */}
            <g fill="#64748B" fillOpacity="0.04" transform="translate(0 0)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M6 -3 C2 -3 0 0 0 3 C4 2 6 0 6 -3Z" />
            </g>
            <g fill="#64748B" fillOpacity="0.04" transform="translate(44 0)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M-6 -3 C-2 -3 0 0 0 3 C-4 2 -6 0 -6 -3Z" />
            </g>
            <g fill="#64748B" fillOpacity="0.04" transform="translate(0 44)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M6 -3 C2 -3 0 0 0 3 C4 2 6 0 6 -3Z" />
            </g>
            <g fill="#64748B" fillOpacity="0.04" transform="translate(44 44)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M-6 -3 C-2 -3 0 0 0 3 C-4 2 -6 0 -6 -3Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#prosperity-damask-tile)" />
      </svg>

      {/* Layer 2: Soft Pearl-Gray Sweeping Background Ribbons */}
      <svg
        viewBox="0 0 268 900"
        preserveAspectRatio="xMinYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M0 0 H54 C30 165 24 345 48 525 C64 655 58 785 32 900 H0 Z"
          fill="#E2E8F0"
          fillOpacity="0.45"
        />
        <path
          d="M268 410 C228 530 218 690 250 900 H268 Z"
          fill="#E2E8F0"
          fillOpacity="0.42"
        />
        <path
          d="M24 900 C26 730 44 590 74 475 C52 625 48 765 62 900 Z"
          fill="#CBD5E1"
          fillOpacity="0.32"
        />
      </svg>

      {/* Layer 3: Upper-Left & Lower-Left Rising Brand Flame Blades */}
      <svg
        viewBox="0 0 36 280"
        preserveAspectRatio="none"
        className="absolute left-0 top-0 h-[280px] w-7"
      >
        {/* Outer Warm Saffron Blade */}
        <path
          d="M0 0 H15 C9 68 8 156 17 244 C9 194 4 128 0 70 Z"
          fill="#F59E0B"
        />
        {/* Luminous Sun-Gold Petal */}
        <path
          d="M0 0 H11 C5 64 5 142 13 215 C5 162 2 105 0 42 Z"
          fill="#FACC15"
        />
        {/* Inner Sky-Blue Counter-Wave */}
        <path
          d="M0 95 C9 135 12 182 8 242 C3 200 1 155 0 110 Z"
          fill="#0284C7"
        />
      </svg>

      <svg
        viewBox="0 0 40 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[320px] w-8"
      >
        {/* Tall Sky-Blue Ascending Flame */}
        <path
          d="M0 320 V110 C12 172 18 242 26 320 Z"
          fill="#0EA5E9"
          fillOpacity="0.92"
        />
        {/* Deep Prosperity Blue Inner Slice */}
        <path
          d="M0 320 V185 C9 230 14 275 18 320 Z"
          fill="#0284C7"
        />
        {/* Sweeping Sun-Gold Edge Ribbon */}
        <path
          d="M0 320 V40 C6 138 11 228 13 320 Z"
          fill="#FACC15"
        />
        {/* Crisp Amber Edge Highlight */}
        <path
          d="M0 320 V128 C4 195 7 258 8 320 Z"
          fill="#F59E0B"
        />
      </svg>

      {/* Layer 4: Subtle Bottom-Right Flourish Curves */}
      <svg
        viewBox="0 0 96 180"
        preserveAspectRatio="none"
        className="absolute bottom-0 right-0 h-[180px] w-16"
      >
        <path
          d="M96 180 H38 C52 126 70 72 96 16 Z"
          fill="#FACC15"
          fillOpacity="0.92"
        />
        <path
          d="M96 180 H56 C67 134 79 92 96 52 Z"
          fill="#F97316"
          fillOpacity="0.88"
        />
        <path
          d="M52 180 H20 C26 142 36 108 50 78 C46 116 48 148 52 180 Z"
          fill="#0284C7"
          fillOpacity="0.9"
        />
      </svg>
    </div>
  );
};
