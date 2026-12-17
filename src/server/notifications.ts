import "server-only";
import { query, run } from "./db";

export type Notification = {
  id: number;
  title: string;
  body: string;
  href: string;
  read: number;
  created_at: number;
};

export const notify = (userId: string, title: string, body: string, href: string) =>
  run("INSERT INTO notifications (user_id, title, body, href) VALUES (?, ?, ?, ?)", [userId, title, body, href]);

export const listNotifications = (userId: string) =>
  query<Notification>(
    "SELECT id, title, body, href, read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50",
    [userId],
  );

export async function countUnread(userId: string) {
  const [row] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read = 0", [
    userId,
  ]);
  return row.n;
}
