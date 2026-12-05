import Badge from "../atoms/Badge";
import Button from "../atoms/Button";
import { fmt } from "../../constants";
import { muted } from "../../styles";

export default function JobCard({ job, price, onPriceChange, onSend, onReject, sending, sent }) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-[0_6px_24px_rgba(41,42,50,.06)]">
      <div className="flex items-center justify-between">
        <Badge>{job.category}</Badge>
        <span className={muted}>طلب متاح</span>
      </div>
      <h3 className="text-[17px] font-bold">{job.title}</h3>
      <p className={muted}>{job.desc}</p>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold">تفاصيل الطلب</span>
        <span className="rounded-xl bg-mist px-3 py-3 text-sm">{job.address || job.desc || "الموقع غير محدد"}</span>
      </label>
      <Button block disabled={sending || sent} onClick={onSend}>
        {sent ? "تم قبول الطلب ✓" : sending ? "جارٍ القبول..." : "قبول الطلب"}
      </Button>
      <Button block variant="soft" disabled={sent} onClick={onReject}>رفض</Button>
    </article>
  );
}
