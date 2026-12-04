import { cx } from "../../styles";

// Compound Component:  <Card><Card.Title/><Card.Body/></Card>
export function Card({ children, tone, className = "", ...props }) {
  return (
    <section className={cx("rounded-2xl shadow-[0_6px_24px_rgba(41,42,50,.06)]", tone === "primary" ? "bg-primary text-white" : "bg-white", className)} {...props}>
      {children}
    </section>
  );
}
Card.Title = function CardTitle({ children, icon: Icon, aside }) {
  return (
    <header className="flex items-center justify-between gap-3 px-6 pt-5">
      <h3 className="flex items-center gap-2 text-lg font-bold">{Icon && <Icon size={18} />} {children}</h3>
      {aside}
    </header>
  );
};
Card.Body = function CardBody({ children, className = "" }) {
  return <div className={cx("px-6 pb-6 pt-5", className)}>{children}</div>;
};
export default Card;
