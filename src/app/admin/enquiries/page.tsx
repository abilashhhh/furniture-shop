import Link from "next/link";
import { Inbox, Mail, Phone } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { db } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";
import { EnquiryActions } from "./enquiry-actions";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: raw } = await searchParams;
  const status = raw === "RESOLVED" || raw === "NEW" ? raw : undefined;

  const [enquiries, groups] = await Promise.all([
    db.enquiry.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" } }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const counts = Object.fromEntries(groups.map((g) => [g.status, g._count]));
  const tabs = [
    { value: undefined, label: "All", count: (counts.NEW ?? 0) + (counts.RESOLVED ?? 0) },
    { value: "NEW", label: "New", count: counts.NEW ?? 0 },
    { value: "RESOLVED", label: "Resolved", count: counts.RESOLVED ?? 0 },
  ];

  return (
    <>
      <PageHeader title="Enquiries" description="Custom order requests and questions from the contact form." />

      <nav className="mb-4 flex gap-1">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.value ? `/admin/enquiries?status=${t.value}` : "/admin/enquiries"}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
              t.value === status ? "bg-ink text-cream" : "text-ink-soft hover:bg-ink/5",
            )}
          >
            {t.label}
            <span className={cn("text-xs tabular-nums", t.value === status ? "text-cream/70" : "text-muted")}>{t.count}</span>
          </Link>
        ))}
      </nav>

      {enquiries.length === 0 ? (
        <div className="card">
          <EmptyState icon={<Inbox className="size-5" />} title="No enquiries here" text="New messages from the contact page will show up here." />
        </div>
      ) : (
        <ul className="space-y-3">
          {enquiries.map((e) => (
            <li key={e.id} className={cn("card p-5 sm:p-6", e.status === "RESOLVED" && "bg-white/60")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{e.name}</p>
                    <StatusBadge status={e.status} />
                    <span className="rounded-full bg-wood/10 px-2 py-0.5 text-xs font-medium text-wood">{e.topic}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 hover:text-ink">
                      <Mail className="size-3.5" /> {e.email}
                    </a>
                    {e.phone && (
                      <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-ink">
                        <Phone className="size-3.5" /> {e.phone}
                      </a>
                    )}
                    <span>{formatDate(e.createdAt, true)}</span>
                  </div>
                </div>
                <EnquiryActions id={e.id} status={e.status} email={e.email} topic={e.topic} />
              </div>
              <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-line text-ink-soft">{e.message}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
