import { cx } from "../../styles";

export default function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx("relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-gray-300")}>
      <span className={cx("absolute top-[3px] size-5 rounded-full bg-white transition-all", checked ? "start-[23px]" : "start-[3px]")} />
    </button>
  );
}
