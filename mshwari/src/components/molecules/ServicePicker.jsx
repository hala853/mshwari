import { useServiceCatalog } from "../../hooks/queries";
import { cx } from "../../styles";

// الخدمات تأتي من الباك (GET /services) في الوضع الحقيقي، ومن الثوابت في الوضع التجريبي.
export default function ServicePicker({ value, onChange }) {
  const catalog = useServiceCatalog();
  if (catalog.isPending) return <div className="h-11 animate-pulse rounded-xl bg-line" />;
  if (catalog.isError) return <p className="text-sm text-danger">تعذر تحميل الخدمات: {catalog.error.message}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {catalog.data.map((s) => (
        <button key={s.id} type="button" aria-pressed={String(value) === String(s.id)} onClick={() => onChange(s.id)}
          className={cx("min-w-28 flex-1 rounded-xl border-[1.5px] px-3 py-2.5 font-bold", String(value) === String(s.id) ? "border-primary bg-primary text-white" : "border-line bg-mist")}>
          {s.label}
        </button>
      ))}
    </div>
  );
}
