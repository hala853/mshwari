import { Link } from "react-router-dom";
import Avatar from "../components/atoms/Avatar";
import Badge from "../components/atoms/Badge";
import { buttonClass } from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Stepper from "../components/molecules/Stepper";
import Card from "../components/ui/Card";
import { useActiveOrder, useUpdateOrderStatus } from "../hooks/queries";
import Button from "../components/atoms/Button";
import { splitRev, stack, sub } from "../styles";
export default function ClientOrdersPage() {
  const query = useActiveOrder(); const updateStatus = useUpdateOrderStatus();
  return <QueryBoundary query={query} height={380}>{(o) => !o ? <Card><Card.Body className="py-12 text-center text-muted">لا يوجد طلب نشط حالياً. أنشئ طلباً جديداً لمتابعة مراحله هنا.</Card.Body></Card> : <div className={splitRev}>
    <Card><Card.Title>حالة الطلب</Card.Title><Card.Body className={stack}>
      {o.captain ? <div className="flex items-center gap-3 rounded-2xl bg-mist px-3.5 py-3"><Avatar initials={o.captain.initials} tone="primary"/><div className="flex-1"><b className="block">{o.captain.name}</b><small className={sub}>تم تعيين الكابتن لطلبك</small></div><Badge tone="accent">متصل بالطلب</Badge></div> : <div className="rounded-2xl bg-mist px-4 py-3 text-sm text-muted">طلبك قيد الانتظار، وستظهر بيانات الكابتن بعد قبوله.</div>}
      <h4 className="font-bold">مراحل تنفيذ الطلب</h4><Stepper steps={o.stages} current={o.current}/>{o.captain && <Link to="/chat" className={buttonClass({block:true})}>فتح المحادثة</Link>}
      {o.canCancel !== false && <Button variant="soft" block disabled={updateStatus.isPending} onClick={()=>updateStatus.mutate({id:o.id,status:"cancelled"})}>إلغاء الطلب</Button>}{updateStatus.isError && <p className="text-sm text-danger">{updateStatus.error.message}</p>}
    </Card.Body></Card>
    <Card><Card.Title>تفاصيل الطلب</Card.Title><Card.Body className="space-y-4"><div className="rounded-2xl bg-[#f2efff] p-4"><small className="text-gray-500">رقم الطلب</small><b className="mt-1 block">{o.id}</b></div><div className="rounded-2xl bg-[#f4f9e9] p-4"><small className="text-gray-500">عنوان التنفيذ</small><b className="mt-1 block">{o.address || "—"}</b></div><p className="text-sm leading-7 text-gray-500">تتم متابعة الطلب حسب مراحله وحالته، دون خرائط أو تتبع للموقع.</p></Card.Body></Card>
  </div>}</QueryBoundary>;
}
