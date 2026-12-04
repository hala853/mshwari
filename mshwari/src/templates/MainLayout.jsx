import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/organisms/Navbar";
import CursorGlow from "../components/ui/CursorGlow";

export default function MainLayout() {
  const { pathname, hash } = useLocation();
  const isAuth = pathname === "/auth";

  useEffect(() => {
    if (!hash || hash === "#") return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return <><CursorGlow />{!isAuth && <Navbar />}<main className={isAuth ? "auth-main" : "mx-auto min-h-[calc(100dvh-70px)] max-w-6xl min-w-0 px-3 pb-28 pt-3 sm:px-5 sm:pb-24 sm:pt-5 lg:min-h-[calc(100dvh-82px)] lg:pb-8"}><Outlet /></main></>;
}
