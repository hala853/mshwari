import { api } from "../api";
import Button from "../components/atoms/Button";
import Resource from "../components/organisms/Resource";
import { useMarkAllRead } from "../hooks/queries";

export default function NotificationsPage() {
  const markAll = useMarkAllRead();
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <Button variant="soft" disabled={markAll.isPending} onClick={() => markAll.mutate()}>تحديد الكل كمقروء</Button>
      <Resource title="الإشعارات" name="notifications" load={api.getNotifications} view={(n) => `${n.read ? "" : "● "}${n.title}: ${n.body ?? ""}`}
        details={(n) => api.getNotification(n.id)} actions={[["مقروء", (n) => api.markRead(n.id)], ["غير مقروء", (n) => api.updateNotification({ id: n.id, isRead: false })]]}
        remove={(n) => api.deleteNotification(n.id)} />
    </div>
  );
}
