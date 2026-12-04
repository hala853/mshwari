import { cx } from "../../styles";

const base = "inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-[14.5px] font-bold transition hover:brightness-105 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  primary: "bg-primary text-white",
  accent: "bg-accent text-ink",
  soft: "bg-soft text-primary",
  ghost: "text-primary",
  "ghost-light": "bg-white/15 text-white",
};

// للاستخدام مع <Link> أيضاً: className={buttonClass({ variant: "accent" })}
export const buttonClass = ({ variant = "primary", block = false } = {}) =>
  cx(base, variants[variant], block && "w-full py-3.5");

export default function Button({ variant, block, className = "", type = "button", ...props }) {
  return <button type={type} className={cx(buttonClass({ variant, block }), className)} {...props} />;
}
