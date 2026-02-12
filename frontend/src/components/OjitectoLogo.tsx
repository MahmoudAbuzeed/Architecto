interface OjitectoLogoProps {
  className?: string;
  size?: number;
}

/**
 * Architecto logo: one eye with funny sunglasses. 👀 con estilo.
 */
export function OjitectoLogo({ className, size = 32 }: OjitectoLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 40"
      width={size}
      height={size * (40 / 64)}
      className={className}
      aria-hidden
    >
      {/* Eye: sclera (white) */}
      <ellipse cx="32" cy="22" rx="20" ry="12" fill="#fef9e7" stroke="#e8d5a3" strokeWidth="1.5" />
      {/* Pupil */}
      <ellipse cx="32" cy="22" rx="6" ry="7" fill="#1a1a2e" />
      {/* Eye highlight (sparkle) */}
      <ellipse cx="35" cy="19" rx="2" ry="2.5" fill="white" opacity="0.9" />
      {/* Funny sunglasses: left lens */}
      <ellipse cx="22" cy="20" rx="12" ry="10" fill="none" stroke="#2d2d2d" strokeWidth="3" transform="rotate(-8 22 20)" />
      <ellipse cx="22" cy="20" rx="9" ry="7" fill="#1a1a2e" opacity="0.85" transform="rotate(-8 22 20)" />
      {/* Right lens */}
      <ellipse cx="42" cy="20" rx="12" ry="10" fill="none" stroke="#2d2d2d" strokeWidth="3" transform="rotate(8 42 20)" />
      <ellipse cx="42" cy="20" rx="9" ry="7" fill="#1a1a2e" opacity="0.85" transform="rotate(8 42 20)" />
      {/* Bridge - crooked for funny */}
      <path d="M 28 16 Q 32 14 36 16" fill="none" stroke="#c2410c" strokeWidth="2.5" strokeLinecap="round" />
      {/* Left arm (tiny) */}
      <path d="M 12 20 L 6 20" fill="none" stroke="#2d2d2d" strokeWidth="2" strokeLinecap="round" />
      {/* Right arm */}
      <path d="M 52 20 L 58 20" fill="none" stroke="#2d2d2d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
