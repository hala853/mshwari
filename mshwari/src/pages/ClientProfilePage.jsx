import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Award, CarFront, CheckCircle2, Clock3, Crown, MapPin, Plus, ShoppingBag, Sparkles, Star, Ticket, UserRound, Wallet } from "lucide-react";
import { USE_MOCK } from "../api";
import Avatar from "../components/atoms/Avatar";
import Badge from "../components/atoms/Badge";
import Button from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { fmt, fullName, initialsOf } from "../constants";
import { useClientProfile, useOrderHistory, useCreateUserAddress, useRateOrder } from "../hooks/queries";
import { listItem, sub } from "../styles";

const statCards = [
  { key: "completedTrips", label: "المشاوير المكتملة", icon: CarFront, tone: "violet" },
  { key: "freeRides", label: "مشاوير مجانية", icon: Ticket, tone: "lime" },
];

export default function ClientProfilePage() {
  const navigate = useNavigate();
  const profile = useClientProfile();
  const history = useOrderHistory();
  const [place, setPlace] = useState("");
  const savePlace = useCreateUserAddress();
  const rateOrder = useRateOrder();

  return (
    <div className="client-profile-page">
      <div className="client-profile-heading">
        <div><span className="client-profile-eyebrow"><Sparkles size={14}/> مساحتك في مشواري</span><h1>ملفي الشخصي</h1><p>كل تفاصيل حسابك ومشاويرك ومكافآتك بمكان واحد.</p></div>
        <div className="flex flex-wrap gap-2">{!USE_MOCK && <Button variant="soft" onClick={() => navigate("/captain/apply")}>انضمام ككابتن</Button>}<Button onClick={() => navigate("/client/request")}><Plus size={17}/> اطلب خدمة جديدة</Button></div>
      </div>

      <QueryBoundary query={profile} height={440}>
        {(p) => <>
          <section className="client-profile-hero">
            <div className="client-profile-user">
              <div className="client-profile-avatar-wrap"><Avatar initials={initialsOf(p)} size={82} tone="primary"/><span className="client-profile-online"><CheckCircle2 size={17}/></span></div>
              <div className="min-w-0"><span className="client-profile-tag"><Crown size={13}/> حساب العميل</span><h2>{fullName(p)}</h2><p>{p.phone || "لم تتم إضافة رقم هاتف"}</p><div className="client-profile-meta"><span><MapPin size={14}/> {p.city || "المدينة غير محددة"}</span><span><UserRound size={14}/> عضو في مشواري</span></div></div>
            </div>
            <button type="button" className="client-profile-edit" onClick={() => navigate("/client/profile")}>ملفك الشخصي <span>●</span></button>
            <div className="client-profile-hero-art" aria-hidden="true"><div className="profile-orbit orbit-a"/><div className="profile-orbit orbit-b"/><CarFront size={78}/></div>
          </section>

          <section className="client-profile-stats">
            {statCards.map(({key,label,icon:Icon,tone}) => <article key={key} className={`client-stat-card ${tone}`}><span className="client-stat-icon"><Icon size={22}/></span><div><strong>{p[key] ?? 0}</strong><small>{label}</small></div></article>)}
            <article className="client-stat-card violet"><span className="client-stat-icon"><Star size={22}/></span><div><strong>{p.loyaltyProgress ?? 0}/{p.freeAfter ?? 4}</strong><small>تقدمك نحو المكافأة</small></div></article>
          </section>

          <section className="client-profile-content-grid">
            <Card className="client-loyalty-card">
              <Card.Body className="client-loyalty-body">
                <div className="client-loyalty-top"><span><Crown size={17}/> بطاقة الولاء</span><Badge tone="success">مستمرة</Badge></div>
                <h3>مشوارك القادم أقرب للمجاني!</h3><p>أنجزي {p.freeAfter ?? 4} مشاوير مكتملة لتحصلي على مشوار مجاني.</p>
                <div className="client-loyalty-progress"><div style={{width:`${Math.min(100,((p.loyaltyProgress||0)/(p.freeAfter||4))*100)}%`}}/></div>
                <div className="client-loyalty-foot"><span>{p.loyaltyProgress ?? 0} مشاوير مكتملة</span><b>{Math.max(0,(p.freeAfter||4)-(p.loyaltyProgress||0))} متبقية</b></div>
                <div className="client-loyalty-ticket"><Ticket size={30}/><div><b>{p.freeRides ?? 0} مشوار مجاني متاح</b><small>يظهر رصيدك عند تأكيد الطلب القادم</small></div></div>
              </Card.Body>
            </Card>

            <Card className="client-address-card">
              <Card.Title icon={MapPin} aside={<span className="client-section-count">{p.addresses?.length || 0}</span>}>عناويني المحفوظة</Card.Title>
              <Card.Body className="flex flex-col gap-3">
                {p.addresses?.length ? p.addresses.map((a) => <div key={a.id} className="client-address-item"><span className="client-address-icon"><MapPin size={18}/></span><div className="min-w-0"><b>{a.label}</b><small>{a.note || "عنوان محفوظ"}</small></div><CheckCircle2 size={17} className="text-green-500"/></div>) : <div className="client-empty-address"><MapPin size={25}/><b>ما أضفتِ عناوين بعد</b><small>احفظي العناوين التي تستخدمينها كثيراً لتسهيل الوصول إليها.</small></div>}
                <div className="client-add-address"><input value={place} onChange={(e)=>setPlace(e.target.value)} placeholder="اسم العنوان أو وصفه" aria-label="عنوان جديد"/><Button variant="soft" disabled={!place.trim()||savePlace.isPending} onClick={()=>savePlace.mutate({label:place.trim(),note:"عنوان محفوظ"},{onSuccess:()=>setPlace("")})}><Plus size={16}/> إضافة</Button></div>
                {savePlace.isError && <p className="text-sm text-danger">تعذر حفظ العنوان: {savePlace.error.message}</p>}
              </Card.Body>
            </Card>
          </section>

          <Card className="client-history-card">
            <Card.Title icon={Clock3} aside={<button type="button" className="client-view-all" onClick={()=>navigate("/client/orders")}>عرض كل الطلبات ←</button>}>سجل مشاويري</Card.Title>
            <Card.Body>
              <QueryBoundary query={history} height={220}>
                {(list) => list.length ? <div className="client-history-list">{list.map((o)=><article key={o.id} className="client-history-row"><span className="client-history-icon"><ShoppingBag size={19}/></span><div className="client-history-main"><b>{o.title}</b><small>{o.meta}</small></div><div className="client-history-price">{o.price ? fmt(o.price) : "مجاني"}</div><div className="client-history-actions"><Badge tone="success">{o.status === "completed" ? "مكتمل" : "ملغى"}</Badge>{USE_MOCK && o.status === "completed" && (o.rating ? <small className={sub}>تقييمك {o.rating}/5 ★</small> : <div className="flex items-center gap-1" aria-label="قيّمي الخدمة">{[1,2,3,4,5].map((rating)=><button key={rating} type="button" disabled={rateOrder.isPending} onClick={()=>rateOrder.mutate({id:o.id,rating})} className="rounded-lg bg-soft px-1.5 py-1 text-xs font-bold text-primary">{rating}★</button>)}</div>)}</div><Button variant="soft" onClick={()=>navigate("/client/request")}>إعادة الطلب</Button></article>)}</div> : <div className="client-empty-history"><Award size={28}/><b>لسا ما عندك مشاوير سابقة</b><small>أول مشوار إلك بانتظارك!</small><Button variant="accent" onClick={()=>navigate("/client/request")}>ابدئي أول طلب</Button></div>}
              </QueryBoundary>
            </Card.Body>
          </Card>
        </>}
      </QueryBoundary>
    </div>
  );
}
