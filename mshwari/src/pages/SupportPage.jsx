import { useState } from "react";
import { LifeBuoy, Send, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import { useAppearance } from "../context/AppearanceContext";

const KEY = "mishwari_demo_complaints";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export default function SupportPage() {
  const { user } = useAuth();
  const { isArabic } = useAppearance();
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState(() => read().filter(x => x.userId === user?.id));
  const submit = e => {
    e.preventDefault();
    const all = read();
    const item = { id: `CMP-${Date.now()}`, userId: user.id, userName: `${user.firstName || ""} ${user.lastName || ""}`.trim(), subject: subject.trim(), details: details.trim(), status: "open", createdAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify([item, ...all]));
    setItems([item, ...items]); setSubject(""); setDetails(""); setNotice(isArabic ? "تم إرسال شكواك بنجاح، وسيتم مراجعتها من فريق الدعم." : "Your complaint was submitted successfully and will be reviewed by support.");
    setTimeout(() => setNotice(""), 3500);
  };
  const text = isArabic ? {title:"الشكاوى والدعم",subject:"عنوان الشكوى",subjectPlaceholder:"مثلاً: مشكلة في الطلب",details:"التفاصيل",detailsPlaceholder:"اكتب تفاصيل المشكلة...",send:"إرسال الشكوى",sent:"تم إرسال شكواك بنجاح، وسيتم مراجعتها من فريق الدعم.",previous:"شكاواي السابقة",resolved:"تمت المعالجة",review:"قيد المراجعة",empty:"لم ترسل أي شكوى حتى الآن."} : {title:"Complaints and support",subject:"Complaint title",subjectPlaceholder:"For example: issue with an order",details:"Details",detailsPlaceholder:"Describe the issue...",send:"Submit complaint",sent:"Your complaint was submitted successfully and will be reviewed by support.",previous:"My previous complaints",resolved:"Resolved",review:"Under review",empty:"You have not submitted any complaints yet."};

  return <div dir={isArabic ? "rtl" : "ltr"} className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[1fr_1.1fr]">
    <Card><Card.Title><span className="flex items-center gap-2"><LifeBuoy size={20}/> {text.title}</span></Card.Title><Card.Body>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-bold">{text.subject}<input required maxLength={90} value={subject} onChange={e=>setSubject(e.target.value)} className="auth-input mt-2" placeholder={text.subjectPlaceholder}/></label>
        <label className="block text-sm font-bold">{text.details}<textarea required minLength={8} maxLength={1200} rows={5} value={details} onChange={e=>setDetails(e.target.value)} className="auth-input mt-2 resize-y" placeholder={text.detailsPlaceholder}/></label>
        {notice && <p role="status" className="rounded-xl bg-lime-100 p-3 text-sm text-green-800">✓ {notice}</p>}
        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-white"><Send size={17}/> {text.send}</button>
      </form>
    </Card.Body></Card>
    <Card><Card.Title>{text.previous}</Card.Title><Card.Body className="space-y-3">
      {items.length ? items.map(item=><article key={item.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-center justify-between gap-2"><b>{item.subject}</b><span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === "resolved" ? "bg-lime-100 text-green-800" : "bg-violet-100 text-primary"}`}>{item.status === "resolved" ? (isArabic ? "تمت المعالجة" : "Resolved") : (isArabic ? "قيد المراجعة" : "Under review")}</span></div><p className="mt-2 text-sm leading-7 text-muted">{item.details}</p><small className="text-muted">{new Date(item.createdAt).toLocaleString(isArabic ? "ar" : "en")}</small></article>) : <p className="py-10 text-center text-sm text-muted">{text.empty}</p>}
    </Card.Body></Card>
  </div>;
}
