import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Bell, ClipboardList, Home, LogOut, MessageCircle, UserRound, Plus, Languages, LifeBuoy, LayoutDashboard as LayoutDashboardIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAppearance } from "../../context/AppearanceContext";
import { useNotifications } from "../../hooks/queries";
import { cx } from "../../styles";

export default function Navbar() {
  const { user, role, isLoggedIn, logout } = useAuth();
  const { language, setLanguage, isArabic } = useAppearance();
  const navigate = useNavigate();
  const location = useLocation();
  const publicLanding = !isLoggedIn && location.pathname === "/";
  const notifications = useNotifications({ enabled: isLoggedIn });
  const unreadCount = notifications.data?.filter((item) => !item.read).length || 0;

  const scrollToTop = (event) => {
    event.preventDefault();
    if (location.pathname !== "/") navigate("/");
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
  };

  const scrollToSection = (event, sectionId) => {
    event.preventDefault();
    const scrollSection = () => {
      const section = document.getElementById(sectionId);
      if (!section) return;
      const headerOffset = window.innerWidth <= 700 ? 82 : 94;
      const top = section.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "auto" });
    };
    if (location.pathname !== "/") {
      navigate({ pathname: "/" });
      window.setTimeout(scrollSection, 150);
      return;
    }
    scrollSection();
  };
  const captain = role === "captain";
  const admin = role === "admin";
  const labels = isArabic
    ? { home: "الرئيسية", request: "طلب خدمة", jobs: "الطلبات", trips: "مشاويري", chat: "المحادثات", notifications: "الإشعارات", account: "حسابي", login: "تسجيل الدخول" }
    : { home: "Home", request: "Request service", jobs: "Jobs", trips: "My trips", chat: "Messages", notifications: "Notifications", account: "My account", login: "Sign in" };
  const links = publicLanding ? [
    ["/", isArabic ? "الرئيسية" : "Home", Home], ["/", isArabic ? "الخدمات" : "Services", Plus], ["/", isArabic ? "كيف نعمل" : "How it works", ClipboardList], ["/auth", isArabic ? "انضم ككابتن" : "Join as captain", UserRound],
  ] : admin ? [
    ["/", isArabic ? "الموقع" : "Website", Home],
    ["/", isArabic ? "الخدمات" : "Services", Plus],
    ["/", isArabic ? "كيف نعمل" : "How it works", ClipboardList],
    ["/admin", isArabic ? "لوحة التحكم" : "Dashboard", LayoutDashboardIcon],
  ] : [
    ["/", labels.home, Home],
    [captain ? "/captain/jobs" : "/client/request", captain ? labels.jobs : labels.request, Plus],
    [captain ? "/captain/task" : "/client/orders", labels.trips, ClipboardList],
    ["/chat", labels.chat, MessageCircle],
    ["/support", isArabic ? "الدعم" : "Support", LifeBuoy],
    ["/notifications", labels.notifications, Bell],
    [captain ? "/captain/profile" : "/client/profile", labels.account, UserRound],
  ];

  return <>
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center gap-2 px-3 sm:h-[82px] sm:gap-4 sm:px-5">
        <Link to="/" aria-label="Mishwari home" className="flex w-[clamp(96px,27vw,170px)] shrink-0 items-center justify-center"><img src="./brand/mishwari-logo-nav.svg" alt="Mishwari" className="h-auto w-full" /></Link>
        <nav aria-label={isArabic ? "التنقل الرئيسي" : "Main navigation"} className="me-auto hidden items-center gap-1 lg:flex">
          {links.map(([to, label]) => (publicLanding || admin) ? <Link key={label} to={to} onClick={label === (isArabic ? "الرئيسية" : "Home") || label === (isArabic ? "الموقع" : "Website") ? scrollToTop : label === (isArabic ? "الخدمات" : "Services") ? (event) => scrollToSection(event, "services") : label === (isArabic ? "كيف نعمل" : "How it works") ? (event) => scrollToSection(event, "how-it-works") : undefined} className={cx("rounded-xl px-3 py-2.5 text-[13px] font-semibold transition", (to === "/" && location.pathname === "/" && (label === (isArabic ? "الرئيسية" : "Home") || label === (isArabic ? "الموقع" : "Website"))) || (to !== "/" && location.pathname === to) ? "bg-soft text-primary" : "text-ink hover:bg-mist")}>{label}</Link> : <NavLink end key={to} to={to} className={({ isActive }) => cx("rounded-xl px-3 py-2.5 text-[13px] font-medium transition", isActive ? "bg-soft text-primary" : "text-muted hover:bg-mist hover:text-ink")}>{label}</NavLink>)}
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={() => setLanguage(language === "ar" ? "en" : "ar")} className="inline-flex items-center gap-1 rounded-xl border border-line px-2.5 py-2 text-xs font-semibold text-ink hover:bg-mist" aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"}><Languages size={16}/><span className="hidden sm:inline">{language === "ar" ? "EN" : "عربي"}</span></button>
          <Link to="/notifications" aria-label={labels.notifications} className="relative rounded-xl p-2 text-muted hover:bg-mist"><Bell size={19}/>{unreadCount > 0 && <span className="absolute -end-1 -top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] text-white">{unreadCount}</span>}</Link>
          {isLoggedIn ? <>
            <button onClick={() => navigate(admin ? "/admin" : captain ? "/captain/profile" : "/client/profile")} className="max-w-[72px] sm:max-w-[110px] truncate rounded-xl bg-soft px-2 sm:px-3 py-2.5 text-xs font-bold text-primary">{user?.firstName || labels.account}</button>
            <button aria-label={isArabic ? "تسجيل الخروج" : "Sign out"} onClick={() => { logout(); navigate("/"); }} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-2.5 py-2 text-xs font-semibold text-muted hover:bg-soft hover:text-primary"><LogOut size={16}/><span className="max-[359px]:hidden">{isArabic ? "خروج" : "Sign out"}</span></button>
          </> : <Link to="/auth" className="rounded-xl bg-primary px-3 py-3 text-xs font-bold text-white transition hover:brightness-95 sm:px-4">{labels.login}</Link>}
        </div>
      </div>
    </header>
    <nav aria-label={isArabic ? "التنقل على الهاتف" : "Mobile navigation"} className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-surface/95 px-1 pb-[max(env(safe-area-inset-bottom),4px)] shadow-[0_-4px_18px_rgba(20,20,40,0.06)] backdrop-blur lg:hidden">
      {links.filter(([, label]) => label !== labels.notifications).map(([to, label, Icon]) => (publicLanding || admin) ? <Link key={label} to={to} onClick={label === (isArabic ? "الرئيسية" : "Home") || label === (isArabic ? "الموقع" : "Website") ? scrollToTop : label === (isArabic ? "الخدمات" : "Services") ? (event) => scrollToSection(event, "services") : label === (isArabic ? "كيف نعمل" : "How it works") ? (event) => scrollToSection(event, "how-it-works") : undefined} className={cx("flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px]", location.pathname === "/" && to === "/" ? "font-bold text-primary" : "text-muted")}><Icon size={19} strokeWidth={1.8}/><span className="max-w-full truncate">{label}</span></Link> : <NavLink end key={to} to={to} className={({ isActive }) => cx("flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px]", isActive ? "font-bold text-primary" : "text-muted")}><Icon size={19} strokeWidth={1.8}/><span className="max-w-full truncate">{label}</span></NavLink>)}
    </nav>
  </>;
}
