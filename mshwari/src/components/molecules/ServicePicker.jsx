import { useEffect } from "react";
import { useServices } from "../../hooks/queries";
import { cx } from "../../styles";

export default function ServicePicker({ value, onChange }) {
  const { data: services = [], error } = useServices();
  const selected = services.find((s) => String(s.id) === String(value));
  useEffect(() => {
    if (services.length && !selected) onChange(services[0].id);
  }, [services, selected]);

  if (error) return <p className="text-sm text-danger">تعذر تحميل الخدمات: {error.message}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {services.map((s) => (
        <button key={s.id} type="button" aria-pressed={selected?.id === s.id} onClick={() => onChange(s.id)}
          className={cx("min-w-28 flex-1 rounded-xl border-[1.5px] px-3 py-2.5 font-bold", selected?.id === s.id ? "border-primary bg-primary text-white" : "border-line bg-mist")}>
          {s.label}
        </button>
      ))}
    </div>
  );
}
