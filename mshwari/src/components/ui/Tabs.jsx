import { createContext, useContext, useState } from "react";
import { cx } from "../../styles";

// Compound Component + Context
const TabsContext = createContext(null);

export function Tabs({ children, defaultValue }) {
  const [active, setActive] = useState(defaultValue);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
}
Tabs.List = function TabsList({ children }) {
  return <div className="mb-4 flex gap-2" role="tablist">{children}</div>;
};
Tabs.Trigger = function TabsTrigger({ value, children }) {
  const { active, setActive } = useContext(TabsContext);
  const on = active === value;
  return (
    <button role="tab" aria-selected={on} onClick={() => setActive(value)}
      className={cx("rounded-[10px] px-4 py-2 font-bold", on ? "bg-soft text-primary" : "bg-mist text-muted")}>
      {children}
    </button>
  );
};
Tabs.Content = function TabsContent({ value, children }) {
  const { active } = useContext(TabsContext);
  return active === value ? <div>{children}</div> : null;
};
export default Tabs;
