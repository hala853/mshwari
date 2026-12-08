import { useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api/client";
import AvailableCaptains from "../components/AvailableCaptains";
import ShamCashPayment from "../components/ShamCashPayment";
import Avatar from "../components/atoms/Avatar";
import Badge from "../components/atoms/Badge";
import { buttonClass } from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Stepper from "../components/molecules/Stepper";
import Card from "../components/ui/Card";
import { useActiveOrder, useUpdateOrderStatus } from "../hooks/queries";
import Button from "../components/atoms/Button";
import { splitRev, stack, sub } from "../styles";
const apiGet = (path) => request(path);
const apiPost = (path, body) => request(path, { method: "POST", body });

export default function ClientOrdersPage() {
  const query = useActiveOrder(); const updateStatus = useUpdateOrderStatus();
  const [selectedCaptain, setSelectedCaptain] = useState(null);
  return <QueryBoundary query={query} height={380}>{(o) => !o ? <Card><Card.Body className="py-12 text-center text-muted">لا يوجد طلب نشط حالياً. أنشئ طلباً جديداً لمتابعة مراحله هنا.</Card.Body></Card> : <div className={splitRev}>
    <Card><Card.Title>حالة الطلب</Card.Title><Card.Body className={stack}>
      {o.captain ? <div className="flex items-center gap-3 rounded-2xl bg-mist px-3.5 py-3"><Avatar initials={o.captain.initials} tone="primary"/><div className="flex-1"><b className="block">{o.captain.name}</b><small className={sub}>تم تعيين الكابتن لطلبك</small></div><Badge tone="accent">متصل بالطلب</Badge></div> : <div className="rounded-2xl bg-mist px-4 py-3 text-sm text-muted">{o.offered ? `بانتظار موافقة الكابتن ${o.offered.name}.` : "اختاري كابتناً من القائمة ليصله طلبك."}</div>}
      <h4 className="font-bold">مراحل تنفيذ الطلب</h4><Stepper steps={o.stages} current={o.current}/>
      {!o.captain && !o.offered && o.taskId && o.serviceId && <AvailableCaptains taskId={o.taskId} serviceId={o.serviceId} apiGet={apiGet} apiPost={apiPost} onSelected={({ captain }) => setSelectedCaptain(captain)} />}
      {o.paymentMethod === "SHAM_CASH" && (selectedCaptain || o.captain || o.offered) && <ShamCashPayment captain={selectedCaptain || o.captain || o.offered} amount={o.price} />}
      {o.paymentMethod === "CASH" && <div className="rounded-xl bg-[#f4fbdc] px-4 py-3 text-sm font-semibold text-[#566b20]">طريقة الدفع: نقداً عند انتهاء الخدمة</div>}
      {o.captain && <Link to="/chat" className={buttonClass({block:true})}>فتح المحادثة</Link>}
      <Button variant="soft" block disabled={updateStatus.isPending} onClick={()=>updateStatus.mutate({id:o.id,status:"cancelled"})}>إلغاء الطلب</Button>
    </Card.Body></Card>
    <Card><Card.Title>تفاصيل الطلب</Card.Title><Card.Body className="space-y-4"><div className="rounded-2xl bg-[#f2efff] p-4"><small className="text-gray-500">رقم الطلب</small><b className="mt-1 block">{o.id}</b></div><div className="rounded-2xl bg-[#f4f9e9] p-4"><small className="text-gray-500">عنوان التنفيذ</small><b className="mt-1 block">{o.address || "—"}</b></div><p className="text-sm leading-7 text-gray-500">طريقة الدفع المختارة: {o.paymentMethod === "SHAM_CASH" ? "شام كاش" : "نقداً عند انتهاء الخدمة"}.</p></Card.Body></Card>
  </div>}</QueryBoundary>;
}
