import { cx } from "../../styles";

export default function Avatar({ initials, size = 44, tone = "soft" }) {
  return (
    <span
      className={cx("inline-grid shrink-0 place-items-center rounded-full font-extrabold", tone === "primary" ? "bg-primary text-white" : "bg-soft text-primary")}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}
