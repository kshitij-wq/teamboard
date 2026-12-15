/* eslint-disable @next/next/no-img-element */
export function Logo({ dark }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/compup-logo.svg" alt="CompUp" width={30} height={30} className="size-[30px] rounded-[7px] ring-1 ring-white/10" />
      <span className={`type-subtitle1 tracking-[-0.01em] text-white`}>
        CompUp<span className="text-white/45"> Teamboard</span>
      </span>
    </span>
  );
}
