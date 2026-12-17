import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import Notice from "@/components/admin/Notice";
import ConfirmAction from "@/components/ui/ConfirmAction";
import StatusBadge from "@/components/ui/StatusBadge";
import SubmitButton from "@/components/ui/SubmitButton";
import styles from "@/components/admin/Admin.module.css";
import { requireStaff, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MESSAGE_TOPIC_LABELS } from "@/lib/constants";
import { formatDateTime, relativeTime } from "@/lib/format";
import { deleteMessageAndReturn, setMessageHandled } from "../../_actions/messages";

export const metadata = { title: "Message" };

/** Link a TRV-/ORD- reference to its booking or order, when it exists. */
async function findReference(reference) {
  if (!reference) return null;
  if (reference.startsWith("TRV-")) {
    const b = await prisma.booking.findUnique({ where: { reference }, select: { id: true } });
    return b ? `/admin/bookings/${b.id}` : null;
  }
  const o = await prisma.order.findUnique({ where: { reference }, select: { id: true } });
  return o ? `/admin/orders/${o.id}` : null;
}

export default async function MessageDetailPage({ params, searchParams }) {
  const user = await requireStaff("/admin/messages");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const message = await prisma.message.findUnique({ where: { id }, include: { user: { select: { name: true, email: true } } } });
  if (!message) notFound();
  const [referenceHref, handledBy, history] = await Promise.all([
    findReference(message.reference),
    message.handledById ? prisma.user.findUnique({ where: { id: message.handledById }, select: { name: true } }) : null,
    prisma.auditLog.findMany({
      where: { entity: "Message", entityId: id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, summary: true, createdAt: true, actor: { select: { name: true } } },
    }),
  ]);
  const topic = MESSAGE_TOPIC_LABELS[message.topic] || message.topic;
  const subject = `Re: ${topic}${message.reference ? ` (${message.reference})` : ""}`;

  return (
    <>
      <PageHeader
        title={`Message from ${message.name}`}
        subtitle={`${topic}, received ${formatDateTime(message.createdAt)}`}
        crumbs={[{ href: "/admin", label: "Dashboard" }, { href: "/admin/messages", label: "Messages" }, { label: message.name }]}
        actions={
          <>
            <a href={`mailto:${message.email}?subject=${encodeURIComponent(subject)}`} className="tv-btn tv-btn-primary">
              Reply by email
            </a>
            {isAdmin(user) && (
              <ConfirmAction
                action={deleteMessageAndReturn}
                fields={{ id: message.id }}
                title="Delete this message?"
                message="The message will be permanently removed."
                confirmLabel="Delete message"
                triggerLabel="Delete"
                triggerClassName="tv-btn tv-btn-outline"
              />
            )}
          </>
        }
      />
      <Notice notice={sp.notice} />
      <div className={styles.grid3}>
        <div className={styles.stack}>
          <section className={styles.card} aria-labelledby="message-title">
            <h2 id="message-title" className={styles.cardTitle}>
              Message
              <StatusBadge status={message.handledAt ? "handled" : "open"} label={message.handledAt ? "Handled" : "Open"} />
            </h2>
            <p className={styles.message}>{message.body}</p>
          </section>
          <section className={styles.card} aria-labelledby="sender-title">
            <h2 id="sender-title" className={styles.cardTitle}>
              Sender
            </h2>
            <dl className={styles.definition}>
              <dt>Name</dt>
              <dd>{message.name}</dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${message.email}?subject=${encodeURIComponent(subject)}`}>{message.email}</a>
              </dd>
              <dt>Topic</dt>
              <dd>{topic}</dd>
              <dt>Reference</dt>
              <dd>
                {message.reference ? (
                  referenceHref ? (
                    <Link href={referenceHref} className={styles.mono}>
                      {message.reference}
                    </Link>
                  ) : (
                    <>
                      <span className={styles.mono}>{message.reference}</span>
                      <span className={styles.cellSub}> (not found)</span>
                    </>
                  )
                ) : (
                  "—"
                )}
              </dd>
              <dt>Account</dt>
              <dd>{message.user ? `${message.user.name} (${message.user.email})` : "Sent without signing in"}</dd>
            </dl>
          </section>
        </div>
        <div className={styles.stack}>
          <section className={styles.card} aria-labelledby="handle-title">
            <h2 id="handle-title" className={styles.cardTitle}>
              Follow-up
            </h2>
            {message.handledAt ? (
              <p className={styles.subtitle}>
                Handled by {handledBy?.name || "a team member"}, {relativeTime(message.handledAt)}.
              </p>
            ) : (
              <p className={styles.subtitle}>Reply by email, then mark the message as handled so the team knows it is done.</p>
            )}
            <form action={setMessageHandled}>
              <input type="hidden" name="id" value={message.id} />
              <input type="hidden" name="handled" value={message.handledAt ? "no" : "yes"} />
              <SubmitButton className={message.handledAt ? "tv-btn tv-btn-outline" : "tv-btn tv-btn-primary"} pendingText="Saving">
                {message.handledAt ? "Reopen" : "Mark as handled"}
              </SubmitButton>
            </form>
          </section>
          <section className={styles.card} aria-labelledby="history-title">
            <h2 id="history-title" className={styles.cardTitle}>
              History
            </h2>
            {history.length === 0 ? (
              <p className={styles.subtitle}>No history yet.</p>
            ) : (
              <ul className={styles.activity}>
                {history.map((h) => (
                  <li key={h.id}>
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.activityText}>
                      <span>{h.summary}</span>
                      <small>
                        {h.actor?.name || "Website visitor"}, {relativeTime(h.createdAt)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
