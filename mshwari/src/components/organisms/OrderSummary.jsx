import { fmt } from "../../constants";

export default function OrderSummary({ quote, serviceLabel }) {
  return (
    <div className="flex flex-col gap-3 text-[14.5px]">
      <div className="flex justify-between"><span>الخدمة المختارة</span><b>{serviceLabel}</b></div>
      <div className="flex items-center justify-between border-t-[1.5px] border-dashed border-line pt-3.5 font-extrabold">
        <span>سعر الخدمة</span><b className="text-[22px] text-primary">{fmt(quote.total)}</b>
      </div>
    </div>
  );
}
