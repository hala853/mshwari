import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button, { buttonClass } from "../components/atoms/Button";
import Switch from "../components/atoms/Switch";
import QueryBoundary from "../components/molecules/QueryBoundary";
import OrderSummary from "../components/organisms/OrderSummary";
import Card from "../components/ui/Card";
import { USE_MOCK } from "../api";
import { useCreateOrder, useQuote, useServices } from "../hooks/queries";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { cx, errorText, splitRev, stack, sub } from "../styles";
import { EMPTY_DRAFT } from "./ServiceRequestPage";
import { useAuth } from "../context/AuthContext";

export default function PaymentPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useLocalStorage(`mshwari:draft:${user?.id || "guest"}`, EMPTY_DRAFT);
  const [useFreeRide, setUseFreeRide] = useState(false);
  const [notice, setNotice] = useState("");
  const quote = useQuote({ type: draft.type, useFreeRide });
  const createOrder = useCreateOrder();
  const services = useServices();

  if (!draft.type || !draft.details?.trim()) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <Card.Body className={stack}>
          <p>ما في طلب لإتمامه. ابدأ بإنشاء طلب جديد.</p>
          <Link to="/client/request" className={buttonClass()}>إنشاء طلب</Link>
        </Card.Body>
      </Card>
    );
  }

  const confirm = () =>
    createOrder.mutate({ ...draft, total: quote.data?.total ?? 0, useFreeRide, paymentStatus: "pay_after_completion" }, { onSuccess: () => { setDraft(EMPTY_DRAFT); setNotice("تم تأكيد طلبك بنجاح، ويتم الدفع عند الانتهاء من تنفيذ الخدمة."); setTimeout(() => navigate("/client/orders", { state: { confirmed: true } }), 1600); } });

  return (
    <div className={splitRev}>
      <Card>
        <Card.Title>مراجعة الطلب وتأكيده</Card.Title>
        <Card.Body className={stack}>
          {USE_MOCK && <div className="flex items-center justify-between gap-4 rounded-2xl border-[1.5px] border-primary bg-soft px-4 py-3.5">
            <div><b className="block text-primary">تفعيل المشوار المجاني من محفظتك</b><small className={sub}>لديك رصيد مشوار مجاني جاهز للاستخدام على هذا الطلب.</small></div>
            <Switch checked={useFreeRide} onChange={setUseFreeRide} label="مشوار مجاني" />
          </div>}

          <div className="rounded-2xl border border-[#d9f39a] bg-[#f4fbdc] p-4"><b className="block text-[#465d16]">الدفع عند الانتهاء</b><p className="mt-1 text-sm leading-6 text-[#65733d]">لا تحتاج لاختيار طريقة دفع الآن. يتم دفع أجرة الخدمة بعد اكتمال الطلب.</p></div>
          {notice && <div role="status" className="fixed bottom-24 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-[#d6ef9a] bg-[#f3fbdc] px-5 py-4 text-center text-sm font-bold text-[#425b12] shadow-xl">✓ {notice}</div>}
          {createOrder.isError && <p className={errorText}>{createOrder.error.message}</p>}
          <Button block disabled={createOrder.isPending || quote.isPending || quote.isError} onClick={confirm}>
            {createOrder.isPending ? "جارٍ الإرسال..." : "تأكيد الطلب"}
          </Button>
        </Card.Body>
      </Card>

      <Card>
        <Card.Title>ملخص الفاتورة والتكلفة</Card.Title>
        <Card.Body className={stack}>
          <QueryBoundary query={quote} height={200}>
            {(q) => <OrderSummary quote={q} serviceLabel={services.data?.find((s) => String(s.id) === String(draft.type))?.label} />}
          </QueryBoundary>
          <div className="rounded-xl bg-lime-100 px-3.5 py-3 text-[13px]">ملاحظة حول المشتريات: قيمة الفاتورة الحقيقية للمشتريات تُدفع بعد رفع صورتها من الكابتن.</div>
        </Card.Body>
      </Card>
    </div>
  );
}
