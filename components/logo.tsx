export function Logo({ dark }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="grid size-7 place-items-center rounded-lg bg-gradient-primary shadow-button" aria-hidden>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="3" width="3" height="10" rx="1.5" fill="white" />
          <rect x="6.5" y="3" width="3" height="6.5" rx="1.5" fill="white" fillOpacity=".85" />
          <rect x="11" y="3" width="3" height="4" rx="1.5" fill="white" fillOpacity=".7" />
        </svg>
      </span>
      <span className={`type-subtitle1 tracking-[-0.01em] ${dark ? "text-white" : "text-navy"}`}>
        Teamboard<span className={dark ? "text-white/45" : "text-ink-4"}> · CompUp</span>
      </span>
    </span>
  );
}
