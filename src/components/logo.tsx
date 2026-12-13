/** A snowflake with one branch grown into a leaf: the harvest, kept cold. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="mark">
      <rect width="64" height="64" rx="17" fill="#0e382f" />
      <g stroke="#e9f6f1" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M32 32V12M32 32V52M32 32L14.7 22M32 32L14.7 42M32 32L49.3 42" />
        <path d="M26.5 15.5L32 20.5M26.5 48.5L32 43.5L37.5 48.5" strokeWidth="4" />
      </g>
      <path d="M32 32C33 20 41 13 54 14C54 27 46 34 32 32Z" fill="#9bd45f" />
      <path d="M32 32L45 22.500" stroke="#0e382f" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  );
}

/** Drawn letters, so the name looks the same on every device. */
export function Wordmark({ height = 20 }: { height?: number }) {
  return (
    <svg height={height} viewBox="0 0 223 40" aria-hidden="true" className="wordmark">
      <g fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M29.1 9.4A15 15 0 1 0 29.1 30.6" />
        <circle cx="55.5" cy="20" r="15" />
        <circle cx="97.5" cy="20" r="15" />
        <path d="M124.5 5V35H139" />
        <circle cx="162.5" cy="20" r="15" />
        <path d="M215.1 9.4A15 15 0 1 0 219.5 20H208" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo" role="img" aria-label="COOLOG">
      <Mark />
      <Wordmark />
    </span>
  );
}
