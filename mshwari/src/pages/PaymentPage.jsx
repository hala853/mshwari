import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Banknote } from "lucide-react";
import Button, { buttonClass } from "../components/atoms/Button";
import Card from "../components/ui/Card";
import { SERVICES } from "../constants";
import { useCreateOrder, useServiceCatalog } from "../hooks/queries";
import { useDraft } from "../hooks/useDraft";
import { errorText, splitRev, stack, sub } from "../styles";
import { EMPTY_DRAFT } from "./ServiceRequestPage";
import { useAuth } from "../context/AuthContext";

// مراجعة الطلب وتأكيده. لا يوجد دفع إلكتروني ولا فواتير: الدفع كاش عند انتهاء المهمة.
export default function PaymentPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useDraft(`mshwari:draft:${user?.id || "guest"}`, EMPTY_DRAFT);
  const [notice, setNotice] = useState("");
  const createOrder = useCreateOrder();
  const catalog = useServiceCatalog();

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

  const serviceLabel = (catalog.data ?? SERVICES).find((s) => String(s.id) === String(draft.type))?.label;
  const timeLabel = { now: "فوري الآن", hour: "بعد ساعة", scheduled: draft.scheduledAt ? new Date(draft.scheduledAt).toLocaleString("ar") : "مجدول" }[draft.when] ?? "";

  const confirm = () =>
    createOrder.mutate(draft, {
      onSuccess: () => {
        setDraft(EMPTY_DRAFT);
        setNotice("تم تأكيد طلبك بنجاح، والدفع كاش عند انتهاء المهمة.");
        setTimeout(() => navigate("/client/orders", { state: { confirmed: true } }), 1600);
      },
    });

  return (
    <div className={splitRev}>
      <Card>
        <Card.Title>مراجعة الطلب وتأكيده</Card.Title>
        <Card.Body className={stack}>
          <div className="flex items-start gap-3 rounded-2xl border border-[#d9f39a] bg-[#f4fbdc] p-4">
            <Banknote className="mt-0.5 shrink-0 text-[#465d16]" />
            <div><b className="block text-[#465d16]">الدفع كاش عند انتهاء المهمة</b><p className="mt-1 text-sm leading-6 text-[#65733d]">لا حاجة لأي دفع الآن. تدفع للكابتن نقداً عند تسليم الطلب.</p></div>
          </div>
          {notice && <div role="status" className="toast-in fixed bottom-24 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-[#d6ef9a] bg-[#f3fbdc] px-5 py-4 text-center text-sm font-bold text-[#425b12] shadow-xl">✓ {notice}</div>}
          {createOrder.isError && <p className={errorText}>{createOrder.error.message}</p>}
          <Button block disabled={createOrder.isPending || createOrder.isSuccess} onClick={confirm}>
            {createOrder.isPending ? "جارٍ الإرسال..." : "تأكيد الطلب"}
          </Button>
        </Card.Body>
      </Card>

      <Card>
        <Card.Title>ملخص الطلب</Card.Title>
        <Card.Body className="flex flex-col gap-3 text-[14.5px]">
          <div className="flex justify-between gap-4"><span>الخدمة</span><b>{serviceLabel ?? "—"}</b></div>
          <div className="flex justify-between gap-4"><span>وقت التنفيذ</span><b>{timeLabel}</b></div>
          <div className="border-t-[1.5px] border-dashed border-line pt-3"><span className={sub}>التفاصيل</span><p className="mt-1 whitespace-pre-line leading-7">{draft.details}</p></div>
        </Card.Body>
      </Card>
    </div>
  );
}
