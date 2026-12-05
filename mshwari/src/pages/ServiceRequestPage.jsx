import { useEffect, useState } from "react";
import { ImagePlus, X, ShoppingBag as ShoppingBagIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/atoms/Button";
import { Select, Textarea } from "../components/atoms/Input";
import FormField from "../components/molecules/FormField";
import ServicePicker from "../components/molecules/ServicePicker";
import Card from "../components/ui/Card";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "../context/AuthContext";
import { USE_MOCK } from "../api";
import { useUserAddresses } from "../hooks/queries";
import { split, stack } from "../styles";
import { useAppearance } from "../context/AppearanceContext";

export const EMPTY_DRAFT = { type: "shopping", when: "now", details: "", attachments: [] };

export default function ServiceRequestPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isArabic } = useAppearance();
  const [fileError, setFileError] = useState("");
  const [draft, setDraft] = useLocalStorage(`mshwari:draft:${user?.id || "guest"}`, { ...EMPTY_DRAFT, type: location.state?.service || EMPTY_DRAFT.type });
  useEffect(() => {
    if (location.state?.service) setDraft((current) => ({ ...current, type: location.state.service }));
  }, [location.key]);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const addresses = useUserAddresses();
  const valid = draft.details.trim() && (USE_MOCK || draft.addressId);

  const text = isArabic ? {title:"إنشاء طلب مشوار جديد",choose:"1. اختر نوع المشوار",time:"2. وقت التنفيذ",now:"فوري الآن",hour:"بعد ساعة",scheduled:"مجدول",details:"3. تفاصيل الطلب",placeholder:"اكتبي قائمة المشتريات أو تفاصيل الخدمة بالتفصيل...",images:"صور مرفقة بالطلب",imageLimit:"صور فقط، بحد أقصى 1MB للصورة",addImages:"إضافة صور",continue:"متابعة إلى مراجعة الطلب",ready:"طلبك صار جاهزاً!",readyText:"اختاري الخدمة واكتبي تفاصيلها، وسيتم إرسال الطلب للكباتن المتاحين.",pay:"الدفع بعد انتهاء تنفيذ الخدمة"} : {title:"Create a new trip request",choose:"1. Choose trip type",time:"2. Execution time",now:"Now",hour:"In one hour",scheduled:"Scheduled",details:"3. Request details",placeholder:"Write your shopping list or describe the service...",images:"Request photos",imageLimit:"Images only, maximum 1MB per image",addImages:"Add images",continue:"Continue to request review",ready:"Your request is ready!",readyText:"Choose the service and enter the details; it will be sent to available captains.",pay:"Pay after the service is completed"};

  return (
    <div className={split}>
      <Card>
        <Card.Title>{text.title}</Card.Title>
        <Card.Body className={stack}>
          <fieldset className="flex flex-col gap-1.5"><legend className="mb-1.5 text-sm font-bold">{text.choose}</legend><ServicePicker value={draft.type} onChange={(v) => set("type", v)} /></fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={text.time}>
              <Select value={draft.when} onChange={(e) => set("when", e.target.value)}>
                <option value="now">{text.now}</option>
                <option value="hour">{text.hour}</option>
                <option value="scheduled">{text.scheduled}</option>
              </Select>
            </FormField>
          </div>

          {!USE_MOCK && <FormField label="عنوان التنفيذ">
            <Select value={draft.addressId || ""} onChange={(e) => set("addressId", e.target.value)}>
              <option value="">اختاري عنواناً</option>
              {(addresses.data || []).map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </Select>
            {addresses.data?.length === 0 && <small>أضيفي عنواناً من صفحة ملفك الشخصي أولاً.</small>}
          </FormField>}

          <FormField label={text.details}>
            <Textarea value={draft.details} onChange={(e) => set("details", e.target.value)} placeholder={text.placeholder} />
          </FormField>

          {USE_MOCK && <div className="rounded-2xl border border-[#ded9ff] bg-[#f5f3ff] p-4"><div className="flex items-center justify-between gap-3"><div><b className="block text-sm">صور مرفقة بالطلب</b><small className="text-xs text-gray-500">صور فقط، بحد أقصى 1MB للصورة</small></div><label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-bold text-[#6857f5]"><ImagePlus size={17}/> إضافة صور<input type="file" accept="image/*" multiple hidden onChange={(e)=>{setFileError("");const files=Array.from(e.target.files||[]);if(files.some(f=>!f.type.startsWith("image/")||f.size>1024*1024)){setFileError("اختاري صوراً فقط، وألا يتجاوز حجم كل صورة 1MB.");return;}Promise.all(files.map(file=>new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,data:String(reader.result)});reader.readAsDataURL(file);}))).then(items=>setDraft(d=>({...d,attachments:[...(d.attachments||[]),...items].slice(0,4)})));e.target.value="";}}/></label></div>{fileError&&<p className="mt-2 text-xs text-red-600">{fileError}</p>}<div className="mt-3 flex flex-wrap gap-2">{(draft.attachments||[]).map((a,i)=><div key={`${a.name}-${i}`} className="relative"><img src={a.data} alt={a.name} className="h-16 w-16 rounded-lg object-cover"/><button type="button" onClick={()=>setDraft(d=>({...d,attachments:d.attachments.filter((_,idx)=>idx!==i)}))} className="absolute -left-2 -top-2 rounded-full bg-white p-1 text-red-500 shadow"><X size={13}/></button></div>)}</div></div>}

          <Button variant="accent" block disabled={!valid} onClick={() => navigate("/client/payment")}>{text.continue}</Button>
        </Card.Body>
      </Card>

      <Card className="request-info-card">
        <Card.Body className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <div className="grid size-16 place-items-center rounded-2xl bg-[#eeeaff] text-[#6857f5] shadow-sm"><ShoppingBagIcon /></div>
          <b className="text-lg">طلبك صار جاهزاً!</b>
          <p className="max-w-xs text-sm leading-7 text-gray-500">اختاري الخدمة واكتبي تفاصيلها، وسيتم إرسال الطلب للكباتن المتاحين.</p>
          <div className="rounded-xl bg-[#f4fbdc] px-4 py-3 text-sm font-semibold text-[#566b20]">الدفع بعد انتهاء تنفيذ الخدمة</div>
        </Card.Body>
      </Card>
    </div>
  );
}
