import { Check } from "lucide-react";
import { cx } from "../../styles";

export default function Stepper({ steps, current }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li key={label} className={cx("flex items-center gap-3 rounded-xl px-3.5 py-3 text-[14.5px]",
            state === "active" ? "bg-soft font-extrabold text-primary" : "bg-mist", state === "todo" && "text-muted")}>
            <span data-state={state} className={cx("step-dot grid size-[26px] shrink-0 place-items-center rounded-full text-xs font-extrabold", state === "todo" ? "bg-soft text-primary" : "bg-primary text-white")}>
              {state === "done" ? <Check size={14} /> : i + 1}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
