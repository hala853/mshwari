import { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import FormField from "../components/molecules/FormField";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Stepper from "../components/molecules/Stepper";
import Card from "../components/ui/Card";
import { USE_MOCK } from "../api";
import { fmt } from "../constants";
import { useActiveTask, useSubmitInvoice, useUpdateOrderStatus } from "../hooks/queries";
import { cx, errorText, okText, splitRev, stack, sub } from "../styles";

function InvoiceUpload({ fare }) {
  const [hasInvoice, setHasInvoice] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [amount, setAmount] = useState("");
  const submit = useSubmitInvoice();

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = (f) => {
    if (!f || !f.type.startsWith("image/")) return;
    if (f.size > 3 * 1024 * 1024) { alert("حجم صورة الفاتورة يجب ألا يتجاوز 3MB"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };
  const total = Number(amount || 0) + fare;

  const send = () => {
    const form = new FormData();
    form.append("invoice", file);
    form.append("amount", amount);
    const reader = new FileReader();
    reader.onload = () => { form.append("invoiceData", String(reader.result)); submit.mutate(form); };
    reader.readAsDataURL(file);
  };

  return (
    <Card>
      <Card.Title>فاتورة الشراء (اختياري)</Card.Title>
      <Card.Body className={stack}>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-mist px-3.5 py-3 text-sm font-bold">
          <span>هذه المهمة تتطلب فاتورة شراء</span>
          <input type="checkbox" checked={hasInvoice} onChange={(e) => setHasInvoice(e.target.checked)} className="size-5 accent-primary" />
        </label>

        {hasInvoice && <>
        <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files?.[0]); }}
          className={cx("flex min-h-44 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-primary bg-violet-50 text-center text-primary", preview ? "p-1.5" : "p-4")}>
          {preview ? <img src={preview} alt="معاينة الفاتورة" className="max-h-56 max-w-full rounded-[10px]" /> : (<><ImagePlus /><b>اسحب فاتورة الشراء هنا أو انقر للرفع</b><small className={sub}>JPG / PNG — تظهر فوراً للعميل في المحادثة</small></>)}
          <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        </label>

        <FormField label="أدخل قيمة الفاتورة الفعلية (ل.س):">
          <Input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="45000" />
        </FormField>

        <div className="rounded-xl bg-soft px-3.5 py-3 text-[13px]">
          <b className="block">الإجمالي الكلي المستحق على العميل: {fmt(total)}</b>
          <small className={sub}>({fmt(amount)} قيمة الفاتورة + {fmt(fare)} أجرة المشوار)</small>
        </div>

        {submit.isError && <p className={errorText}>{submit.error.message}</p>}
        {submit.isSuccess && <p className={okText}>تم إرسال الفاتورة للعميل ✓</p>}
        <Button variant="accent" block disabled={!file || !amount || submit.isPending || submit.isSuccess} onClick={send}>
          {submit.isPending ? "جارٍ الإرسال..." : "إرسال الفاتورة"}
        </Button>
        </>}
      </Card.Body>
    </Card>
  );
}

export default function ActiveTaskPage() {
  const query = useActiveTask();
  const updateStatus = useUpdateOrderStatus();
  return (
    <QueryBoundary query={query} height={380}>
      {(t) => !t ? <Card><Card.Body className="py-12 text-center text-muted">لا توجد رحلة مقبولة مرتبطة بحسابك حالياً.</Card.Body></Card> : (
        <div className={splitRev}>
          <Card>
            <Card.Body className={stack}>
              <div className="rounded-2xl bg-primary px-4.5 py-4 text-white">
                <small className="block text-[12.5px] text-white/80">مهمة قيد التنفيذ • رقم الطلب {t.orderNo}#</small>
                <h3 className="my-1 text-[17px] font-bold">{t.type} — العميل: {t.client}</h3>
                <small className="block text-[12.5px] text-white/80">الأجرة المتفق عليها: {fmt(t.fare)}</small>
              </div>
              <h4 className="font-bold">حدّث مراحل تنفيذ المهمة</h4>
              <Stepper steps={t.stages} current={t.current} />
              {USE_MOCK && <>
              <Button block variant="soft" disabled={updateStatus.isPending || t.current > 0} onClick={() => updateStatus.mutate({ id: t.orderNo, status: "arrived" })}>تأكيد الوصول إلى موقع العميل</Button>
              <Button block disabled={updateStatus.isPending} onClick={() => updateStatus.mutate({ id: t.orderNo, status: "completed" })}>إنهاء المهمة وتأكيد التسليم</Button>
              </>}
            </Card.Body>
          </Card>
          {USE_MOCK && <InvoiceUpload fare={t.fare} />}
        </div>
      )}
    </QueryBoundary>
  );
}
