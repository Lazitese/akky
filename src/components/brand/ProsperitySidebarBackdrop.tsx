import React from 'react';

/**
 * Pure-white Prosperity Party branded backdrop inspired by official stationery:
 * clearly visible silver geometric crown damask + soft sweeping silver-gray ribbons
 * + vibrant yellow, amber-orange, and sky-blue rising flame curves along the edges.
 * Excludes the circular center logo per design requirements.
 */
export const ProsperitySidebarBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-white select-none"
    >
      {/* Layer 1: Repeating Geometric Prosperity Damask Pattern on White */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <pattern
            id="prosperity-damask-tile"
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            {/* Primary centered 3-petal motif */}
            <g fill="#94A3B8" fillOpacity="0.14" transform="translate(22 22)">
              <path d="M0 -11 C3 -6 3 -1 0 3 C-3 -1 -3 -6 0 -11Z" />
              <path d="M-8 -4 C-3 -4 0 -1 0 4 C-5 3 -8 0 -8 -4Z" />
              <path d="M8 -4 C3 -4 0 -1 0 4 C5 3 8 0 8 -4Z" />
              <path d="M-7 5 C-3 9 3 9 7 5 C4 10 -4 10 -7 5Z" />
            </g>
            {/* Offset staggered corner motifs */}
            <g fill="#94A3B8" fillOpacity="0.10" transform="translate(0 0)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M6 -3 C2 -3 0 0 0 3 C4 2 6 0 6 -3Z" />
            </g>
            <g fill="#94A3B8" fillOpacity="0.10" transform="translate(44 0)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M-6 -3 C-2 -3 0 0 0 3 C-4 2 -6 0 -6 -3Z" />
            </g>
            <g fill="#94A3B8" fillOpacity="0.10" transform="translate(0 44)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M6 -3 C2 -3 0 0 0 3 C4 2 6 0 6 -3Z" />
            </g>
            <g fill="#94A3B8" fillOpacity="0.10" transform="translate(44 44)">
              <path d="M0 -8 C2.5 -4 2.5 0 0 2.5 C-2.5 0 -2.5 -4 0 -8Z" />
              <path d="M-6 -3 C-2 -3 0 0 0 3 C-4 2 -6 0 -6 -3Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#prosperity-damask-tile)" />
      </svg>

      {/* Layer 2: Soft Pearl-Gray Sweeping Background Ribbons */}
      <svg
        viewBox="0 0 272 900"
        preserveAspectRatio="xMinYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M0 0 H68 C38 175 30 355 58 540 C74 665 66 790 36 900 H0 Z"
          fill="#E2E8F0"
          fillOpacity="0.72"
        />
        <path
          d="M272 365 C224 495 212 675 248 900 H272 Z"
          fill="#E2E8F0"
          fillOpacity="0.68"
        />
        <path
          d="M26 900 C30 725 48 585 82 465 C58 620 54 765 70 900 Z"
          fill="#CBD5E1"
          fillOpacity="0.5"
        />
        <path
          d="M230 900 C222 765 232 645 256 545 C242 665 242 785 254 900 Z"
          fill="#CBD5E1"
          fillOpacity="0.45"
        />
      </svg>

      {/* Layer 3: Upper-Left & Lower-Left Rising Brand Flame Blades */}
      <svg
        viewBox="0 0 42 300"
        preserveAspectRatio="none"
        className="absolute left-0 top-0 h-[300px] w-8"
      >
        {/* Outer Warm Saffron Blade */}
        <path
          d="M0 0 H20 C11 72 10 164 21 258 C11 205 5 135 0 74 Z"
          fill="#F59E0B"
        />
        {/* Luminous Sun-Gold Petal */}
        <path
          d="M0 0 H14 C6 68 6 150 15 226 C6 172 3 110 0 44 Z"
          fill="#FACC15"
        />
        {/* Inner Sky-Blue Counter-Wave */}
        <path
          d="M0 100 C11 142 15 194 10 256 C4 210 1 162 0 116 Z"
          fill="#0284C7"
        />
      </svg>

      <svg
        viewBox="0 0 48 340"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[340px] w-9"
      >
        {/* Tall Sky-Blue Ascending Flame */}
        <path
          d="M0 340 V112 C14 180 22 256 32 340 Z"
          fill="#0EA5E9"
        />
        {/* Deep Prosperity Blue Inner Slice */}
        <path
          d="M0 340 V192 C11 242 17 290 22 340 Z"
          fill="#0284C7"
        />
        {/* Sweeping Sun-Gold Edge Ribbon */}
        <path
          d="M0 340 V38 C8 142 13 240 16 340 Z"
          fill="#FACC15"
        />
        {/* Crisp Amber Edge Highlight */}
        <path
          d="M0 340 V132 C5 204 8 272 10 340 Z"
          fill="#F59E0B"
        />
      </svg>

      {/* Layer 4: Prominent Bottom-Right Rising Prosperity Curves */}
      <svg
        viewBox="0 0 112 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 right-0 h-[220px] w-24"
      >
        <path
          d="M112 220 H42 C58 152 80 86 112 14 Z"
          fill="#FACC15"
        />
        <path
          d="M112 220 H66 C78 162 92 108 112 58 Z"
          fill="#F97316"
        />
        <path
          d="M60 220 H22 C30 172 42 128 58 92 C52 138 54 178 60 220 Z"
          fill="#0284C7"
        />
      </svg>
    </div>
  );
};
