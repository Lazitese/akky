import React from 'react';

interface ProsperityHeroBackdropProps {
  patternId?: string;
}

/**
 * Shared Prosperity Royal Cobalt stationery chrome for hero cards across DMS
 * and all sidebar modules: top sky/gold accent bar + right-anchored damask,
 * Cerulean sweeping wave, and Gold/Amber/Sky flame curves.
 */
export const ProsperityHeroBackdrop: React.FC<ProsperityHeroBackdropProps> = ({
  patternId = 'hero-prosperity-damask',
}) => {
  return (
    <>
      {/* Top Architectural Prosperity Accent Line */}
      <div aria-hidden="true" className="flex h-[3px] w-full">
        <div className="flex-[3] bg-[#0284C7]" />
        <div className="flex-[2] bg-[#38BDF8]" />
        <div className="flex-1 bg-[#FACC15]" />
        <div className="w-12 bg-[#F59E0B]" />
      </div>

      {/* Right-Anchored Prosperity Damask & Rising Flame Artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-36 opacity-35 sm:w-[380px] sm:opacity-100 lg:w-[460px] select-none overflow-hidden"
      >
        <svg viewBox="0 0 460 220" preserveAspectRatio="xMaxYMid slice" className="size-full">
          <defs>
            <pattern
              id={patternId}
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g fill="#FFFFFF" fillOpacity="0.065" transform="translate(20 20)">
                <path d="M0 -9 C2.5 -5 2.5 -1 0 2.5 C-2.5 -1 -2.5 -5 0 -9Z" />
                <path d="M-7 -3 C-2.5 -3 0 -1 0 3.5 C-4 2.5 -7 0 -7 -3Z" />
                <path d="M7 -3 C2.5 -3 0 -1 0 3.5 C4 2.5 7 0 7 -3Z" />
              </g>
            </pattern>
          </defs>

          <path
            d="M150 0 H460 V220 H44 C112 158 156 86 150 0 Z"
            fill="#172E6E"
            fillOpacity="0.72"
          />
          <path
            d="M188 0 H460 V220 H98 C164 158 200 86 188 0 Z"
            fill={`url(#${patternId})`}
          />
          <path
            d="M275 0 H460 V220 H205 C255 154 282 82 275 0 Z"
            fill="#0284C7"
            fillOpacity="0.28"
          />

          <path d="M460 220 H364 C389 144 416 74 460 10 Z" fill="#FACC15" />
          <path d="M460 220 H398 C417 154 436 96 460 46 Z" fill="#F59E0B" />
          <path
            d="M460 220 H424 C436 168 448 122 460 82 Z"
            fill="#EA580C"
            fillOpacity="0.9"
          />
          <path
            d="M376 220 H326 C339 166 358 118 386 76 C373 126 372 172 376 220 Z"
            fill="#38BDF8"
          />
          <path
            d="M364 220 H338 C346 182 357 146 372 114 C364 150 363 186 364 220 Z"
            fill="#0284C7"
          />
        </svg>
      </div>
    </>
  );
};
