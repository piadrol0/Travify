import Link from "next/link";
import { MdOpenInNew } from "react-icons/md";
import PageHeader from "@/components/admin/PageHeader";
import ListToolbar from "@/components/admin/ListToolbar";
import DataTable from "@/components/admin/DataTable";
import Notice from "@/components/admin/Notice";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MESSAGE_TOPIC_LABELS } from "@/lib/constants";
import { PAGE_SIZE, pageParam } from "@/lib/admin-query";
import { messageWhere } from "@/lib/admin-filters";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata = { title: "Messages" };

function excerpt(text, max = 90) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export default async function MessagesPage({ searchParams }) {
  await requireStaff("/admin/messages");
  const sp = await searchParams;
  const { where, q, state } = messageWhere(sp);
  const page = pageParam(sp.page);

  const [total, messages] = await prisma.$transaction([
    prisma.message.count({ where }),
    prisma.message.findMany({
      where,
      // Open messages first, newest first within each group.
      orderBy: [{ handledAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, email: true, topic: true, reference: true, body: true, handledAt: true, createdAt: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Messages sent from the contact page. Reply by email, then mark them as handled."
        crumbs={[{ href: "/admin", label: "Dashboard" }, { label: "Messages" }]}
      />
      <Notice notice={sp.notice} />
      <ListToolbar
        basePath="/admin/messages"
        search={q}
        searchPlaceholder="Name, email, reference or text"
        filters={[{ name: "state", label: "Status", value: state, options: [{ value: "open", label: "Open" }, { value: "handled", label: "Handled" }] }]}
      />
      <p className={styles.resultCount} role="status">
        {formatNumber(total)} message{total === 1 ? "" : "s"}
      </p>
      <DataTable
        caption="Messages"
        rows={messages}
        empty={q || state ? "No messages match these filters." : "No messages yet. Messages from the contact page appear here."}
        columns={[
          {
            key: "from",
            label: "From",
            primary: true,
            render: (m) => (
              <span className={styles.cellMain}>
                <Link href={`/admin/messages/${m.id}`}>{m.name}</Link>
                <span className={styles.cellSub}>{m.email}</span>
              </span>
            ),
          },
          {
            key: "about",
            label: "Message",
            render: (m) => (
              <span className={styles.cellMain}>
                <span>
                  {MESSAGE_TOPIC_LABELS[m.topic] || m.topic}
                  {m.reference && <span className={styles.mono}> {m.reference}</span>}
                </span>
                <span className={styles.cellSub}>{excerpt(m.body)}</span>
              </span>
            ),
          },
          { key: "status", label: "Status", render: (m) => <StatusBadge status={m.handledAt ? "handled" : "open"} label={m.handledAt ? "Handled" : "Open"} /> },
          { key: "created", label: "Received", render: (m) => formatDate(m.createdAt) },
          {
            key: "actions",
            label: "Actions",
            hideLabel: true,
            actions: true,
            render: (m) => (
              <div className={styles.rowActions}>
                <Link href={`/admin/messages/${m.id}`} className={styles.iconAction} aria-label={`Open message from ${m.name}`}>
                  <MdOpenInNew aria-hidden="true" />
                </Link>
              </div>
            ),
          },
        ]}
      />
      <Pagination page={page} pages={pages} basePath="/admin/messages" params={{ q, state }} />
    </>
  );
}
