import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CarFront, UserRound, ShieldCheck, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api, USE_MOCK } from "../api";
import { setAccessToken } from "../api/client";
import { toToken } from "../api/adapters";
import { cx, errorText } from "../styles";
import MapIllustration from "../components/MapIllustration";
import { useAppearance } from "../context/AppearanceContext";

const USERS_KEY = "mishwari_demo_users";
const readUsers = () => { try { const list = JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); if (!list.some((u) => u.role === "admin")) { list.push({ id: "local-admin", username: "admin", firstName: "مدير", lastName: "النظام", email: "admin@mishwari.local", phone: "0000000000", password: "admin123", role: "admin", verified: true, createdAt: new Date().toISOString() }); localStorage.setItem(USERS_KEY, JSON.stringify(list)); } return list; } catch { return []; } };

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isArabic } = useAppearance();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("client");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const isRegister = mode === "register";

  const [busy, setBusy] = useState(false);

  const signIn = async (identifier) => {
    const token = toToken(await api.login({ identifier, password }));
    if (!token) throw new Error("الباك ما رجّع توكن. راجعي دالة toToken.");
    setAccessToken(token);
    const user = await api.getCurrentUser();
    login({ token, user });
    return user;
  };

  const submitLive = async () => {
    if (isRegister && password !== confirm) { setError("كلمتا المرور غير متطابقتين."); return; }
    setBusy(true);
    try {
      if (isRegister) await api.register({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), phone: phone.trim(), password });
      const user = await signIn(isRegister ? email.trim() : username.trim());
      const home = user.role === "admin" ? "/admin" : user.role === "captain" ? "/captain/jobs" : isRegister && role === "captain" ? "/captain/apply" : "/client/profile";
      navigate(home, { replace: true });
    } catch (e) { setAccessToken(null); setError(e.message); }
    finally { setBusy(false); }
  };

  const submit = (event) => {
    event.preventDefault(); setError("");
    if (!USE_MOCK) { submitLive(); return; }
    const users = readUsers();
    if (!isRegister) {
      const account = users.find((u) => (u.username || "").toLowerCase() === username.trim().toLowerCase() && u.password === password);
      if (!account) { setError("اسم المستخدم أو كلمة المرور غير صحيحة."); return; }
      login({ token: `local-${account.id}`, user: account });
      navigate(account.role === "admin" ? "/admin" : account.role === "captain" ? "/captain/jobs" : "/client/profile", { replace: true });
      return;
    }
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password) { setError("يرجى تعبئة جميع الحقول."); return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError("أدخلي بريداً إلكترونياً صحيحاً."); return; }
    if (!/^\+?[0-9]{8,15}$/.test(phone.replace(/[\s-]/g, ""))) { setError("تحققي من رقم الهاتف."); return; }
    if (password.length < 6) { setError("كلمة المرور يجب ألا تقل عن 6 أحرف."); return; }
    if (password !== confirm) { setError("كلمتا المرور غير متطابقتين."); return; }
    if (users.some((u) => u.email?.toLowerCase() === email.trim().toLowerCase() || u.phone === phone.trim())) { setError("البريد الإلكتروني أو رقم الهاتف مسجل مسبقاً."); return; }
    const baseUsername = email.trim().split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "") || `user${Date.now()}`;
    let generatedUsername = baseUsername; let suffix = 1; while (users.some((u) => u.username?.toLowerCase() === generatedUsername.toLowerCase())) generatedUsername = `${baseUsername}${suffix++}`;
    const account = { id: `user-${Date.now()}`, username: generatedUsername, firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), phone: phone.trim(), password, role, verified: false, createdAt: new Date().toISOString(), image: "" };
    users.push(account); localStorage.setItem(USERS_KEY, JSON.stringify(users));
    login({ token: `local-${account.id}`, user: account });
    navigate(role === "captain" ? "/captain/profile" : "/client/profile", { replace: true });
  };

  const text = isArabic ? {
    brand: "مشواري، بكل سهولة وأمان", starts: "مشوارك يبدأ من هون", headline1: "مشوارك، بكل", headline2: "سهولة وأمان", intro: "كل خدماتك اليومية ومشاويرك بمكان واحد، مع مشواري.", companion: "رفيقك في كل مشوار", palette: "لوحة ألوان مشواري", loginTitle: "مرحباً بك في مشواري", registerTitle: "إنشاء حساب جديد", loginSubtitle: "يرجى تسجيل الدخول للمتابعة", registerSubtitle: "انضم إلى مشواري واستمتع بالخدمات الذكية", login: "تسجيل الدخول", register: "حساب جديد", client: "أحتاج خدمة - عميل", captain: "انضم ككابتن مشواري", firstName: "الاسم الأول", lastName: "الكنية", username: "اسم المستخدم", usernamePlaceholder: "أدخل اسم المستخدم", email: "البريد الإلكتروني", phone: "رقم الهاتف", password: "كلمة المرور", confirm: "تأكيد كلمة المرور", submitLogin: "تسجيل الدخول", submitRegister: "إنشاء الحساب", noAccount: "ليس لديك حساب؟", hasAccount: "لديك حساب بالفعل؟", demo: "حساب الإدارة التجريبي", local: "نسخة محلية للتجربة — بياناتك محفوظة على هذا المتصفح"
  } : {
    brand: "Mishwari, easy and safe", starts: "Your journey starts here", headline1: "Your trip,", headline2: "easy and safe", intro: "All your daily services and trips in one place with Mishwari.", companion: "Your companion on every trip", palette: "Mishwari color palette", loginTitle: "Welcome to Mishwari", registerTitle: "Create a new account", loginSubtitle: "Sign in to continue", registerSubtitle: "Join Mishwari and enjoy smart services", login: "Sign in", register: "Create account", client: "I need a service - Customer", captain: "Join as a Mishwari captain", firstName: "First name", lastName: "Last name", username: "Username", usernamePlaceholder: "Enter your username", email: "Email address", phone: "Phone number", password: "Password", confirm: "Confirm password", submitLogin: "Sign in", submitRegister: "Create account", noAccount: "Don't have an account?", hasAccount: "Already have an account?", demo: "Demo admin account", local: "Local demo — your data is stored in this browser"
  };

  return <div dir={isArabic ? "rtl" : "ltr"} className="auth-experience">
    <aside className="auth-brand-panel">
      <div className="auth-brand-orbit auth-orbit-one"/><div className="auth-brand-orbit auth-orbit-two"/>
      <div className="auth-brand-top"><Link to="/" aria-label={isArabic ? "العودة إلى الصفحة الرئيسية" : "Return to home"}><img src="./brand/mishwari-logo-white.svg" alt="Mishwari"/></Link><span>{text.brand}</span></div>
      <div className="auth-brand-copy"><span className="auth-kicker">{text.starts}</span><h1>{text.headline1}<br/><em>{text.headline2}</em></h1><p>{text.intro}</p></div>
      <MapIllustration className="auth-map-art"/>
      <div className="auth-brand-foot"><span>✦</span> {text.companion} <span>✦</span></div>
    </aside>
    <section className="auth-form-panel">
      <div className="auth-form-card">
        <Link to="/" aria-label={isArabic ? "العودة إلى الصفحة الرئيسية" : "Return to home"}><img src="./brand/mishwari-logo.svg" alt="Mishwari" className="auth-form-logo"/></Link>
        <span className="auth-palette-label">{text.palette}</span>
        <h2>{isRegister ? text.registerTitle : text.loginTitle}</h2>
        <p className="auth-form-subtitle">{isRegister ? text.registerSubtitle : text.loginSubtitle}</p>
        <div className="auth-mode-switch"><button type="button" onClick={() => {setMode("login");setError("");}} className={!isRegister?"active":""}>{text.login}</button><button type="button" onClick={() => {setMode("register");setError("");}} className={isRegister?"active":""}>{text.register}</button></div>
        {isRegister && <div className="auth-role-grid">{[{id:"client",title:text.client,emoji:"🧑🏻‍💼"},{id:"captain",title:text.captain,emoji:"👨🏻‍✈️"}].map(({id,title,emoji})=><button type="button" onClick={()=>setRole(id)} className={role===id?"selected":""} key={id}><span>{emoji}</span>{title}</button>)}</div>}
        <form onSubmit={submit} className="auth-form-fields">
          {isRegister && <div className="auth-name-row"><input required value={firstName} onChange={e=>setFirstName(e.target.value)} placeholder={text.firstName} className="auth-input"/><input required value={lastName} onChange={e=>setLastName(e.target.value)} placeholder={text.lastName} className="auth-input"/></div>}
          {!isRegister && <label className="auth-field-label">{USE_MOCK ? text.username : text.email}<input required type={USE_MOCK ? "text" : "email"} value={username} onChange={e=>setUsername(e.target.value)} placeholder={USE_MOCK ? text.usernamePlaceholder : text.email} autoComplete="username" className="auth-input"/></label>}
          {isRegister && <><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={text.email} className="auth-input"/><input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder={text.phone} inputMode="tel" className="auth-input"/></>}
          <div className="auth-password-wrap"><input required type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder={text.password} autoComplete={isRegister?"new-password":"current-password"} className="auth-input"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={text.password}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
          {isRegister && <input required type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder={text.confirm} className="auth-input"/>}
          {error && <p role="alert" className={errorText}>{error}</p>}
          <button className="auth-submit" disabled={busy}>{isRegister?text.submitRegister:text.submitLogin}<ArrowRight size={19}/></button>
        </form>
        <div className="auth-switch-copy">{isRegister?text.hasAccount:text.noAccount} <button type="button" onClick={()=>{setMode(isRegister?"login":"register");setError("");}}>{isRegister?text.login:text.register}</button></div>
        {USE_MOCK && !isRegister && <div className="auth-demo-hint"><b>{text.demo}</b><span>admin / admin123</span></div>}
        {USE_MOCK && <p className="auth-local-note"><ShieldCheck size={14}/> {text.local}</p>}
      </div>
    </section>
  </div>;
}
