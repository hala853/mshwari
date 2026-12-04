import { cx } from "../../styles";

const field = "w-full rounded-xl border-[1.5px] border-line bg-mist px-3.5 py-3 text-[14.5px] text-ink focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/15";

export default function Input({ className = "", ...props }) {
  return <input className={cx(field, className)} {...props} />;
}
export function Textarea({ className = "", rows = 5, ...props }) {
  return <textarea rows={rows} className={cx(field, "resize-y", className)} {...props} />;
}
export function Select({ className = "", children, ...props }) {
  return <select className={cx(field, className)} {...props}>{children}</select>;
}
