import Button from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Stepper from "../components/molecules/Stepper";
import Card from "../components/ui/Card";
import { fmt } from "../constants";
import { useActiveTask, useUpdateOrderStatus } from "../hooks/queries";
import { stack } from "../styles";

export default function ActiveTaskPage() {
  const query = useActiveTask();
  const updateStatus = useUpdateOrderStatus();
  return (
    <QueryBoundary query={query} height={380}>
      {(t) => !t ? <Card><Card.Body className="py-12 text-center text-muted">لا توجد رحلة مقبولة مرتبطة بحسابك حالياً.</Card.Body></Card> : (
        <div className="mx-auto max-w-2xl">
          <Card>
            <Card.Body className={stack}>
              <div className="rounded-2xl bg-primary px-4.5 py-4 text-white">
                <small className="block text-[12.5px] text-white/80">مهمة قيد التنفيذ • رقم الطلب {t.orderNo}#</small>
                <h3 className="my-1 text-[17px] font-bold">{t.type} — العميل: {t.client}</h3>
                <small className="block text-[12.5px] text-white/80">الأجرة المتفق عليها: {fmt(t.fare)}</small>
              </div>
              <h4 className="font-bold">حدّث مراحل تنفيذ المهمة</h4>
              <Stepper steps={t.stages} current={t.current} />
              <Button block variant="soft" disabled={updateStatus.isPending || t.current > 0} onClick={() => updateStatus.mutate({ id: t.assignmentId ?? t.orderNo, status: "arrived" })}>تأكيد الوصول إلى موقع العميل</Button>
              <Button block disabled={updateStatus.isPending} onClick={() => updateStatus.mutate({ id: t.assignmentId ?? t.orderNo, status: "completed" })}>إنهاء المهمة وتأكيد التسليم</Button>
              {updateStatus.isError && <p className="text-sm text-danger">{updateStatus.error.message}</p>}
            </Card.Body>
          </Card>
        </div>
      )}
    </QueryBoundary>
  );
}
