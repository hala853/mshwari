import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { fmt } from "../constants";
import { useActiveTask } from "../hooks/queries";

export default function ActiveTaskPage() {
  const query = useActiveTask();
  return (
    <QueryBoundary query={query} height={240}>
      {(t) => <Card><Card.Body className="space-y-2 py-8 text-center">
        {t ? <><h3 className="text-lg font-bold">{t.type} — طلب {t.orderNo}</h3><p>العميل: {t.client}</p><p>الأجرة: {fmt(t.fare)}</p></> : <p className="text-muted">لا توجد مهمة مقبولة حالياً.</p>}
      </Card.Body></Card>}
    </QueryBoundary>
  );
}
