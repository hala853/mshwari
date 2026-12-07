import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { SERVICES } from "../constants";
import { useAuth } from "../context/AuthContext";
import MapIllustration from "../components/MapIllustration";
import { useAppearance } from "../context/AppearanceContext";

// تُعرض حركة الدخول عند أول زيارة للرئيسية فقط، وليس كل مرة يعود إليها المستخدم.
let introPlayed = false;

const serviceArt = {
  ar: [
    { emoji: "🚙", title: "غسيل سيارة", desc: "على باب منزلك" },
    { emoji: "🎟️", title: "حجز دور", desc: "حجز دورك لتجنب الانتظار" },
    { emoji: "🛒", title: "تسوق وتبضع", desc: "تسوق وخلّي الباقي علينا" },
    { emoji: "🚘", title: "مشوار خاص", desc: "مشوارك الخاص بأمان" },
  ],
  en: [
    { emoji: "🚙", title: "Car wash", desc: "At your doorstep" },
    { emoji: "🎟️", title: "Queue booking", desc: "Book your place and skip waiting" },
    { emoji: "🛒", title: "Shopping", desc: "Shop while we handle the rest" },
    { emoji: "🚘", title: "Private trip", desc: "Travel privately and safely" },
  ],
};

export default function HomePage() {
  const { isLoggedIn, role } = useAuth();
  const { isArabic } = useAppearance();
  const [intro] = useState(() => !introPlayed);
  const [selected, setSelected] = useState(null);
  useEffect(() => { introPlayed = true; }, []);
  const target = isLoggedIn ? role === "captain" ? "/captain/jobs" : role === "admin" ? "/admin" : "/client/request" : "/auth";
  const text = isArabic ? {
    eyebrow: "مشواري معك بكل خطوة", title1: "مشوارك، على ", title2: "كيفك", intro: "أنجز مهامك اليومية ومشاويرك بسهولة وأمان، واستمتع بخدمات مشواري المتنوعة.", start: "ابدأ رحلتك", progress: "أنجزت 3 مهام، بقي مهمة واحدة", progress2: "لمشوار مجاني", completed: "3/4 مهام مكتملة", safety: "مشوارك بأمان", kicker: "كيف نعمل؟", bottomTitle: "ثلاث خطوات، ومهمتك صارت علينا", bottomText: "اختار الخدمة، أكد طلبك، وخلي كباتن مشواري يهتموا بالباقي.", discover: "اكتشف خدماتنا", pick: "اختر خدمة ثم ابدأ رحلتك", mapKicker: "خريطة الخدمة", mapTitle: "نغطي مشاويرك داخل المدينة", mapText: "اطلب خدمتك وتابع مكان الكابتن على الخريطة.", steps: [["01","اختار الخدمة","حدد الخدمة المناسبة إلك"],["02","أكد طلبك","تابع طلبك بكل سهولة"],["03","استلم وادفع","الدفع بعد انتهاء الخدمة"]]
  } : {
    eyebrow: "Mishwari is with you every step", title1: "Your trip, ", title2: "your way", intro: "Complete your daily tasks and trips easily and safely with Mishwari's services.", start: "Start your journey", progress: "You completed 3 tasks, with one left", progress2: "for a free trip", completed: "3/4 tasks completed", safety: "Safe trips", kicker: "How it works", bottomTitle: "Three steps, and we handle the task", bottomText: "Choose a service, confirm your request, and let a Mishwari captain handle the rest.", discover: "Explore our services", pick: "Pick a service, then start your journey", mapKicker: "Service map", mapTitle: "We cover your trips across the city", mapText: "Request a service and follow your captain on the map.", steps: [["01","Choose a service","Pick the service that suits you"],["02","Confirm your request","Track your request easily"],["03","Receive and pay","Pay after the service is completed"]]
  };

  return <div dir={isArabic ? "rtl" : "ltr"} className={`home-showcase${intro ? " is-intro" : ""}`}>
    <section className="home-hero">
      <div className="home-hero-waves"/><div className="home-hero-glow"/>
      <div className="home-hero-copy">
        <span className="home-eyebrow"><Sparkles size={15}/> {text.eyebrow}</span>
        <h1>{text.title1}<span>{text.title2}</span></h1>
        <p>{text.intro}</p>
        <div className="home-hero-actions"><Link to={target} state={{service:selected}} className="home-primary-action">{text.start} <ArrowLeft size={18}/></Link></div>
      </div>
      <div className="home-map-wrap"><MapIllustration className="home-map-art"/><span className="map-float-badge">✦ {text.safety}</span></div>
      <div className="home-progress-card"><div className="progress-copy"><strong>{text.progress}<br/> {text.progress2}</strong><div className="progress-track"><i/><i/><i/><i/></div><span>{text.completed}</span></div><div className="progress-ring"><b>3<small>/4</small></b></div></div>
      <div id="services" className="home-service-grid">{serviceArt[isArabic ? "ar" : "en"].map((item,index)=>{const service=SERVICES[index];const on=selected&&selected===service?.id;return <button type="button" key={item.title} aria-pressed={!!on} onClick={()=>setSelected(on?null:service?.id)} className={`home-service-card service-${index}${on?" is-selected":""}`}><div className="service-card-copy"><h3>{item.title}</h3><p>{item.desc}</p></div><span className="service-3d-emoji" aria-hidden="true">{item.emoji}</span>{on&&<span className="service-check" aria-hidden="true"><Check size={14}/></span>}</button>})}</div>
      <p className="home-pick-hint">{text.pick}</p>
    </section>
    <section id="how-it-works" className="home-bottom-row"><div><span className="home-section-kicker">{text.kicker}</span><h2>{text.bottomTitle}</h2><p>{text.bottomText}</p></div><Link to={target} className="home-bottom-link">{text.discover} <ArrowLeft size={17}/></Link></section>
    <section className="home-map-section"><div><span className="home-section-kicker">{text.mapKicker}</span><h2>{text.mapTitle}</h2><p>{text.mapText}</p></div><iframe title="map" loading="lazy" className="home-map-frame" src="https://www.openstreetmap.org/export/embed.html?bbox=36.22%2C33.46%2C36.38%2C33.57&layer=mapnik&marker=33.5138%2C36.2765"/></section>
    <div className="home-steps">{text.steps.map(([n,title,desc])=><article key={n}><b>{n}</b><div><h3>{title}</h3><p>{desc}</p></div><Check size={19}/></article>)}</div>
  </div>;
}
