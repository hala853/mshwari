import { useRef } from "react";

export default function OtpInput({ value, onChange }) {
  const refs = useRef([]);
  const setDigit = (i, raw) => {
    const d = raw.replace(/\D/g, "").slice(-1);
    onChange(value.map((x, k) => (k === i ? d : x)));
    if (d && i < value.length - 1) refs.current[i + 1]?.focus();
  };
  const onKey = (i, e) => {
    if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
  };
  return (
    <div className="flex gap-2.5" dir="ltr">
      {value.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} inputMode="numeric" maxLength={1} value={d}
          onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => onKey(i, e)} aria-label={`الرقم ${i + 1}`}
          className="size-12 rounded-xl border-[1.5px] border-line bg-mist text-center text-[22px] font-extrabold focus:border-primary focus:bg-white focus:outline-none sm:size-14" />
      ))}
    </div>
  );
}
