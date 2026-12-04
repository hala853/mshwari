export default function FormField({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-bold">{label}</span>}
      {children}
      {hint && <span className="text-[12.5px] text-danger">{hint}</span>}
    </label>
  );
}
