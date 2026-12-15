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

  const item = (active: boolean) =>
    cx(
      "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-semibold transition-colors duration-150",
      active ? "bg-white/[0.10] text-white" : "text-white/65 hover:bg-white/[0.06] hover:text-white",
    );

  return (
    <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col bg-[linear-gradient(180deg,#1A2A4E_0%,#172441_100%)] text-white">
      <div className="px-4 pb-4 pt-4"><Logo dark /></div>

      <div className="space-y-2 px-3">
        <Link href="/issues/new" className="btn-accent w-full justify-between">
          <span className="inline-flex items-center gap-1.5"><Plus size={16} strokeWidth={2.5} /> New ticket</span>
          <kbd className="rounded bg-white/20 px-1.5 text-[11px] font-semibold">C</kbd>
        </Link>
        <form action="/issues" className="relative">
          <Search size={15} strokeWidth={2} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            id="global-search"
            name="q"
            placeholder="Search or CMP-12"
            className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.06] pl-8 pr-8 text-[13px] text-white outline-none transition-[border-color,background-color] duration-150 placeholder:text-white/40 hover:border-white/20 focus:border-signal focus:bg-white/[0.10]"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-white/15 px-1.5 text-[11px] font-semibold text-white/50">/</kbd>
        </form>
      </div>

      <nav className="mt-5 space-y-0.5 px-3" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          const badge = href === "/" ? counts.mine : href === "/standup" && counts.standupMissing ? "•" : null;
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={item(active)}>
              {active && <span className="absolute -left-3 top-1.5 h-6 w-[3px] rounded-r-full bg-signal" aria-hidden />}
              <Icon size={17} strokeWidth={active ? 2.25 : 1.75} className={active ? "text-signal-light" : "text-white/50 group-hover:text-white/80"} />
              <span className="flex-1">{label}</span>
              {badge ? (
                badge === "•" ? (
                  <span className="size-2 rounded-full bg-orange" title="You haven’t posted today" />
                ) : (
                  <span className={cx("min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold tabular-nums",
                    active ? "bg-signal text-white" : "bg-white/[0.12] text-white/80")}>{badge}</span>
                )
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 px-3">
        <p className="px-2.5 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white/40">Projects</p>
        <div className="space-y-0.5">
          {projects.map((p) => {
            const active = path.startsWith("/board") && activeProject === p.key;
            return (
              <Link key={p.key} href={`/board?project=${p.key}`} className={cx(item(active), "h-8 text-[13px]")}>
                <span className="grid h-5 min-w-9 place-items-center rounded-md bg-signal/20 px-1 text-[10px] font-bold tracking-wide text-signal-pale">{p.key}</span>
                <span className="truncate">{p.name}</span>
              </Link>
            );
          })}
        </div>
        {counts.blocked > 0 && (
          <Link href="/issues?status=blocked" className="mt-4 flex items-center gap-2 rounded-lg bg-bad/[0.18] px-2.5 py-2 text-[13px] font-bold text-[#ED7A89] transition-colors duration-150 hover:bg-bad/25">
            <span className="size-2 rounded-full bg-bad" /> {counts.blocked} blocked {counts.blocked === 1 ? "ticket" : "tickets"}
          </Link>
        )}
      </div>

      <div className="mt-auto border-t border-white/10 p-3">
        <Link href="/settings" aria-current={path.startsWith("/settings") ? "page" : undefined} className={item(path.startsWith("/settings"))}>
          <Settings size={17} strokeWidth={1.75} className={path.startsWith("/settings") ? "text-signal-light" : "text-white/50"} /> Settings
        </Link>
        <div className="mt-2 flex items-center gap-2.5 px-2.5">
          <Avatar name={me.name} size={30} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-bold text-white">{me.name}</p>
            <p className="truncate text-[12px] text-white/50">{me.title || me.email}</p>
          </div>
          <form action={logout}>
            <button className="grid size-8 place-items-center rounded-lg text-white/50 transition-colors duration-150 hover:bg-white/[0.08] hover:text-white" title="Sign out" aria-label="Sign out">
              <LogOut size={16} strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
