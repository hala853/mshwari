import { Bell, CheckCircle2, FileText, Gift } from "lucide-react";
import { cx, sub } from "../../styles";

const ICONS = { alert: Bell, ok: CheckCircle2, invoice: FileText, gift: Gift };

export default function NotificationItem({ n }) {
  const Icon = ICONS[n.kind] ?? Bell;
  return (
    <article className={cx("flex items-center gap-3.5 rounded-2xl border-[1.5px] px-4 py-3.5", n.read ? "border-transparent bg-mist" : "border-accent bg-lime-50")}>
      <span className={cx("grid size-[42px] shrink-0 place-items-center rounded-xl", n.read ? "bg-soft text-primary" : "bg-accent text-ink")}><Icon size={20} /></span>
      <div className="flex-1"><h4 className="text-[15px] font-bold">{n.title}</h4><p className="text-[13px] text-muted">{n.body}</p></div>
      <time className={cx(sub, "whitespace-nowrap")}>{n.time}</time>
    </article>
  );
}
