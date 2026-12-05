import { api } from "../api";
import Resource from "../components/organisms/Resource";
import { orderTitle, toStatus } from "../api/adapters";

const pay = [["method", "طريقة الدفع (مثلاً CASH)"]];

export default function ClientOrdersPage() {
  return (
    <div className="space-y-4">
      <Resource title="طلباتي" name="orders" load={api.getOrders} view={(o) => `${orderTitle(o)} — ${o.status ?? ""}`}
        details={(o) => api.getOrder(o.id)}
        update={(o, b) => api.updateOrder({ id: o.id, tasks: [{ serviceId: o.tasks?.[0]?.serviceId, description: b.description }] })} editFields={[["description", "تفاصيل الطلب الجديدة"]]}
        actions={[["تسجيل دفع نقدي", (o) => api.createPayment({ orderId: o.id, amount: Number(o.totalPrice ?? o.total ?? 0), method: "CASH" })]]}
        remove={(o) => toStatus(o.status) === "pending" ? api.cancelOrder(o.id) : Promise.reject(new Error("يمكن إلغاء الطلب قيد الانتظار فقط."))} removeLabel="إلغاء" />
      <Resource title="مدفوعاتي" name="payments" load={api.getPayments} view={(p) => `طلب ${p.orderId} — ${p.amount} — ${p.method}`}
        details={(p) => api.getPayment(p.id)} update={(p, b) => api.updatePayment({ id: p.id, ...b })} editFields={pay} remove={(p) => api.deletePayment(p.id)} />
    </div>
  );
}
