import { fmt } from "../../constants";

export default function OrderSummary({ quote, serviceLabel }) {
  return (
    <div className="flex flex-col gap-3 text-[14.5px]">
      <div className="flex justify-between"><span>الخدمة المختارة</span><b>{serviceLabel}</b></div>
      <div className="flex justify-between"><span>أجرة الكابتن (تفاوضية)</span><b>{fmt(quote.fare)}</b></div>
      <div className="flex justify-between"><span>رسوم المنصة والتأمين</span><b>{fmt(quote.fee)}</b></div>
      {quote.discount > 0 && <div className="flex justify-between text-primary"><span>خصم المشوار المجاني</span><b>- {fmt(quote.discount)}</b></div>}
      <div className="flex items-center justify-between border-t-[1.5px] border-dashed border-line pt-3.5 font-extrabold">
        <span>الإجمالي المستحق</span><b className="text-[22px] text-primary">{fmt(quote.total)}</b>
      </div>
    </div>
  );
}
