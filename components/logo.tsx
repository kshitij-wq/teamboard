/* eslint-disable @next/next/no-img-element */
export function Logo({ dark }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/compup-logo.svg" alt="CompUp" width={30} height={30} className={`size-[30px] rounded-[7px] ${dark ? "" : "shadow-z1 ring-1 ring-line"}`} />
      <span className={`type-subtitle1 tracking-[-0.01em] ${dark ? "text-white" : "text-navy"}`}>
        CompUp<span className={dark ? "text-white/50" : "text-ink-4"}> Teamboard</span>
      </span>
    </span>
  );
}
