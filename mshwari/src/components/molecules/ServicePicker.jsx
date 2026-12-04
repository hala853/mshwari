import { SERVICES } from "../../constants";
import { cx } from "../../styles";

export default function ServicePicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {SERVICES.map((s) => (
        <button key={s.id} type="button" aria-pressed={value === s.id} onClick={() => onChange(s.id)}
          className={cx("min-w-28 flex-1 rounded-xl border-[1.5px] px-3 py-2.5 font-bold", value === s.id ? "border-primary bg-primary text-white" : "border-line bg-mist")}>
          {s.label}
        </button>
      ))}
    </div>
  );
}
