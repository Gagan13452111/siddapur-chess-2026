interface IconProps {
  className?: string;
}

/**
 * Solid dark-green Staunton Chess Knight mark for the Navbar & Footer brand emblem.
 */
export function KnightCrest({ className = 'w-7 h-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 27.5l2.2-7.8-4.8 1.9L6.5 18.2l5.8-6.8 2.8-4.4 2.1 2.5c4.6.6 8.3 4.3 8.3 9.2 0 3.2-1.1 6-2.9 8.8H11Z"
        fill="currentColor"
      />
      <circle cx="15.2" cy="13.8" r="1.2" fill="#FAF5EA" />
      <rect x="8.5" y="28.3" width="17.5" height="2.6" rx="1.2" fill="currentColor" />
      <rect x="6.5" y="31.5" width="21.5" height="2.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Graceful antique-gold laurel wreath SVG flanking the deep forest-green hero ribbon.
 * Set `flip` to true for the right-side mirror wreath.
 */
export function LaurelWreath({
  className = 'w-10 h-16',
  flip = false,
}: IconProps & { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 54 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
      aria-hidden="true"
    >
      {/* Main curved stem */}
      <path
        d="M36 90C18 75 11 54 14 33C16 20 22 10 31 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
      {/* Outer & inner leaves */}
      <path
        d="M31 85c-4-5-9-7-14-6 3 5 8 8 14 6ZM22 76c-5-4-10-5-15-3 3 5 9 7 15 3ZM17 65c-6-3-11-3-15 0 4 4 10 5 15 0ZM14 53c-6-2-10-1-13 3 5 3 10 2 13-3ZM13 40c-5-1-9 1-11 5 5 2 9 0 11-5ZM16 28c-4-1-8 2-9 6 5 1 8-1 9-6ZM22 16c-4 0-7 3-7 7 4 1 7-2 7-7Z"
        fill="currentColor"
        fillOpacity="0.92"
      />
      <path
        d="M32 81c-1-6 1-11 5-14 2 5 0 11-5 14ZM24 72c-2-6-1-11 3-15 3 5 2 11-3 15ZM18 61c-2-6-1-11 3-15 3 5 2 11-3 15ZM16 48c-1-6 0-11 4-14 3 5 1 11-4 14ZM18 35c0-6 2-10 6-12 2 5 0 10-6 12ZM24 23c1-5 4-9 8-10 1 5-2 9-8 10Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
    </svg>
  );
}

/**
 * Custom Staunton King / Crown piece icon for 1st Place (Gold).
 */
export function KingPieceIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 3.5v4.5M13.75 5.75h4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 14.5C10.5 11.4 12.9 9 16 9s5.5 2.4 5.5 5.5c0 1.7-.7 3.2-1.8 4.2L21.4 23H10.6l1.7-4.3c-1.1-1-1.8-2.5-1.8-4.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 23h13l1.2 3H8.3l1.2-3Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M7 28.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom Staunton Queen coronet piece icon for 2nd Place (Silver).
 */
export function QueenPieceIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="10" r="1.4" fill="currentColor" />
      <circle cx="16" cy="6.8" r="1.5" fill="currentColor" />
      <circle cx="24" cy="10" r="1.4" fill="currentColor" />
      <path
        d="M8.7 11.3L12.5 16l3.5-7.4 3.5 7.4 3.8-4.7-2.2 11.2H10.9L8.7 11.3Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 22.5h13l1.2 3.3H8.3l1.2-3.3Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M7 28.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom minimalist Staunton Knight piece icon for 3rd Place (Bronze).
 */
export function KnightPieceIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 23l1.6-6.2-3.9 1.6L7.2 15.8l4.9-5.8 2.6-3.7 1.6 2.1c3.8.5 6.8 3.6 6.8 7.6 0 2.5-.9 4.8-2.4 7H11Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="14.5" cy="12.2" r="1.15" fill="currentColor" />
      <path
        d="M9.5 23h13l1.2 3H8.3l1.2-3Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M7 28.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Minimalist Rook icon matching the gold feature badge strip.
 */
export function RookPieceIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M9 6h3v3h2.5V6h3v3H20V6h3v6l-2.2 2 .8 10H10.4l.8-10L9 12V6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 26.5h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 24h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Small inline chess pawn/king glyph for the Hero metadata bar.
 */
export function PawnPieceIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="6.2" r="3" fill="currentColor" />
      <path
        d="M8.5 11.2h7l-.9 1.6 1.9 5.5H7.5l1.9-5.5-.9-1.6Z"
        fill="currentColor"
      />
      <rect x="6" y="19.2" width="12" height="2.2" rx="1.1" fill="currentColor" />
    </svg>
  );
}

/**
 * Antique-gold hairline rule divider with symmetrical diamond centerpiece.
 */
export function LaurelDivider({ className = '' }: IconProps) {
  return (
    <div
      className={`mx-auto flex max-w-4xl items-center justify-center gap-3 px-6 ${className}`}
      aria-hidden="true"
    >
      <span className="flank-rule-left h-px flex-1" />
      <svg
        viewBox="0 0 64 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-14 shrink-0 text-gold-600"
      >
        <path
          d="M22 10C18 10 14.5 7.5 12 4.5M22 10C18 10 14.5 12.5 12 15.5M14 10H6"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M42 10C46 10 49.5 7.5 52 4.5M42 10C46 10 49.5 12.5 52 15.5M50 10H58"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />
        <path
          d="M32 3L38.5 10L32 17L25.5 10L32 3Z"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="10" r="1.4" fill="currentColor" />
      </svg>
      <span className="flank-rule-right h-px flex-1" />
    </div>
  );
}
