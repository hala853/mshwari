// أصناف Tailwind مشتركة لتقليل التكرار
export const cx = (...a) => a.filter(Boolean).join(" ");
export const sub = "block text-[12.5px] text-muted";
export const muted = "text-sm text-muted";
export const stack = "flex flex-col gap-4";
export const split = "grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]";
export const splitRev = "grid items-start gap-5 lg:grid-cols-[1fr_1.4fr]";
export const splitSide = "grid items-start gap-5 lg:grid-cols-[320px_1fr]";
export const listItem = "rounded-xl bg-mist px-3.5 py-3";
export const errorText = "text-sm text-danger";
export const okText = "text-[13px] text-green-700";
