export function PageHeader({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 px-8 pb-5 pt-7">
      <div className="min-w-0">
        <h1 className="type-h4 leading-tight tracking-[-0.015em] text-ink">{title}</h1>
        {sub && <p className="mt-1 type-body3 text-ink-3">{sub}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </header>
  );
}
