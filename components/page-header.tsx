export function PageHeader({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 px-8 pb-6 pt-10">
      <div className="min-w-0">
        <h1 className="display text-[44px] text-ink">{title}</h1>
        {sub && <p className="mt-2 text-[14px] text-ink-3">{sub}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </header>
  );
}
