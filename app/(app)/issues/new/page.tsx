import { IssueForm } from "@/components/issue-form";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { lookups } from "@/lib/queries";

export const metadata = { title: "New ticket" };

export default async function NewIssuePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [me, l, sp] = await Promise.all([requireUser(), lookups(), searchParams]);
  return (
    <div className="mx-auto max-w-[1100px] pb-16">
      <PageHeader title="New ticket" sub="Who’s on it, where it’s deployed, who it’s for and when it’s due." />
      <div className="px-8"><IssueForm lookups={l} meId={me.id} defaults={sp} /></div>
    </div>
  );
}
