"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { House, KanbanSquare, ListTodo, MessagesSquare, Settings, Plus, LogOut, Search } from "lucide-react";
import { Avatar, cx } from "./ui";
import { Logo } from "./logo";
import { logout } from "@/app/actions";

type Props = {
  me: { name: string; email: string; title: string | null };
  projects: { key: string; name: string }[];
  counts: { mine: number; blocked: number; standupMissing: boolean };
};

const NAV = [
  { href: "/", label: "My work", icon: House, exact: true },
  { href: "/board", label: "Board", icon: KanbanSquare },
  { href: "/issues", label: "All tickets", icon: ListTodo },
  { href: "/standup", label: "Standup", icon: MessagesSquare },
];

export function Sidebar({ me, projects, counts }: Props) {
  const path = usePathname();
  const sp = useSearchParams();
  const router = useRouter();
  const activeProject = sp.get("project");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "c") { e.preventDefault(); router.push("/issues/new"); }
      if (e.key === "/") { e.preventDefault(); document.getElementById("global-search")?.focus(); }
      if (e.key === "b") router.push("/board");
      if (e.key === "s") router.push("/standup");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col border-r border-line-soft bg-paper">
      <div className="px-4 pb-3 pt-4"><Logo /></div>

      <div className="space-y-2 px-3">
        <Link href="/issues/new" className="btn-primary w-full justify-between">
          <span className="inline-flex items-center gap-1.5"><Plus size={16} strokeWidth={2.25} /> New ticket</span>
          <kbd className="rounded bg-white/20 px-1.5 text-[11px] font-semibold">C</kbd>
        </Link>
        <form action="/issues" className="relative">
          <Search size={15} strokeWidth={2} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-4" />
          <input id="global-search" name="q" placeholder="Search or CMP-12" className="field h-9 pl-8 pr-8 text-[13px]" />
          <kbd className="kbd pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">/</kbd>
        </form>
      </div>

      <nav className="mt-4 space-y-0.5 px-3" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          const badge =
            href === "/" ? counts.mine : href === "/standup" && counts.standupMissing ? "•" : null;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-semibold transition-colors duration-150",
                active ? "bg-signal-soft text-signal-dark" : "text-ink-2 hover:bg-hover hover:text-ink",
              )}
            >
              <Icon size={17} strokeWidth={active ? 2.25 : 1.75} className={active ? "" : "text-ink-3 group-hover:text-ink-2"} />
              <span className="flex-1">{label}</span>
              {badge ? (
                <span className={cx("min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold tabular-nums",
                  badge === "•" ? "text-orange text-[18px] leading-none" : active ? "bg-signal text-white" : "bg-hover text-ink-3")}>
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 px-3">
        <p className="eyebrow px-2.5 pb-1.5">Projects</p>
        <div className="space-y-0.5">
          {projects.map((p) => {
            const active = path.startsWith("/board") && activeProject === p.key;
            return (
              <Link key={p.key} href={`/board?project=${p.key}`}
                className={cx("flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold transition-colors duration-150",
                  active ? "bg-hover text-ink" : "text-ink-2 hover:bg-hover")}>
                <span className="grid h-5 min-w-8 place-items-center rounded bg-navy px-1 text-[10px] font-bold tracking-wide text-white">{p.key}</span>
                <span className="truncate">{p.name}</span>
              </Link>
            );
          })}
        </div>
        {counts.blocked > 0 && (
          <Link href="/issues?status=blocked" className="mt-4 flex items-center gap-2 rounded-lg bg-bad-soft px-2.5 py-2 text-[13px] font-semibold text-bad">
            <span className="size-2 rounded-full bg-bad" /> {counts.blocked} blocked {counts.blocked === 1 ? "ticket" : "tickets"}
          </Link>
        )}
      </div>

      <div className="mt-auto border-t border-line-soft p-3">
        <Link href="/settings" className={cx("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-semibold",
          path.startsWith("/settings") ? "bg-signal-soft text-signal-dark" : "text-ink-2 hover:bg-hover")}>
          <Settings size={17} strokeWidth={1.75} /> Settings
        </Link>
        <div className="mt-2 flex items-center gap-2.5 px-2.5">
          <Avatar name={me.name} size={30} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-semibold text-ink">{me.name}</p>
            <p className="truncate text-[12px] text-ink-3">{me.title || me.email}</p>
          </div>
          <form action={logout}>
            <button className="grid size-8 place-items-center rounded-lg text-ink-3 hover:bg-hover hover:text-ink" title="Sign out" aria-label="Sign out">
              <LogOut size={16} strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
