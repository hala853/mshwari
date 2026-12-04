import { cx } from "../../styles";

const tones = {
  soft: "bg-soft text-primary",
  accent: "bg-accent text-ink",
  primary: "bg-primary text-white",
  success: "bg-green-100 text-green-800",
  muted: "bg-mist text-muted",
};

export default function Badge({ tone = "soft", children, className = "" }) {
  return <span className={cx("inline-block w-fit rounded-full px-3 py-0.5 text-[12.5px] font-bold", tones[tone], className)}>{children}</span>;
}
