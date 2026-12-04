import Button from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import NotificationItem from "../components/organisms/NotificationItem";
import Card from "../components/ui/Card";
import Tabs from "../components/ui/Tabs";
import { useMarkAllRead, useNotifications } from "../hooks/queries";
import { muted, stack } from "../styles";

export default function NotificationsPage() {
  const query = useNotifications();
  const markAll = useMarkAllRead();

  return (
    <Card className="mx-auto max-w-3xl">
      <Card.Title aside={<Button variant="soft" disabled={markAll.isPending} onClick={() => markAll.mutate()}>تحديد الكل كمقروء</Button>}>
        مركز الإشعارات والتنبيهات
      </Card.Title>
      <Card.Body>
        <QueryBoundary query={query} height={260}>
          {(list) => (
            <Tabs defaultValue="all">
              <Tabs.List>
                <Tabs.Trigger value="all">الكل ({list.length})</Tabs.Trigger>
                <Tabs.Trigger value="unread">غير المقروءة ({list.filter((n) => !n.read).length})</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="all"><div className="flex flex-col gap-2.5">{list.length ? list.map((n) => <NotificationItem key={n.id} n={n} />) : <p className={`${muted} py-8 text-center`}>لا توجد إشعارات حالياً.</p>}</div></Tabs.Content>
              <Tabs.Content value="unread">
                <div className="flex flex-col gap-2.5">
                  {list.filter((n) => !n.read).map((n) => <NotificationItem key={n.id} n={n} />)}
                  {list.every((n) => n.read) && <p className={`${muted} text-center`}>لا توجد إشعارات جديدة 🎉</p>}
                </div>
              </Tabs.Content>
            </Tabs>
          )}
        </QueryBoundary>
      </Card.Body>
    </Card>
  );
}
