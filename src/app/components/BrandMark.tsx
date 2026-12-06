/** The site mark: a bezier node on an ink tile. Pure SVG, ~400 bytes. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#18181b" />
      <path
        d="M8 22.5C11 22.5 12 9.5 16 9.5s5 13 8 13"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="9.5" r="2.6" fill="#5f93f8" stroke="#18181b" strokeWidth="1.4" />
      <circle cx="8" cy="22.5" r="1.7" fill="#fff" />
      <circle cx="24" cy="22.5" r="1.7" fill="#fff" />
    </svg>
  );
}
