/** The HappyCSV mark: a 3×3 sheet with one selected cell. */
export function LogoMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="22" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M1 8.5h22M1 15.5h22M8.5 1v22M15.5 1v22" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8.5" y="8.5" width="7" height="7" fill="rgb(var(--c-accent))" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-[1.45rem] font-bold leading-none">HappyCSV</span>
    </span>
  );
}
